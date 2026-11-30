/**
 * ============================================================================
 * QuickDesk — Internal IT Helpdesk & Support Ticketing Portal
 * Backend REST API Server (Node.js + Express 5 + SQLite + JWT Authentication)
 * Course: Web and Mobile Application Development (Kelompok 12)
 *
 * Tim Pengembang (Semua Anggota adalah USER / Pelapor Kendala):
 * - Johannes Christian Tahun (01881250050) — Frontend UI & QA Tester
 * - Aldrich Taqi Marvel (01881250005)      — Backend API Engineer
 * - Ivan Pratama (01881250021)             — Database & Data Modeling
 * - Darren Christian Rapang (01881250011)  — System Analyst & Documentation
 *
 * Integrasi AI (Week 11):
 * - Google Gemini API (gemini-1.5-flash / gemini-2.0-flash) via Cloud REST
 * - 9Router Local Gateway (OpenAI-compatible proxy)
 * - Autonomous Local Rule-based NLP Engine (Zero-fail fallback)
 * ============================================================================
 */

const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');

// ----------------------------------------------------------------------------
// LOAD ENVIRONMENT VARIABLES (.env)
// ----------------------------------------------------------------------------
try {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const match = trimmed.match(/^([\w.-]+)\s*=\s*(.*)?$/);
      if (match) {
        const key = match[1];
        let val = match[2] || '';
        val = val.trim().replace(/^['"]|['"]$/g, '');
        if (!process.env[key]) process.env[key] = val;
      }
    }
  }
} catch (e) {
  console.warn('[Env] Peringatan saat membaca file .env:', e.message);
}

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'quickdesk-secret-key-2026';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
const NINEROUTER_BASE_URL = process.env.NINEROUTER_BASE_URL || 'http://127.0.0.1:20128/v1';
const NINEROUTER_API_KEY = process.env.NINEROUTER_API_KEY || 'sk-1ff70531225b67a1-ib7y3c-3d9e01cc';
const NINEROUTER_MODEL = process.env.NINEROUTER_MODEL || 'gemini/gemini-1.5-flash';

// ----------------------------------------------------------------------------
// MIDDLEWARE GLOBAL
// ----------------------------------------------------------------------------
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// SPA Fallback Middleware
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api')) {
    return res.sendFile(path.join(__dirname, 'public', 'index.html'));
  }
  next();
});

// ----------------------------------------------------------------------------
// INISIALISASI DATABASE SQLITE
// ----------------------------------------------------------------------------
const dbPath = path.join(__dirname, 'quickdesk.db');
const db = new Database(dbPath);
db.pragma('foreign_keys = ON');

// ----------------------------------------------------------------------------
// 1. SKEMA TABEL DATABASE (Users & Tickets)
// ----------------------------------------------------------------------------
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT CHECK(role IN ('admin', 'employee', 'user')) NOT NULL DEFAULT 'employee',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    requester_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    priority TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Open',
    assigned_to INTEGER,
    assigned_name TEXT,
    assigned_role TEXT,
    estimated_sla TEXT,
    rating INTEGER,
    satisfaction TEXT,
    feedback_text TEXT,
    resolved_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
  );
`);

// Migrasi kolom tambahan secara aman jika tabel lama sudah ada
try { db.exec("ALTER TABLE tickets ADD COLUMN assigned_name TEXT;"); } catch (e) {}
try { db.exec("ALTER TABLE tickets ADD COLUMN assigned_role TEXT;"); } catch (e) {}
try { db.exec("ALTER TABLE tickets ADD COLUMN estimated_sla TEXT;"); } catch (e) {}
try { db.exec("ALTER TABLE tickets ADD COLUMN rating INTEGER;"); } catch (e) {}
try { db.exec("ALTER TABLE tickets ADD COLUMN satisfaction TEXT;"); } catch (e) {}
try { db.exec("ALTER TABLE tickets ADD COLUMN feedback_text TEXT;"); } catch (e) {}
try { db.exec("ALTER TABLE tickets ADD COLUMN resolved_at DATETIME;"); } catch (e) {}

// ----------------------------------------------------------------------------
// 2. SEED DATA AWAL (Pengisian Akun Tim & Tiket Dummy Testing)
// ----------------------------------------------------------------------------
const seedUser = db.prepare(`
  INSERT OR IGNORE INTO users (username, password_hash, full_name, role)
  VALUES (?, ?, ?, ?)
`);

const saltRounds = 10;
const adminHash = bcrypt.hashSync('admin123', saltRounds);
const userHash = bcrypt.hashSync('user123', saltRounds);

// Seluruh anggota kelompok adalah USER / Mahasiswa (role di DB: employee):
seedUser.run('johannes', userHash, 'Johannes Christian Tahun', 'employee');
seedUser.run('aldrich', userHash, 'Aldrich Taqi Marvel', 'employee');
seedUser.run('ivan', userHash, 'Ivan Pratama', 'employee');
seedUser.run('darren', userHash, 'Darren Christian Rapang', 'employee');
seedUser.run('user', userHash, 'Johannes Christian Tahun (Demo)', 'employee');

// Akun IT Administrator:
seedUser.run('admin', adminHash, 'Budi Santoso (Lead IT Helpdesk)', 'admin');

// Seed Dummy Tickets jika tabel masih kosong
const countTickets = db.prepare('SELECT COUNT(*) as count FROM tickets').get();
if (countTickets.count === 0) {
  const insertTicket = db.prepare(`
    INSERT INTO tickets (
      requester_id, title, category, priority, description, status,
      assigned_name, assigned_role, estimated_sla, rating, satisfaction, feedback_text, resolved_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertTicket.run(
    1,
    'Koneksi Wi-Fi SSID Campus_Secure Sering Request Timeout (RTO)',
    'Network',
    'HIGH',
    'Koneksi nirkabel pada Access Point lantai 2 Gedung B mengalami packet loss di atas 45%.',
    'In Progress',
    'Rian Pratama',
    'Network Engineer',
    '8 Jam Kerja (1 Hari)',
    null, null, null, null
  );

  insertTicket.run(
    2,
    'Proyektor Ruang 304 Mengalami Distorsi Warna Lampu Menguning',
    'Hardware',
    'MEDIUM',
    'Output proyeksi menghasilkan bias kuning pekat. Perlu penggantian unit lampu.',
    'Resolved',
    'Hendra Wijaya',
    'Hardware Specialist',
    '24 Jam Kerja (1–2 Hari)',
    5,
    'Sangat Puas',
    'Respon cepat sekali! Teknisi langsung datang 30 menit setelah tiket diajukan.',
    '2026-10-26 15:40'
  );

  insertTicket.run(
    3,
    'Kegagalan Sinkronisasi Autentikasi Portal Akademik (HTTP 500)',
    'Access & Account',
    'HIGH',
    'Sesi login mahasiswa terputus akibat kendala cache token JWT.',
    'Resolved',
    'Siti Rahma',
    'Software & Account Support',
    '8 Jam Kerja (1 Hari)',
    4,
    'Puas',
    'Akun portal sudah bisa diakses kembali untuk input KRS.',
    '2026-10-25 16:30'
  );
}

// ----------------------------------------------------------------------------
// 3. MIDDLEWARE AUTENTIKASI (JWT Token Guard)
// ----------------------------------------------------------------------------
function requireAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(401).json({ error: 'Akses ditolak: Token autentikasi tidak disertakan.' });
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Format header salah. Gunakan format: Bearer <token>' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Token tidak valid atau sudah kedaluwarsa.' });
  }
}

// ----------------------------------------------------------------------------
// 4. ENDPOINT AUTENTIKASI (Register & Login)
// ----------------------------------------------------------------------------
app.post('/api/auth/register', (req, res) => {
  const { username, password, full_name, role } = req.body;

  if (!username || !password || !full_name) {
    return res.status(400).json({ error: 'Data tidak lengkap. Field username, password, dan full_name wajib diisi.' });
  }

  const assignedRole = role === 'admin' ? 'admin' : 'employee';
  const passwordHash = bcrypt.hashSync(password, 10);

  try {
    const stmt = db.prepare(`
      INSERT INTO users (username, password_hash, full_name, role)
      VALUES (?, ?, ?, ?)
    `);
    const info = stmt.run(username, passwordHash, full_name, assignedRole);
    return res.status(201).json({
      message: 'Registrasi berhasil',
      user: {
        id: info.lastInsertRowid,
        username,
        full_name,
        role: assignedRole
      }
    });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ error: 'Username sudah digunakan oleh akun lain.' });
    }
    return res.status(500).json({ error: 'Terjadi kesalahan pada server: ' + err.message });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username dan password wajib diisi.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user) {
    return res.status(401).json({ error: 'Kredensial tidak valid: username tidak ditemukan.' });
  }

  const isPasswordValid = bcrypt.compareSync(password, user.password_hash);
  if (!isPasswordValid) {
    return res.status(401).json({ error: 'Kredensial tidak valid: kata sandi salah.' });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role, full_name: user.full_name },
    JWT_SECRET,
    { expiresIn: '8h' }
  );

  return res.json({
    message: 'Login berhasil',
    token,
    user: {
      id: user.id,
      username: user.username,
      full_name: user.full_name,
      role: user.role
    }
  });
});

// ----------------------------------------------------------------------------
// 5. ENDPOINT MANAJEMEN TIKET IT (Protected by JWT)
// ----------------------------------------------------------------------------
app.get('/api/tickets', requireAuth, (req, res) => {
  let query = `
    SELECT t.*, u.full_name as requester_name, u.username as requester_username
    FROM tickets t
    JOIN users u ON t.requester_id = u.id
  `;
  const params = [];

  if (req.user.role !== 'admin') {
    query += ' WHERE t.requester_id = ?';
    params.push(req.user.id);
  }

  query += ' ORDER BY t.created_at DESC';

  const rows = db.prepare(query).all(...params);
  return res.json(rows);
});

app.get('/api/tickets/:id', requireAuth, (req, res) => {
  const ticket = db.prepare(`
    SELECT t.*, u.full_name as requester_name, u.username as requester_username
    FROM tickets t
    JOIN users u ON t.requester_id = u.id
    WHERE t.id = ?
  `).get(req.params.id);

  if (!ticket) {
    return res.status(404).json({ error: 'Tiket dengan ID tersebut tidak ditemukan.' });
  }

  if (req.user.role !== 'admin' && ticket.requester_id !== req.user.id) {
    return res.status(403).json({ error: 'Akses ditolak: Anda tidak memiliki izin untuk melihat tiket ini.' });
  }

  return res.json(ticket);
});

app.post('/api/tickets', requireAuth, (req, res) => {
  const { title, category, priority, description, estimated_sla, assigned_name, assigned_role } = req.body;

  if (!title || !category || !priority || !description) {
    return res.status(400).json({ error: 'Semua field (title, category, priority, description) wajib diisi.' });
  }

  let defaultTechName = assigned_name || 'Hendra Wijaya';
  let defaultTechRole = assigned_role || 'Hardware Specialist';

  const catLower = category.toLowerCase();
  if (catLower.includes('net') || catLower.includes('wifi')) {
    defaultTechName = 'Rian Pratama';
    defaultTechRole = 'Network Engineer';
  } else if (catLower.includes('data') || catLower.includes('sql')) {
    defaultTechName = 'Agus Setiawan';
    defaultTechRole = 'Database Administrator';
  } else if (catLower.includes('soft') || catLower.includes('pass') || catLower.includes('akun')) {
    defaultTechName = 'Siti Rahma';
    defaultTechRole = 'Software & Account Support';
  }

  const sla = estimated_sla || (priority === 'URGENT' ? '2 – 4 Jam' : priority === 'HIGH' ? '8 Jam Kerja (1 Hari)' : '24 Jam');

  const stmt = db.prepare(`
    INSERT INTO tickets (
      requester_id, title, category, priority, description, status,
      assigned_name, assigned_role, estimated_sla
    )
    VALUES (?, ?, ?, ?, ?, 'Open', ?, ?, ?)
  `);

  const info = stmt.run(req.user.id, title, category, priority, description, defaultTechName, defaultTechRole, sla);
  const createdTicket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(info.lastInsertRowid);

  return res.status(201).json({
    message: 'Laporan tiket berhasil dibuat.',
    ticket: createdTicket
  });
});

app.patch('/api/tickets/:id', requireAuth, (req, res) => {
  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id);
  if (!ticket) {
    return res.status(404).json({ error: 'Tiket tidak ditemukan.' });
  }

  const { status, priority, category, title, description, assigned_name, assigned_role } = req.body;

  if (status && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Akses ditolak: Hanya IT Admin yang berwenang mengubah status penyelesaian tiket.' });
  }

  const newStatus = status !== undefined ? status : ticket.status;
  const newPriority = priority !== undefined ? priority : ticket.priority;
  const newCategory = category !== undefined ? category : ticket.category;
  const newTitle = title !== undefined ? title : ticket.title;
  const newDescription = description !== undefined ? description : ticket.description;
  const newAssignedName = assigned_name !== undefined ? assigned_name : ticket.assigned_name;
  const newAssignedRole = assigned_role !== undefined ? assigned_role : ticket.assigned_role;
  const resolvedAt = (newStatus.toLowerCase() === 'resolved' && !ticket.resolved_at) ? new Date().toISOString() : ticket.resolved_at;

  const stmt = db.prepare(`
    UPDATE tickets
    SET status = ?, priority = ?, category = ?, title = ?, description = ?,
        assigned_name = ?, assigned_role = ?, resolved_at = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  stmt.run(newStatus, newPriority, newCategory, newTitle, newDescription, newAssignedName, newAssignedRole, resolvedAt, req.params.id);
  const updatedTicket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id);

  return res.json({
    message: 'Data tiket berhasil diperbarui.',
    ticket: updatedTicket
  });
});

app.patch('/api/tickets/:id/feedback', requireAuth, (req, res) => {
  const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id);
  if (!ticket) {
    return res.status(404).json({ error: 'Tiket tidak ditemukan.' });
  }

  const { rating, satisfaction, feedback_text } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating wajib berupa angka antara 1 s.d. 5 bintang.' });
  }

  const stmt = db.prepare(`
    UPDATE tickets
    SET rating = ?, satisfaction = ?, feedback_text = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  stmt.run(rating, satisfaction || 'Puas', feedback_text || '', req.params.id);
  const updatedTicket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id);

  return res.json({
    message: 'Ulasan dan rating kepuasan berhasil disimpan.',
    ticket: updatedTicket
  });
});

app.delete('/api/tickets/:id', requireAuth, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Akses ditolak: Hanya IT Admin yang berwenang menghapus tiket dari sistem.' });
  }

  const stmt = db.prepare('DELETE FROM tickets WHERE id = ?');
  const info = stmt.run(req.params.id);

  if (info.changes === 0) {
    return res.status(404).json({ error: 'Tiket tidak ditemukan atau sudah dihapus.' });
  }

  return res.json({ message: 'Tiket berhasil dihapus secara permanen.' });
});

// ----------------------------------------------------------------------------
// 6. AI SERVICE & ENDPOINT — QuickDesk AI Ticket Triage & Priority Assistant
// ----------------------------------------------------------------------------

/**
 * 1. Panggilan ke Google Gemini API Asli (Google Generative Language REST)
 */
async function callGoogleGeminiAPI(title, description) {
  const apiKey = GEMINI_API_KEY;
  if (!apiKey) return null;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const systemInstruction = `You are an IT helpdesk specialist. Given a ticket title and description, classify the incident into a valid category (Hardware, Network, Software, Database, Access & Account) and priority (LOW, MEDIUM, HIGH, URGENT), and suggest 2 initial troubleshooting steps. Note that physical classroom and lab equipment (such as tables/meja, chairs/kursi, cables/kabel, outlets/stopkontak, AC, lamps, projector, monitors, PC hardware) belong to the Hardware category.
Return strictly valid JSON with this exact schema:
{
  "category": "Hardware" | "Network" | "Software" | "Database" | "Access & Account",
  "priority": "LOW" | "MEDIUM" | "HIGH" | "URGENT",
  "suggested_resolution": "short string with 2 troubleshooting steps"
}`;

  const promptText = `${systemInstruction}\n\nTicket Title: ${title}\nTicket Description: ${description}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: promptText }]
        }
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.1
      }
    })
  });

  if (!response.ok) {
    throw new Error(`Google Gemini API HTTP Error: ${response.status}`);
  }

  const data = await response.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error('Respons kosong dari Gemini API');

  const parsed = JSON.parse(rawText);
  return {
    category: parsed.category || 'Software',
    priority: (parsed.priority || 'MEDIUM').toUpperCase(),
    suggested_resolution: parsed.suggested_resolution || 'Periksa log error aplikasi.',
    engine: `Google Gemini Cloud (${GEMINI_MODEL})`
  };
}

/**
 * 2. Panggilan ke 9Router AI Gateway (Local OpenAI-Compatible Proxy)
 */
async function callNineRouterAPI(title, description) {
  const url = `${NINEROUTER_BASE_URL.replace(/\/+$/, '')}/chat/completions`;

  const promptText = `You are an IT helpdesk specialist. Given a ticket title and description, classify the incident into a valid category (Hardware, Network, Software, Database, Access & Account) and priority (LOW, MEDIUM, HIGH, URGENT), and suggest 2 initial troubleshooting steps. Return strictly valid JSON:
{"category": "Hardware", "priority": "HIGH", "suggested_resolution": "Inspect DHCP server leasing and reset subnet gateway switch."}

Ticket Title: ${title}
Ticket Description: ${description}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2500); // 2.5s fast timeout

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${NINEROUTER_API_KEY}`
      },
      body: JSON.stringify({
        model: NINEROUTER_MODEL,
        messages: [{ role: 'user', content: promptText }],
        temperature: 0.1
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) throw new Error(`9Router error ${response.status}`);
    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    const cleanJson = content.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleanJson);

    return {
      category: parsed.category || 'Software',
      priority: (parsed.priority || 'MEDIUM').toUpperCase(),
      suggested_resolution: parsed.suggested_resolution || 'Periksa konfigurasi aplikasi.',
      engine: `9Router Gateway (${NINEROUTER_MODEL})`
    };
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}

/**
 * 3. Mesin NLP Cerdas Lokal (Autonomous Fallback Tanpa Kuota / 100% Anti-Gagal)
 */
function localRuleBasedTriage(title, description) {
  const text = ((title || '') + ' ' + (description || '')).toLowerCase();

  let category = 'Hardware';
  let priority = 'MEDIUM';
  let suggestedResolution = 'Periksa kondisi fisik inventaris laboratorium/kelas dan jadwalkan inspeksi teknisi perangkat keras.';

  if (
    text.includes('wifi') ||
    text.includes('internet') ||
    text.includes('jaringan') ||
    text.includes('network') ||
    text.includes('switch') ||
    text.includes('lan') ||
    text.includes('rto')
  ) {
    category = 'Network';
    priority = 'HIGH';
    suggestedResolution = 'Periksa alokasi DHCP server leasing dan lakukan reboot pada switch / gateway subnet.';
  } else if (
    text.includes('database') ||
    text.includes('query') ||
    text.includes('sql') ||
    text.includes('timeout') ||
    text.includes('pool')
  ) {
    category = 'Database';
    priority = 'URGENT';
    suggestedResolution = 'Periksa connection pool database dan terminasi lock session yang memicu deadlock.';
  } else if (
    text.includes('password') ||
    text.includes('login') ||
    text.includes('akun') ||
    text.includes('sso') ||
    text.includes('lupa')
  ) {
    category = 'Access & Account';
    priority = 'LOW';
    suggestedResolution = 'Verifikasi identitas staf/mahasiswa dan kirim tautan reset kata sandi sementara.';
  } else if (
    text.includes('bug') ||
    text.includes('crash') ||
    text.includes('software') ||
    text.includes('aplikasi') ||
    text.includes('sistem') ||
    text.includes('error code')
  ) {
    category = 'Software';
    priority = 'MEDIUM';
    suggestedResolution = 'Periksa konfigurasi aplikasi, dependency packages, dan file log error server.';
  } else {
    // Default Hardware & Lab Technician (termasuk meja, kursi, kabel, stopkontak, ac, lampu, papan, proyektor, monitor, pc, printer, rusak, patah, dll.)
    category = 'Hardware';
    priority = (text.includes('mati total') || text.includes('terbakar') || text.includes('patah') || text.includes('rusak parah')) ? 'HIGH' : 'MEDIUM';
    suggestedResolution = 'Periksa kondisi fisik inventaris laboratorium/kelas dan jadwalkan perbaikan oleh tim teknisi perangkat keras.';
  }

  return {
    category,
    priority,
    suggested_resolution: suggestedResolution,
    engine: 'QuickDesk Hybrid Engine (Local Semantic)'
  };
}

/**
 * POST /api/ai/triage
 * Endpoint Terpadu Triage AI:
 * 1. Coba Google Gemini Cloud API jika ada GEMINI_API_KEY
 * 2. Coba 9Router Gateway lokal jika aktif
 * 3. Fallback instan ke QuickDesk Local Engine jika offline
 */
app.post('/api/ai/triage', async (req, res) => {
  const { title, description } = req.body;

  if (!title && !description) {
    return res.status(400).json({ error: 'Title atau description wajib diisi untuk analisis AI.' });
  }

  let result = null;

  // 1. Coba Google Gemini API resmi
  if (GEMINI_API_KEY) {
    try {
      result = await callGoogleGeminiAPI(title, description);
    } catch (err) {
      console.warn('[AI Triage] Panggilan Gemini API gagal, mencoba fallback:', err.message);
    }
  }

  // 2. Coba 9Router jika Gemini belum menghasilkan jawaban
  if (!result) {
    try {
      result = await callNineRouterAPI(title, description);
    } catch (err) {
      // 9Router tidak aktif atau timeout
    }
  }

  // 3. Fallback lokal anti-gagal
  if (!result) {
    result = localRuleBasedTriage(title, description);
  }

  const triagePayload = {
    category: result.category,
    priority: result.priority,
    suggested_resolution: result.suggested_resolution,
    badge: 'AI-suggested',
    ai_engine: result.engine,
    analyzed_at: new Date().toISOString()
  };

  return res.json({
    status: 'success',
    ...triagePayload,
    triage: triagePayload
  });
});

// ----------------------------------------------------------------------------
// 7. HEALTH CHECK ENDPOINT
// ----------------------------------------------------------------------------
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'QuickDesk IT Helpdesk API',
    database: 'SQLite (quickdesk.db)',
    ai_configured: !!GEMINI_API_KEY,
    gemini_model: GEMINI_MODEL,
    timestamp: new Date().toISOString()
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[QuickDesk API] Server berjalan di http://localhost:${PORT}`);
    if (GEMINI_API_KEY) {
      console.log(`[QuickDesk AI] Google Gemini API Aktif (Model: ${GEMINI_MODEL})`);
    } else {
      console.log(`[QuickDesk AI] Mode Hybrid Fallback Siap (Masukkan GEMINI_API_KEY di .env untuk Cloud AI)`);
    }
  });
}

module.exports = { app, db };
