/**
 * Echosphere Digitals - Vercel Serverless API for Real-Time Lead Capture & CRM
 * Supports Upstash Redis / Vercel KV (1-click Vercel Storage) and Supabase Postgres
 * Zero external npm dependencies (uses native Node.js 18+ fetch).
 */

const REDIS_KEY = 'echosphere:queries';

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

function getStorageConfig() {
  const redisUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (redisUrl && redisToken) {
    return { type: 'redis', url: redisUrl.replace(/\/$/, ''), token: redisToken };
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
  if (supabaseUrl && supabaseKey) {
    return { type: 'supabase', url: supabaseUrl.replace(/\/$/, ''), key: supabaseKey };
  }

  return null;
}

async function redisCommand(config, commandArray) {
  const res = await fetch(config.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(commandArray)
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Redis error (${res.status}): ${text}`);
  }
  return res.json();
}

async function loadQueries(config) {
  if (config.type === 'redis') {
    const data = await redisCommand(config, ['GET', REDIS_KEY]);
    if (!data || !data.result) return [];
    try {
      const parsed = JSON.parse(data.result);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  if (config.type === 'supabase') {
    const res = await fetch(`${config.url}/rest/v1/queries?select=*&order=createdAt.desc`, {
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`
      }
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Supabase GET error (${res.status}): ${text}`);
    }
    return res.json();
  }

  return [];
}

async function saveAllRedisQueries(config, queries) {
  await redisCommand(config, ['SET', REDIS_KEY, JSON.stringify(queries)]);
}

function isAuthorizedAdmin(req) {
  const expectedPin = String(process.env.ADMIN_PIN || 'echo2026').trim();
  const providedPin = String(req.headers['x-admin-pin'] || '').trim();
  return providedPin.length > 0 && providedPin === expectedPin;
}

function cleanText(val, maxLen = 500) {
  return String(val || '').trim().slice(0, maxLen);
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-pin');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const config = getStorageConfig();
  if (!config) {
    return res.status(503).json({
      error: 'Cloud database not connected yet. Add Upstash Redis from Vercel Storage.',
      setupRequired: true
    });
  }

  try {
    // 1. PUBLIC: Client submits consultation query (or admin adds manual lead)
    if (req.method === 'POST') {
      const payload = parseBody(req);
      const name = cleanText(payload.name, 120);
      const phone = cleanText(payload.phone, 30);

      if (!name || !phone) {
        return res.status(400).json({ error: 'Name and WhatsApp mobile number are required.' });
      }

      const adminOverride = isAuthorizedAdmin(req);
      const leadId = cleanText(payload.id, 32) || `ECHO-${Date.now().toString().slice(-5)}`;
      const newQuery = {
        id: leadId,
        name,
        phone,
        email: cleanText(payload.email, 160),
        website: cleanText(payload.website, 240),
        city: cleanText(payload.city, 100) || 'Pune & PCMC',
        package: cleanText(payload.package, 140) || 'Turnkey Consultation',
        goal: cleanText(payload.goal, 80) || 'monthly_turnkey',
        status: adminOverride && payload.status ? cleanText(payload.status, 40) : 'New',
        priority: adminOverride && payload.priority ? cleanText(payload.priority, 30) : 'High',
        estValue: Number(payload.estValue) || 8499,
        createdAt: cleanText(payload.createdAt, 50) || new Date().toISOString(),
        notes: cleanText(payload.notes, 1000) || 'Inquiry captured from Echosphere Digitals website.'
      };

      if (config.type === 'redis') {
        const queries = await loadQueries(config);
        const existingIdx = queries.findIndex(q => q.id === leadId);
        if (existingIdx >= 0) {
          queries[existingIdx] = newQuery;
        } else {
          queries.unshift(newQuery);
        }
        await saveAllRedisQueries(config, queries);
      } else if (config.type === 'supabase') {
        const sbRes = await fetch(`${config.url}/rest/v1/queries`, {
          method: 'POST',
          headers: {
            apikey: config.key,
            Authorization: `Bearer ${config.key}`,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates,return=representation'
          },
          body: JSON.stringify(newQuery)
        });
        if (!sbRes.ok) {
          throw new Error(`Supabase POST error: ${await sbRes.text()}`);
        }
      }

      return res.status(201).json(newQuery);
    }

    // All read/update/delete routes require Admin PIN
    if (!isAuthorizedAdmin(req)) {
      return res.status(401).json({ error: 'Unauthorized: Invalid Admin PIN.' });
    }

    // 2. ADMIN: Fetch all client inquiries
    if (req.method === 'GET') {
      const queries = await loadQueries(config);
      return res.status(200).json(queries);
    }

    // 3. ADMIN: Update lead status, priority, or notes
    if (req.method === 'PATCH') {
      const payload = parseBody(req);
      const leadId = cleanText(payload.id || req.query?.id, 32);
      if (!leadId) {
        return res.status(400).json({ error: 'Missing lead id.' });
      }

      const patchFields = {};
      if ('status' in payload) patchFields.status = cleanText(payload.status, 40);
      if ('notes' in payload) patchFields.notes = cleanText(payload.notes, 2000);
      if ('priority' in payload) patchFields.priority = cleanText(payload.priority, 30);
      if ('estValue' in payload) patchFields.estValue = Number(payload.estValue) || 0;

      if (config.type === 'redis') {
        const queries = await loadQueries(config);
        const target = queries.find(q => q.id === leadId);
        if (!target) {
          return res.status(404).json({ error: 'Lead not found.' });
        }
        Object.assign(target, patchFields);
        await saveAllRedisQueries(config, queries);
        return res.status(200).json({ success: true, lead: target });
      }

      if (config.type === 'supabase') {
        const sbRes = await fetch(`${config.url}/rest/v1/queries?id=eq.${encodeURIComponent(leadId)}`, {
          method: 'PATCH',
          headers: {
            apikey: config.key,
            Authorization: `Bearer ${config.key}`,
            'Content-Type': 'application/json',
            Prefer: 'return=representation'
          },
          body: JSON.stringify(patchFields)
        });
        if (!sbRes.ok) {
          throw new Error(`Supabase PATCH error: ${await sbRes.text()}`);
        }
        return res.status(200).json({ success: true });
      }
    }

    // 4. ADMIN: Delete a lead
    if (req.method === 'DELETE') {
      const payload = parseBody(req);
      let leadId = cleanText(req.query?.id || payload.id, 32);
      if (!leadId && req.url) {
        const urlPath = req.url.split('?')[0];
        const parts = urlPath.split('/').filter(Boolean);
        if (parts.length >= 3) {
          leadId = cleanText(parts[parts.length - 1], 32);
        }
      }

      if (!leadId) {
        return res.status(400).json({ error: 'Missing lead id.' });
      }

      if (config.type === 'redis') {
        const queries = await loadQueries(config);
        const filtered = queries.filter(q => q.id !== leadId);
        await saveAllRedisQueries(config, filtered);
        return res.status(200).json({ deleted: true });
      }

      if (config.type === 'supabase') {
        const sbRes = await fetch(`${config.url}/rest/v1/queries?id=eq.${encodeURIComponent(leadId)}`, {
          method: 'DELETE',
          headers: {
            apikey: config.key,
            Authorization: `Bearer ${config.key}`
          }
        });
        if (!sbRes.ok) {
          throw new Error(`Supabase DELETE error: ${await sbRes.text()}`);
        }
        return res.status(200).json({ deleted: true });
      }
    }

    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (err) {
    console.error('API /api/queries error:', err);
    return res.status(500).json({ error: 'Server error processing query.' });
  }
}
