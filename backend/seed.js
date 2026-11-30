/**
 * ============================================================================
 * QuickDesk — Database Seeder Script (Week 13 S52 Standard)
 * ----------------------------------------------------------------------------
 * Mahasiswa: Johannes Christian Tahun (01881250050) — Kelompok 12
 *
 * Fungsi:
 * - Menyiapkan skema tabel (users & tickets) jika belum ada.
 * - Memasukkan data awal (initial seed) untuk akun demo tim & tiket contoh.
 * - Sesuai Slide 55: Dijalankan di production (Turso) HANYA SEKALI saat setup awal.
 * ============================================================================
 */

const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

// Baca .env jika ada
try {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const match = trimmed.match(/^([\w.-]+)\s*=\s*(.*)?$/);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = (match[2] || '').trim().replace(/^['"]|['"]$/g, '');
      }
    }
  }
} catch (e) {
  console.warn('[Seed] Warning saat baca .env:', e.message);
}

const dbPath = path.join(__dirname, 'quickdesk.db');
console.log(`[Seed] Menghubungkan ke database: ${dbPath}`);
const db = new Database(dbPath);
db.pragma('foreign_keys = ON');

// 1. Skema Tabel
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
    status TEXT NOT NULL DEFAULT 'OPEN',
    assigned_name TEXT,
    assigned_role TEXT,
    estimated_sla TEXT,
    rating INTEGER,
    satisfaction TEXT,
    feedback_text TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    resolved_at DATETIME,
    FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

console.log('[Seed] Skema tabel users & tickets berhasil dipersiapkan.');

// 2. Data Pengguna Tim (Password default: 'password123')
const passwordHash = bcrypt.hashSync('password123', 10);
const usersToSeed = [
  { username: 'admin', full_name: 'IT Support Administrator', role: 'admin' },
  { username: 'johannes', full_name: 'Johannes Christian Tahun', role: 'employee' },
  { username: 'aldrich', full_name: 'Aldrich Taqi Marvel', role: 'employee' },
  { username: 'ivan', full_name: 'Ivan Pratama', role: 'employee' },
  { username: 'darren', full_name: 'Darren Christian Rapang', role: 'employee' }
];

const seedUser = db.prepare(`
  INSERT OR IGNORE INTO users (username, password_hash, full_name, role)
  VALUES (@username, @password_hash, @full_name, @role)
`);

for (const u of usersToSeed) {
  seedUser.run({
    username: u.username,
    password_hash: passwordHash,
    full_name: u.full_name,
    role: u.role
  });
}
console.log('[Seed] 5 akun pengguna tim & IT Admin siap digunakan.');

// 3. Verifikasi Jumlah Tiket
const countTickets = db.prepare('SELECT COUNT(*) as count FROM tickets').get();
console.log(`[Seed] Jumlah tiket saat ini: ${countTickets.count} tiket.`);
console.log('[Seed] Seeding database selesai dengan sukses (100% OK).');
db.close();
