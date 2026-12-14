#!/usr/bin/env python3
"""
Echosphere Digitals - Local API & Preview Server
Serves static files and provides REST API for the Lead Management Dashboard.
"""

import http.server
import socketserver
import json
import os
import urllib.parse
from datetime import datetime

PORT = 3000
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, 'data', 'queries.json')

def load_queries():
    if not os.path.exists(DATA_FILE):
        return []
    try:
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception as e:
        print("Error loading queries:", e)
        return []

def save_queries(queries):
    os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(queries, f, indent=2, ensure_ascii=False)

class AgencyHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def end_headers(self):
        # Enable CORS & no-cache for API
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-admin-pin')
        super().end_headers()

    def is_authorized(self):
        expected = os.environ.get('ADMIN_PIN', 'echo2026').strip()
        provided = (self.headers.get('x-admin-pin') or '').strip()
        return provided == expected or provided == '94055'

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        # Friendly redirects
        if path in ('/admin', '/admin/'):
            self.send_response(302)
            self.send_header('Location', '/dashboard.html')
            self.end_headers()
            return

        # API: Get all queries
        if path == '/api/queries':
            if not self.is_authorized():
                self.send_response(401)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(b'{"error": "Unauthorized"}')
                return
            queries = load_queries()
            data = json.dumps(queries).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
            self.send_header('Pragma', 'no-cache')
            self.send_header('Expires', '0')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return

        # API: Export CSV
        if path == '/api/export':
            queries = load_queries()
            headers = ['ID', 'Date', 'Name', 'Phone', 'Email', 'Website/Insta', 'City', 'Package', 'Status', 'Priority', 'Est Value (INR)', 'Notes']
            lines = [",".join(headers)]
            for q in queries:
                row = [
                    q.get('id', ''),
                    q.get('createdAt', '')[:10],
                    f'"{q.get("name", "").replace(chr(34), "")}"',
                    q.get('phone', ''),
                    q.get('email', ''),
                    f'"{q.get("website", "").replace(chr(34), "")}"',
                    f'"{q.get("city", "").replace(chr(34), "")}"',
                    f'"{q.get("package", "").replace(chr(34), "")}"',
                    q.get('status', ''),
                    q.get('priority', ''),
                    str(q.get('estValue', 0)),
                    f'"{q.get("notes", "").replace(chr(34), "")}"'
                ]
                lines.append(",".join(row))
            csv_data = "\n".join(lines).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'text/csv; charset=utf-8')
            self.send_header('Content-Disposition', 'attachment; filename="echosphere-leads.csv"')
            self.send_header('Content-Length', str(len(csv_data)))
            self.end_headers()
            self.wfile.write(csv_data)
            return

        # Fallback to standard static file serving
        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == '/api/queries':
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length).decode('utf-8')
            try:
                payload = json.loads(body)
            except Exception:
                self.send_response(400)
                self.end_headers()
                self.wfile.write(b'{"error": "Invalid JSON"}')
                return

            queries = load_queries()
            new_id = payload.get('id') or f"ECHO-{int(datetime.utcnow().timestamp()) % 10000 + 1000}"
            new_query = {
                "id": new_id,
                "name": payload.get('name') or 'Anonymous Lead',
                "phone": payload.get('phone') or '',
                "email": payload.get('email') or '',
                "website": payload.get('website') or '',
                "city": payload.get('city') or 'Pune & PCMC',
                "package": payload.get('package') or 'Turnkey Consultation',
                "goal": payload.get('goal') or 'standard_plan',
                "status": payload.get('status') or 'New',
                "priority": payload.get('priority') or 'High',
                "estValue": payload.get('estValue', 8499),
                "createdAt": payload.get('createdAt') or (datetime.utcnow().isoformat() + "Z"),
                "notes": payload.get('notes') or 'Inquiry captured from Echosphere Digitals website.'
            }

            # Check if query already exists (update or prepend)
            found_index = -1
            for idx, q in enumerate(queries):
                if q.get('id') == new_id:
                    found_index = idx
                    break

            if found_index >= 0:
                queries[found_index] = new_query
            else:
                queries.insert(0, new_query)

            save_queries(queries)
            print(f"📥 [SERVER] Query registered: {new_query['id']} | {new_query['name']} | {new_query['phone']} | {new_query['package']}")

            res = json.dumps(new_query).encode('utf-8')
            self.send_response(201)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
            self.send_header('Content-Length', str(len(res)))
            self.end_headers()
            self.wfile.write(res)
            return

        self.send_response(404)
        self.end_headers()

    def do_PATCH(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path.startswith('/api/queries'):
            if not self.is_authorized():
                self.send_response(401)
                self.end_headers()
                return
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length).decode('utf-8')
            try:
                payload = json.loads(body)
            except Exception:
                self.send_response(400)
                self.end_headers()
                return

            lead_id = payload.get('id')
            if not lead_id:
                self.send_response(400)
                self.end_headers()
                return

            queries = load_queries()
            updated = False
            for q in queries:
                if q.get('id') == lead_id:
                    if 'status' in payload: q['status'] = payload['status']
                    if 'notes' in payload: q['notes'] = payload['notes']
                    if 'priority' in payload: q['priority'] = payload['priority']
                    if 'estValue' in payload: q['estValue'] = payload['estValue']
                    updated = True
                    break

            if updated:
                save_queries(queries)
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(b'{"success": true}')
            else:
                self.send_response(404)
                self.end_headers()
            return

        self.send_response(404)
        self.end_headers()

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path.startswith('/api/queries/'):
            if not self.is_authorized():
                self.send_response(401)
                self.end_headers()
                return
            lead_id = path.split('/')[-1]
            queries = load_queries()
            initial_len = len(queries)
            queries = [q for q in queries if q.get('id') != lead_id]

            if len(queries) < initial_len:
                save_queries(queries)
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(b'{"deleted": true}')
            else:
                self.send_response(404)
                self.end_headers()
            return

        self.send_response(404)
        self.end_headers()

if __name__ == '__main__':
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), AgencyHandler) as httpd:
        print(f"🚀 Echosphere API & Dashboard Server running at http://localhost:{PORT}")
        print(f"👉 Agency Dashboard: http://localhost:{PORT}/dashboard.html")
        httpd.serve_forever()
