/* ==========================================================================
   ECHOSPHERE DIGITALS - ADMIN CLIENT QUERY & LEAD MANAGEMENT ENGINE
   Real-time local persistence + REST API sync + 1-Click WhatsApp integration
   ========================================================================== */

// Global State
let allQueries = [];
let currentViewMode = 'table'; // 'table' or 'kanban'
let activeLead = null;

// Initial Seed Queries if storage is empty
const defaultSeedQueries = [
  {
    id: "ECHO-1082",
    name: "Dr. Sameer Patil",
    phone: "9822014890",
    email: "dr.patil@smilecraftpune.in",
    website: "@smilecraft_dental_pune",
    city: "Pune & PCMC",
    package: "Pro Plan (₹22,999/mo + Video Shoot)",
    goal: "pro_video_shoot",
    status: "New",
    priority: "High",
    estValue: 22999,
    createdAt: "2026-11-06T10:15:30.000Z",
    notes: "Interested in on-site clinic video shoot in Kothrud, Pune. Wants to scale Invisalign and dental implant inquiries."
  },
  {
    id: "ECHO-1081",
    name: "Sneha Kulkarni",
    phone: "9823456712",
    email: "sneha@aquaretail.com",
    website: "@aquaretail_mumbai",
    city: "Mumbai & Thane",
    package: "Standard Plan (₹8,499/mo)",
    goal: "standard_plan",
    status: "Contacted",
    priority: "Medium",
    estValue: 8499,
    createdAt: "2026-11-05T16:40:12.000Z",
    notes: "Sent WhatsApp introduction. Client wants to dominate Google Business Profile and 3 Reels per month for festive retail."
  },
  {
    id: "ECHO-1080",
    name: "Vikramaditya Deshmukh",
    phone: "9422098765",
    email: "vikram@deshmukhrealestate.in",
    website: "https://deshmukhproperties.in",
    city: "Pune & PCMC",
    package: "Elite Plan (₹29,999+/mo) / Custom Dev",
    goal: "elite_ads",
    status: "Proposal Sent",
    priority: "Urgent",
    estValue: 35000,
    createdAt: "2026-11-05T11:22:45.000Z",
    notes: "Scheduled strategy zoom call for Sunday 4 PM. Wants Meta Lead Gen Ads + Drone 4K shoot of new Baner residential project."
  },
  {
    id: "ECHO-1079",
    name: "Ananya Joshi",
    phone: "9970112233",
    email: "ananya@cafebonappetit.com",
    website: "@cafebonappetit_fc",
    city: "Pune & PCMC",
    package: "Growth Plan (₹12,499/mo)",
    goal: "growth_plan",
    status: "Won",
    priority: "Medium",
    estValue: 12499,
    createdAt: "2026-11-04T14:05:18.000Z",
    notes: "Deal closed! Onboarded on Growth Plan with WhatsApp catalog ordering setup. Campaign kickoff this Friday."
  }
];

function getApiBase() {
  return (window.location.origin && window.location.origin !== 'null' && window.location.protocol.startsWith('http')) ? '' : 'http://localhost:3000';
}

function getAdminPin() {
  return sessionStorage.getItem('echosphere_admin_pin') || '';
}

function isAdminUnlocked() {
  return sessionStorage.getItem('echosphere_admin_auth') === 'true' && getAdminPin().length > 0;
}

document.addEventListener('DOMContentLoaded', () => {
  initAuth();
  initEventListeners();
  listenForNewLeadsAcrossTabs();
  if (isAdminUnlocked()) {
    initQueries();
  }
});

/* --------------------------------------------------------------------------
   1. PIN AUTHENTICATION
   -------------------------------------------------------------------------- */
function initAuth() {
  const lockScreen = document.getElementById('lock-screen');
  const pinInput = document.getElementById('lock-pin');
  const unlockBtn = document.getElementById('unlock-btn');
  const lockDashBtn = document.getElementById('lock-dash-btn');

  if (isAdminUnlocked() && lockScreen) {
    lockScreen.style.display = 'none';
  }

  async function handleUnlock() {
    const pin = pinInput.value.trim();
    if (!pin) {
      showToast('Please enter your Admin PIN.');
      pinInput.focus();
      return;
    }

    if (unlockBtn) {
      unlockBtn.disabled = true;
      unlockBtn.textContent = 'Verifying...';
    }

    const apiBase = getApiBase();
    let authenticated = false;
    let preloadedData = null;
    let setupBanner = false;

    try {
      const res = await fetch(`${apiBase}/api/queries?_t=${Date.now()}`, {
        headers: { 'x-admin-pin': pin }
      });
      const contentType = res.headers.get('content-type') || '';

      if (res.status === 401) {
        authenticated = false;
      } else if (res.status === 503) {
        hasApiBackend = false;
        setupBanner = true;
        authenticated = (pin === 'echo2026' || pin === '94055');
      } else if (res.ok && contentType.includes('application/json')) {
        preloadedData = await res.json();
        hasApiBackend = true;
        authenticated = true;
      } else {
        hasApiBackend = false;
        authenticated = (pin === 'echo2026' || pin === '94055');
      }
    } catch (err) {
      hasApiBackend = false;
      authenticated = (pin === 'echo2026' || pin === '94055');
    }

    if (unlockBtn) {
      unlockBtn.disabled = false;
      unlockBtn.textContent = 'Unlock Console';
    }

    if (authenticated) {
      sessionStorage.setItem('echosphere_admin_auth', 'true');
      sessionStorage.setItem('echosphere_admin_pin', pin);
      if (lockScreen) lockScreen.style.display = 'none';

      const bannerEl = document.getElementById('db-setup-banner');
      if (bannerEl) bannerEl.style.display = setupBanner ? 'block' : 'none';

      if (Array.isArray(preloadedData)) {
        allQueries = preloadedData;
        allQueries.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        previousCount = allQueries.length;
        localStorage.setItem('echosphere_queries', JSON.stringify(allQueries));
        renderDashboard();
      } else {
        await initQueries();
      }
      showToast('Welcome back, Admin!');
    } else {
      showToast('Incorrect Admin PIN.');
      pinInput.value = '';
      pinInput.focus();
    }
  }

  if (unlockBtn) unlockBtn.addEventListener('click', handleUnlock);
  if (pinInput) {
    pinInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleUnlock();
    });
  }

  if (lockDashBtn) {
    lockDashBtn.addEventListener('click', () => {
      sessionStorage.removeItem('echosphere_admin_auth');
      sessionStorage.removeItem('echosphere_admin_pin');
      allQueries = [];
      previousCount = null;
      renderDashboard();
      if (lockScreen) {
        lockScreen.style.display = 'flex';
        pinInput.value = '';
        pinInput.focus();
      }
    });
  }
}

/* --------------------------------------------------------------------------
   2. DATA FETCH & PERSISTENCE
   -------------------------------------------------------------------------- */
let isFetching = false;
let previousCount = null;
let hasApiBackend = true;

async function initQueries(isBackgroundPoll = false) {
  if (!isAdminUnlocked()) return;
  if (isFetching) return;
  if (isBackgroundPoll && !hasApiBackend) return;
  isFetching = true;

  const apiBase = getApiBase();
  const pin = getAdminPin();
  const bannerEl = document.getElementById('db-setup-banner');
  let serverData = null;

  try {
    const res = await fetch(`${apiBase}/api/queries?_t=${Date.now()}`, {
      headers: { 'x-admin-pin': pin }
    });
    const contentType = res.headers.get('content-type') || '';

    if (res.status === 401) {
      sessionStorage.removeItem('echosphere_admin_auth');
      sessionStorage.removeItem('echosphere_admin_pin');
      const lockScreen = document.getElementById('lock-screen');
      if (lockScreen) lockScreen.style.display = 'flex';
      isFetching = false;
      return;
    }

    if (res.status === 503) {
      hasApiBackend = false;
      if (bannerEl) bannerEl.style.display = 'block';
    } else if (res.ok && contentType.includes('application/json')) {
      serverData = await res.json();
      hasApiBackend = true;
      if (bannerEl) bannerEl.style.display = 'none';
    } else {
      hasApiBackend = false;
    }
  } catch (err) {
    hasApiBackend = false;
    if (!isBackgroundPoll) console.log('Static host mode active (using localStorage):', err);
  }

  let updatedQueries = [];

  if (Array.isArray(serverData)) {
    updatedQueries = serverData.slice();
  } else {
    // Offline / static fallback using browser localStorage
    let localSaved = [];
    try {
      localSaved = JSON.parse(localStorage.getItem('echosphere_queries') || '[]');
    } catch (e) {
      localSaved = [];
    }
    updatedQueries = Array.isArray(localSaved) && localSaved.length > 0
      ? localSaved
      : defaultSeedQueries.slice();
  }

  // Sort descending by creation date
  updatedQueries.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  // Check if a new lead arrived during background poll
  if (isBackgroundPoll && previousCount !== null && updatedQueries.length > previousCount) {
    const newest = updatedQueries[0];
    showToast(`🔔 New lead received: ${newest.name} (${newest.package})`);
  }
  previousCount = updatedQueries.length;

  allQueries = updatedQueries;
  localStorage.setItem('echosphere_queries', JSON.stringify(allQueries));
  renderDashboard();

  isFetching = false;
}

// Auto-poll server every 3 seconds to capture live client inquiries in real time
setInterval(() => {
  initQueries(true);
}, 3000);

async function persistQueries() {
  localStorage.setItem('echosphere_queries', JSON.stringify(allQueries));
  window.dispatchEvent(new Event('storage'));

  // Also sync with server if online
  if (activeLead && hasApiBackend) {
    const apiBase = getApiBase();
    try {
      await fetch(`${apiBase}/api/queries`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': getAdminPin()
        },
        body: JSON.stringify(activeLead)
      });
    } catch (e) {
      // offline mode
    }
  }
}

function listenForNewLeadsAcrossTabs() {
  window.addEventListener('storage', (e) => {
    if (e.key === 'echosphere_queries') {
      try {
        allQueries = JSON.parse(e.newValue);
        renderDashboard();
        showToast('🔔 New client query received in real-time!');
      } catch (err) {}
    }
  });
}

/* --------------------------------------------------------------------------
   3. RENDERING ENGINE (METRICS, TABLE & KANBAN)
   -------------------------------------------------------------------------- */
function renderDashboard() {
  updateMetrics();
  filterAndRender();
}

function formatINR(number) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(number);
}

function updateMetrics() {
  const total = allQueries.length;
  const newLeads = allQueries.filter(q => q.status === 'New').length;
  const activeProposals = allQueries.filter(q => ['Contacted', 'Proposal Sent'].includes(q.status)).length;
  const totalValue = allQueries.reduce((sum, q) => sum + (q.estValue || 0), 0);

  document.getElementById('metric-total').textContent = total;
  document.getElementById('metric-new').textContent = newLeads;
  document.getElementById('metric-active').textContent = activeProposals;
  document.getElementById('metric-pipeline').textContent = '₹' + formatINR(totalValue);
}

function filterAndRender() {
  const searchInput = document.getElementById('search-query');
  const statusFilter = document.getElementById('filter-status');
  const cityFilter = document.getElementById('filter-city');

  const query = (searchInput ? searchInput.value : '').toLowerCase().trim();
  const selectedStatus = statusFilter ? statusFilter.value : 'all';
  const selectedCity = cityFilter ? cityFilter.value : 'all';

  const filtered = allQueries.filter(item => {
    // Search query
    const matchSearch = !query || 
      (item.name && item.name.toLowerCase().includes(query)) ||
      (item.phone && item.phone.includes(query)) ||
      (item.email && item.email.toLowerCase().includes(query)) ||
      (item.website && item.website.toLowerCase().includes(query)) ||
      (item.id && item.id.toLowerCase().includes(query));

    // Status filter
    const matchStatus = selectedStatus === 'all' || item.status === selectedStatus;

    // City filter
    const matchCity = selectedCity === 'all' || (item.city && item.city.toLowerCase().includes(selectedCity.toLowerCase()));

    return matchSearch && matchStatus && matchCity;
  });

  if (currentViewMode === 'table') {
    renderTableView(filtered);
  } else {
    renderKanbanView(filtered);
  }
}

function getCleanPhone(phone) {
  let digits = (phone || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length > 10) return digits.slice(-10);
  return digits;
}

function renderTableView(leads) {
  const tbody = document.getElementById('leads-table-body');
  const tableWrap = document.getElementById('table-view-wrap');
  const kanbanWrap = document.getElementById('kanban-view-wrap');

  if (tableWrap) tableWrap.style.display = 'block';
  if (kanbanWrap) kanbanWrap.style.display = 'none';

  if (!tbody) return;

  if (leads.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 48px; color: #94a3b8;">
          <div style="font-size: 2rem; margin-bottom: 8px;">🔍</div>
          <strong>No matching client queries found.</strong>
          <p style="font-size: 0.85rem; margin-top: 4px;">Try adjusting your filters or search keywords.</p>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = leads.map(lead => {
    const cleanPhone = getCleanPhone(lead.phone);
    const dateFormatted = lead.createdAt ? new Date(lead.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'Today';

    let statusClass = 'status-new';
    if (lead.status === 'Contacted') statusClass = 'status-contacted';
    else if (lead.status === 'Proposal Sent') statusClass = 'status-proposal';
    else if (lead.status === 'Won') statusClass = 'status-won';
    else if (lead.status === 'Archived') statusClass = 'status-archived';

    return `
      <tr>
        <td class="lead-name-cell">
          <strong>${escapeHtml(lead.name)}</strong>
          <small>${lead.id} • ${dateFormatted}</small>
        </td>
        <td>
          <a href="https://wa.me/91${cleanPhone}?text=Hi%20${encodeURIComponent(lead.name)},%20this%20is%20Echosphere%20Digitals%20regarding%20your%20inquiry%20for%20${encodeURIComponent(lead.package)}." target="_blank" rel="noopener noreferrer" class="contact-pill-link" title="Open WhatsApp Chat">
            <span style="color: #25d366;">💬</span> +91 ${lead.phone}
          </a>
          ${lead.website ? `<br><small style="color: #64748b;">${escapeHtml(lead.website)}</small>` : ''}
        </td>
        <td>
          <span style="font-size: 0.85rem; color: #cbd5e1;">${escapeHtml(lead.city || 'Pune & PCMC')}</span>
        </td>
        <td>
          <strong style="color: #38bdf8; font-size: 0.88rem;">${escapeHtml(lead.package)}</strong>
        </td>
        <td>
          <span class="status-badge ${statusClass}" onclick="openLeadModal('${lead.id}')">
            ${lead.status}
          </span>
        </td>
        <td>
          <strong style="font-family: 'Space Grotesk', sans-serif; color: #ffffff;">₹${formatINR(lead.estValue || 0)}</strong>
        </td>
        <td>
          <div style="display: flex; gap: 8px;">
            <button class="dash-btn" style="padding: 6px 12px; font-size: 0.78rem;" onclick="openLeadModal('${lead.id}')">
              Review Dossier
            </button>
            <a href="https://wa.me/91${cleanPhone}?text=Hi%20${encodeURIComponent(lead.name)},%20greetings%20from%20Echosphere%20Digitals!" target="_blank" rel="noopener noreferrer" class="dash-btn dash-btn-whatsapp" style="padding: 6px 10px; font-size: 0.78rem;" title="Instant WhatsApp">
              💬
            </a>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function renderKanbanView(leads) {
  const tableWrap = document.getElementById('table-view-wrap');
  const kanbanWrap = document.getElementById('kanban-view-wrap');

  if (tableWrap) tableWrap.style.display = 'none';
  if (kanbanWrap) kanbanWrap.style.display = 'grid';

  const columns = {
    'New': document.getElementById('kanban-col-new'),
    'Contacted': document.getElementById('kanban-col-contacted'),
    'Proposal Sent': document.getElementById('kanban-col-proposal'),
    'Won': document.getElementById('kanban-col-won')
  };

  const counts = { 'New': 0, 'Contacted': 0, 'Proposal Sent': 0, 'Won': 0 };

  // Reset columns
  Object.keys(columns).forEach(key => {
    if (columns[key]) columns[key].innerHTML = '';
  });

  leads.forEach(lead => {
    const colKey = columns[lead.status] ? lead.status : 'New';
    counts[colKey]++;

    const colEl = columns[colKey];
    if (!colEl) return;

    const card = document.createElement('div');
    card.className = 'kanban-card';
    card.onclick = () => openLeadModal(lead.id);

    card.innerHTML = `
      <h5>${escapeHtml(lead.name)}</h5>
      <div class="kanban-card-meta">
        <div>📍 ${escapeHtml(lead.city)}</div>
        <div style="color: #38bdf8; margin-top: 3px;">📦 ${escapeHtml(lead.package)}</div>
      </div>
      <div class="kanban-card-footer">
        <strong style="color: #00f0ff; font-family: 'Space Grotesk';">₹${formatINR(lead.estValue || 0)}</strong>
        <span style="font-size: 0.75rem; color: #94a3b8;">${lead.phone}</span>
      </div>
    `;

    colEl.appendChild(card);
  });

  // Update badge count numbers
  document.getElementById('count-new').textContent = counts['New'];
  document.getElementById('count-contacted').textContent = counts['Contacted'];
  document.getElementById('count-proposal').textContent = counts['Proposal Sent'];
  document.getElementById('count-won').textContent = counts['Won'];
}

/* --------------------------------------------------------------------------
   4. LEAD DOSSIER MODAL & ACTIONS
   -------------------------------------------------------------------------- */
window.openLeadModal = function(leadId) {
  const lead = allQueries.find(q => q.id === leadId);
  if (!lead) return;

  activeLead = lead;
  const modal = document.getElementById('lead-dossier-modal');
  if (!modal) return;

  const cleanPhone = getCleanPhone(lead.phone);

  document.getElementById('dossier-lead-id').textContent = lead.id;
  document.getElementById('dossier-name').textContent = lead.name;
  document.getElementById('dossier-phone').textContent = '+91 ' + lead.phone;
  document.getElementById('dossier-email').textContent = lead.email || 'Not provided';
  document.getElementById('dossier-website').textContent = lead.website || 'Not provided';
  document.getElementById('dossier-city').textContent = lead.city || 'Pune & PCMC';
  document.getElementById('dossier-package').textContent = lead.package;
  document.getElementById('dossier-value').textContent = '₹' + formatINR(lead.estValue || 0);
  document.getElementById('dossier-status-select').value = lead.status;
  document.getElementById('dossier-priority-select').value = lead.priority || 'Medium';
  document.getElementById('dossier-notes').value = lead.notes || '';

  // Setup WhatsApp 1-Click Action
  const waBtn = document.getElementById('dossier-btn-whatsapp');
  const pitchMsg = `Hi ${lead.name}, greetings from Echosphere Digitals! We received your inquiry regarding ${lead.package}. We would love to walk you through our custom roadmap and schedule your Free Strategy Consultation.`;
  waBtn.href = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(pitchMsg)}`;

  // Setup Direct Call Action
  const callBtn = document.getElementById('dossier-btn-call');
  callBtn.href = `tel:+91${cleanPhone}`;

  // Setup Direct Website / Instagram Action
  const webBtn = document.getElementById('dossier-btn-website');
  if (lead.website && lead.website.startsWith('@')) {
    webBtn.href = `https://instagram.com/${lead.website.replace('@', '')}`;
    webBtn.style.display = 'inline-flex';
  } else if (lead.website && lead.website.startsWith('http')) {
    webBtn.href = lead.website;
    webBtn.style.display = 'inline-flex';
  } else {
    webBtn.style.display = 'none';
  }

  modal.classList.add('active');
};

/* --------------------------------------------------------------------------
   5. EVENT LISTENERS & ACTIONS
   -------------------------------------------------------------------------- */
function initEventListeners() {
  // Search and filters
  const searchInput = document.getElementById('search-query');
  const statusFilter = document.getElementById('filter-status');
  const cityFilter = document.getElementById('filter-city');

  if (searchInput) searchInput.addEventListener('input', filterAndRender);
  if (statusFilter) statusFilter.addEventListener('change', filterAndRender);
  if (cityFilter) cityFilter.addEventListener('change', filterAndRender);

  // View Mode Toggle
  const viewTableBtn = document.getElementById('view-btn-table');
  const viewKanbanBtn = document.getElementById('view-btn-kanban');

  if (viewTableBtn && viewKanbanBtn) {
    viewTableBtn.addEventListener('click', () => {
      currentViewMode = 'table';
      viewTableBtn.classList.add('active');
      viewKanbanBtn.classList.remove('active');
      filterAndRender();
    });

    viewKanbanBtn.addEventListener('click', () => {
      currentViewMode = 'kanban';
      viewKanbanBtn.classList.add('active');
      viewTableBtn.classList.remove('active');
      filterAndRender();
    });
  }

  // Modal Closers
  const closeDossierBtn = document.getElementById('close-dossier-modal');
  const dossierModal = document.getElementById('lead-dossier-modal');

  if (closeDossierBtn && dossierModal) {
    closeDossierBtn.addEventListener('click', () => dossierModal.classList.remove('active'));
    dossierModal.addEventListener('click', (e) => {
      if (e.target === dossierModal) dossierModal.classList.remove('active');
    });
  }

  // Save Notes & Status in Dossier
  const saveDossierBtn = document.getElementById('save-dossier-btn');
  if (saveDossierBtn) {
    saveDossierBtn.addEventListener('click', async () => {
      if (!activeLead) return;

      activeLead.status = document.getElementById('dossier-status-select').value;
      activeLead.priority = document.getElementById('dossier-priority-select').value;
      activeLead.notes = document.getElementById('dossier-notes').value;

      await persistQueries();
      renderDashboard();
      dossierModal.classList.remove('active');
      showToast('Lead dossier updated successfully!');
    });
  }

  // Archive / Delete Lead
  const deleteLeadBtn = document.getElementById('delete-lead-btn');
  if (deleteLeadBtn) {
    deleteLeadBtn.addEventListener('click', async () => {
      if (!activeLead) return;
      const leadToDelete = activeLead;
      if (confirm(`Are you sure you want to delete lead ${leadToDelete.name}?`)) {
        allQueries = allQueries.filter(q => q.id !== leadToDelete.id);
        activeLead = null;
        localStorage.setItem('echosphere_queries', JSON.stringify(allQueries));
        window.dispatchEvent(new Event('storage'));
        if (hasApiBackend) {
          try {
            await fetch(`${getApiBase()}/api/queries/${encodeURIComponent(leadToDelete.id)}`, {
              method: 'DELETE',
              headers: { 'x-admin-pin': getAdminPin() }
            });
          } catch (e) {}
        }
        renderDashboard();
        dossierModal.classList.remove('active');
        showToast('Lead removed from active view.');
      }
    });
  }

  // Manual Add Lead Modal
  const openAddLeadBtn = document.getElementById('open-add-lead-btn');
  const addLeadModal = document.getElementById('add-lead-modal');
  const closeAddLeadBtn = document.getElementById('close-add-lead-modal');
  const addLeadForm = document.getElementById('add-lead-form');

  if (openAddLeadBtn && addLeadModal) {
    openAddLeadBtn.addEventListener('click', () => addLeadModal.classList.add('active'));
    closeAddLeadBtn.addEventListener('click', () => addLeadModal.classList.remove('active'));
    addLeadModal.addEventListener('click', (e) => {
      if (e.target === addLeadModal) addLeadModal.classList.remove('active');
    });
  }

  if (addLeadForm) {
    addLeadForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const newLead = {
        id: `ECHO-${Date.now().toString().slice(-5)}`,
        name: document.getElementById('manual-name').value,
        phone: document.getElementById('manual-phone').value,
        email: document.getElementById('manual-email').value,
        website: document.getElementById('manual-website').value,
        city: document.getElementById('manual-city').value,
        package: document.getElementById('manual-package').value,
        status: "New",
        priority: document.getElementById('manual-priority').value,
        estValue: parseInt(document.getElementById('manual-value').value || 8499, 10),
        createdAt: new Date().toISOString(),
        notes: document.getElementById('manual-notes').value || 'Manually logged from phone/WhatsApp.'
      };

      allQueries.unshift(newLead);
      localStorage.setItem('echosphere_queries', JSON.stringify(allQueries));
      window.dispatchEvent(new Event('storage'));

      if (hasApiBackend) {
        try {
          await fetch(`${getApiBase()}/api/queries`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-admin-pin': getAdminPin()
            },
            body: JSON.stringify(newLead)
          });
        } catch (err) {}
      }

      renderDashboard();
      addLeadForm.reset();
      addLeadModal.classList.remove('active');
      showToast('New client lead logged successfully!');
    });
  }

  // Export CSV (Works both with Python backend and statically on GitHub Pages / Vercel)
  const exportBtn = document.getElementById('export-csv-btn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const headers = ['ID', 'Date', 'Name', 'Phone', 'Email', 'Website/Insta', 'City', 'Package', 'Status', 'Priority', 'Est Value (INR)', 'Notes'];
      const escapeCsv = (val) => `"${String(val || '').replace(/"/g, '""')}"`;
      const rows = [headers.join(',')];
      allQueries.forEach(q => {
        rows.push([
          escapeCsv(q.id),
          escapeCsv((q.createdAt || '').slice(0, 10)),
          escapeCsv(q.name),
          escapeCsv(q.phone),
          escapeCsv(q.email),
          escapeCsv(q.website),
          escapeCsv(q.city),
          escapeCsv(q.package),
          escapeCsv(q.status),
          escapeCsv(q.priority),
          Number(q.estValue || 0),
          escapeCsv(q.notes)
        ].join(','));
      });
      const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'echosphere-leads.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Exported leads to echosphere-leads.csv');
    });
  }

  // Refresh
  const refreshBtn = document.getElementById('refresh-leads-btn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', async () => {
      await initQueries();
      showToast('Leads refreshed.');
    });
  }
}

/* --------------------------------------------------------------------------
   HELPERS
   -------------------------------------------------------------------------- */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function showToast(message) {
  let toast = document.querySelector('.dash-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'dash-toast';
    toast.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: #0b152d;
      border: 1px solid #00f0ff;
      color: #ffffff;
      padding: 12px 20px;
      border-radius: 10px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.8), 0 0 20px rgba(0,240,255,0.3);
      z-index: 1000;
      font-size: 0.9rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 10px;
      transition: transform 0.3s ease;
    `;
    document.body.appendChild(toast);
  }

  toast.innerHTML = `<span style="color: #00f0ff;">✦</span> ${message}`;
  toast.style.transform = 'translateY(0)';

  setTimeout(() => {
    toast.style.transform = 'translateY(150%)';
  }, 3500);
}
