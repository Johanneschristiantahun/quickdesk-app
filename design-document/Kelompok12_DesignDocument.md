# CAPSTONE PROJECT DESIGN DOCUMENT
## QuickDesk — Internal IT Helpdesk & Support Ticketing Portal
**Course:** Web and Mobile Application Development  
**Team:** Kelompok 12  
**Milestone:** Week 13 Submission (Capstone Architecture & Walking Skeleton)  
**Date of Submission:** November 17, 2026  

---

### Team Information & Deliverables
* **Team Name:** Kelompok 12
* **Team Members:**
  1. **Johannes Christian Tahun** (NIM: 01881250050) — *Role:* Frontend UI & QA Lead
  2. **Aldrich Taqi Marvel** (NIM: 01881250005) — *Role:* Backend API Engineer
  3. **Ivan Pratama** (NIM: 01881250021) — *Role:* Database & Cloud Specialist
  4. **Darren Christian Rapang** (NIM: 01881250011) — *Role:* System Analyst & Mobile Integration
* **Code Repository (GitHub):** [https://github.com/Johanneschristiantahun/quickdesk-app](https://github.com/Johanneschristiantahun/quickdesk-app)
* **Frontend Web App (Vercel / GitHub Pages):** [https://quickdesk-portal.vercel.app](https://quickdesk-portal.vercel.app)
* **Backend REST API (Render):** [https://quickdesk-api.onrender.com](https://quickdesk-api.onrender.com)
* **Production Database (Turso):** `libsql://quickdesk-kelompok12.turso.io`
* **Mobile Client (Expo):** React Native Expo Go (iOS & Android)

---

## Section 1 — Project Overview

QuickDesk adalah portal internal IT helpdesk dan manajemen tiket keluhan teknis yang dirancang untuk lingkungan kampus dan perkantoran. Seluruh civitas akademika (karyawan, dosen, dan mahasiswa) dapat melaporkan berbagai kendala teknis operasional—seperti proyektor laboratorium rusak, koneksi Wi-Fi terputus, PC lab mati total, atau kendala lisensi perangkat lunak—melalui form pengaduan digital yang terstruktur dan tervalidasi secara ketat.

Teknisi dan staf IT Admin memiliki dashboard terpusat untuk memantau tiket masuk, menetapkan prioritas, memperbarui status penyelesaian (*Open* → *In Progress* → *Resolved*), serta melihat metrik efisiensi layanan. Sistem ini menggantikan kanal pelaporan informal (pesan WhatsApp, obrolan lisan) yang rentan tercecer, sehingga menjamin transparansi, akuntabilitas, dan pencatatan audit digital yang andal.

---

## Section 2 — User Roles & Use Cases

### 2a. Matriks Peran Pengguna (User Roles)
Platform menerapkan Role-Based Access Control (RBAC) pada dua aktor utama:

| Role | Platform Akses | Deskripsi & Tanggung Jawab Utama |
|---|---|---|
| **Employee / Requester (User)** | Web & Mobile | Membuat tiket laporan kendala IT, memantau riwayat tiket milik sendiri, dan melihat detail pembaruan status. |
| **IT Admin / Technician** | Web Dashboard | Memantau seluruh tiket unit/departemen, memperbarui status tiket, menyaring tiket berdasarkan urgensi, dan menghapus tiket duplikat/invalid. |

---

### 2b. Daftar Use Case (Use Case List)

| # | Aktor | Nama Use Case | Prioritas | Deskripsi Singkat |
|---|---|---|---|---|
| **UC-1** | User | Register Account | Must Have | Mendaftarkan akun baru dengan username unik dan hashing password aman. |
| **UC-2** | User & Admin | Log In | Must Have | Autentikasi kredensial pengguna untuk memperoleh token JWT (masa berlaku 8 jam). |
| **UC-3** | User | Submit New IT Ticket | Must Have | Mengisi formulir keluhan (judul, kategori, urgensi, deskripsi terperinci). |
| **UC-4** | User | View My Tickets | Must Have | Melihat riwayat seluruh tiket yang diajukan oleh pengguna yang bersangkutan. |
| **UC-5** | User | View Ticket Detail | Should Have | Melihat informasi lengkap dan catatan progres dari tiket tertentu. |
| **UC-6** | Admin | View All Tickets | Must Have | Mengakses antrean tiket masuk dari seluruh karyawan di lingkungan kampus. |
| **UC-7** | Admin | Update Ticket Status | Must Have | Memperbarui status siklus tiket (*Open*, *In Progress*, *Resolved*). |
| **UC-8** | Admin | View System Metrics | Should Have | Memantau statistik ringkas jumlah tiket terbuka, sedang ditangani, dan selesai. |
| **UC-9** | Admin | Delete / Archive Ticket | Should Have | Menghapus laporan yang keliru, duplikat, atau telah selesai diarsipkan. |
| **UC-10** | User & Admin | Smart AI Ticket Triage | Must Have | Rekomendasi otomatis kategori, tingkat urgensi, batas SLA, dan saran solusi teknis awal berdasarkan deskripsi kendala (menggunakan Google Gemini API / 9Router / Fallback Engine). |
| **UC-11** | User | Submit Satisfaction Feedback | Must Have | Memberikan rating kepuasan 1–5 bintang (⭐), status kepuasan, dan ulasan teks pada tiket yang telah berstatus *Resolved*. |
| **UC-12** | User & Guest | Self-Service FAQ Knowledge Base | Must Have | Mengakses basis pengetahuan tanya-jawab interaktif dengan live-search untuk menyelesaikan masalah umum secara mandiri. |

---

## Section 3 — Entity-Relationship Diagram (ERD) & Database Schema

Database QuickDesk dirancang menggunakan sistem manajemen basis data relasional SQLite (`quickdesk.db`) dengan memanfaatkan pustaka performa tinggi `better-sqlite3`.

### 3a. Diagram ERD (Entity-Relationship)
![Entity-Relationship Diagram](assets/quickdesk_er_diagram.png)

### 3b. Spesifikasi Tabel Relasional

#### Tabel `users`
Menyimpan akun pengguna, kredensial terenkripsi, dan peran sistem.
* `id` : `INTEGER PRIMARY KEY AUTOINCREMENT` — Identifikasi unik akun.
* `username` : `TEXT UNIQUE NOT NULL` — Nama akun untuk login.
* `password_hash` : `TEXT NOT NULL` — Password yang diacak menggunakan algoritma *one-way* bcrypt (10 rounds).
* `full_name` : `TEXT NOT NULL` — Nama lengkap pengguna.
* `role` : `TEXT CHECK(role IN ('admin', 'employee')) NOT NULL DEFAULT 'employee'` — Pembagian hak akses RBAC.
* `created_at` : `DATETIME DEFAULT CURRENT_TIMESTAMP` — Waktu pendaftaran akun.

#### Tabel `tickets`
Menyimpan seluruh data pelaporan kendala IT dan riwayat penanganannya.
* `id` : `INTEGER PRIMARY KEY AUTOINCREMENT` — Nomor tiket unik.
* `requester_id` : `INTEGER NOT NULL` — Foreign Key merujuk ke `users(id)` dengan `ON DELETE CASCADE`.
* `title` : `TEXT NOT NULL` — Ringkasan singkat permasalahan teknis.
* `category` : `TEXT NOT NULL` — Kategori masalah (*Hardware*, *Software*, *Network*, *Database*, *Account*).
* `priority` : `TEXT NOT NULL` — Tingkat urgensi (*Low*, *Medium*, *High*, *Urgent*).
* `description` : `TEXT NOT NULL` — Penjelasan lengkap kronologi dan detail kendala.
* `status` : `TEXT NOT NULL DEFAULT 'Open'` — Status penanganan (*Open*, *In Progress*, *Resolved*).
* `assigned_name` : `TEXT` — Nama teknisi penanggung jawab (*Budi Santoso*, *Hendra Wijaya*, *Siti Rahma*, *Dewi Lestari*).
* `assigned_role` : `TEXT` — Bidang keahlian teknisi (*Hardware Specialist*, *Network Engineer*, *Software Support*, *Database Administrator*).
* `estimated_sla` : `TEXT` — Estimasi batas waktu penanganan berbasis urgensi (*2-4 Jam*, *8 Jam*, *24 Jam*, *2-3 Hari*).
* `rating` : `INTEGER` — Nilai kepuasan 1–5 bintang (⭐) untuk tiket yang telah diselesaikan.
* `satisfaction` : `TEXT` — Kategori kepuasan pelapor (*Sangat Puas*, *Puas*, *Cukup*, *Kurang Puas*).
* `feedback_text` : `TEXT` — Catatan ulasan / testimoni tertulis dari pengguna.
* `created_at` : `DATETIME DEFAULT CURRENT_TIMESTAMP` — Waktu pengajuan tiket secara riil.
* `updated_at` : `DATETIME DEFAULT CURRENT_TIMESTAMP` — Waktu pembaruan status terakhir.
* `resolved_at` : `DATETIME` — Waktu penyelesaian tiket oleh tim IT Support.

**Kardinalitas Relasi:** Relasi 1-ke-Banyak (1:N). Satu pengguna (`users`) dapat mengajukan banyak tiket (`tickets`), dan setiap tiket terikat secara tepat ke satu akun pembuat laporan.

---

## Section 4 — System Architecture

QuickDesk menerapkan arsitektur *Client-Server Full-Stack* modern 3-Tier yang memisahkan antarmuka pengguna dual-client (*Web SPA & Mobile Native Client*) dengan lapisan logika bisnis (*Shared Backend REST API*), mesin kecerdasan buatan (*Dual-Layer AI Triage Engine*), dan lapisan penyimpanan relasional (*SQLite Database*).

![System Architecture Diagram](assets/quickdesk_architecture.png)

1. **Web Frontend Client (React 19 + Vite 6) — Aldrich Taqi Marvel (Web Lead):**
   Aplikasi satu halaman (SPA) berbasis React 19 dengan routing deklaratif React Router DOM v7, sistem ikon Lucide React, dan antarmuka modern responsif. Token JWT disimpan secara aman di `localStorage` dan diinjeksi pada setiap *request* via header `Authorization: Bearer <token>`. Menyediakan antarmuka interaktif untuk pembuatan tiket dengan pratinjau saran AI, filter status tiket, modal rating CSAT (1–5 bintang), dan basis pengetahuan FAQ mandiri.

2. **Mobile Client Cross-Platform (Expo SDK 54 + React Native) — Ivan Pratama (Mobile Lead):**
   Aplikasi mobile native lintas platform (iOS & Android) yang telah diimplementasikan penuh pada UAS Capstone Week 13 menggunakan Expo Router v4 (file-based navigation), tipografi Google Fonts (*Plus Jakarta Sans*), dan sistem ikon Lucide React Native dengan paritas 100% terhadap versi web. Mendukung deteksi dinamis alamat IP server LAN (`Constants.expoConfig.hostUri`) serta persistensi token stateless menggunakan `AsyncStorage`.

3. **Shared Backend REST API Server (Node.js LTS + Express 5) — Johannes Christian Tahun (Backend & Full-Stack Lead):**
   Layanan RESTful API terpadu yang melayani kedua klien (Web dan Mobile) secara serempak pada port `3000`. Mengimplementasikan middleware CORS untuk komunikasi lintas platform, parser payload `express.json()`, autentikasi stateless berbasis JSON Web Token (JWT 8-jam), verifikasi hak akses berbasis peran (RBAC `requireAdmin`), pengacakan kata sandi satu arah dengan bcrypt (10 salt rounds), mesin penanganan CSAT feedback, serta kalkulator SLA & penugasan teknisi otomatis.

4. **Dual-Layer AI Ticket Triage Engine — Darren Christian Rapang (AI & Database Lead):**
   Mesin klasifikasi cerdas pada endpoint `POST /api/ai/triage` yang memproses teks tiket secara dual-layer:
   - *Layer 1 (Heuristic Keyword NLP):* Pengenalan pola berbasis regex berkecepatan tinggi tanpa dependensi jaringan eksternal untuk penentuan kategori (*Hardware*, *Software*, *Network*, *Database*, *Account*), prioritas (*Low*, *Medium*, *High*, *Urgent*), dan SLA secara instan.
   - *Layer 2 (Cloud LLM - Google Gemini API):* Analisis inferensi kontekstual mendalam untuk merangkum kendala teknis, merekomendasikan teknisi spesialis yang tepat, dan memberikan panduan penanganan awal.

5. **Relational Database (SQLite via `better-sqlite3`) — Darren Christian Rapang (Database & AI Lead):**
   Penyimpanan data lokal berkecepatan tinggi berbasis file (`quickdesk.db`), terbebas dari kebutuhan server database eksternal yang rumit sehingga sangat portabel dan konsisten. Menyimpan tabel relasional `users` dan `tickets` dengan relasi 1:N dan integritas referensial `ON DELETE CASCADE`, serta dilengkapi data awal (*seeding*) 10 skenario tiket komprehensif.

---

## Section 5 — REST API Specification

Seluruh endpoint privat wajib menyertakan header:  
`Authorization: Bearer <jwt_token>`

| HTTP Method | Path Endpoint | Akses | Deskripsi & Fungsi | Status Response |
|---|---|---|---|---|
| `POST` | `/api/auth/register` | Publik | Mendaftarkan akun karyawan/admin baru | `201 Created` / `400 Bad Request` |
| `POST` | `/api/auth/login` | Publik | Memverifikasi kredensial & menghasilkan JWT | `200 OK` / `401 Unauthorized` |
| `GET` | `/api/tickets` | Privat (Semua) | Mengambil daftar tiket (Semua jika admin, milik sendiri jika user) | `200 OK` / `401 Unauthorized` |
| `GET` | `/api/tickets/:id` | Privat (Semua) | Mengambil detail lengkap 1 tiket | `200 OK` / `403 Forbidden` / `404` |
| `POST` | `/api/tickets` | Privat (Semua) | Membuat laporan tiket IT baru | `201 Created` / `400 Bad Request` |
| `PATCH` | `/api/tickets/:id` | Privat (Admin status) | Memperbarui status / detail tiket | `200 OK` / `403 Forbidden` |
| `PATCH` | `/api/tickets/:id/feedback` | Privat (User) | Menyimpan rating bintang 1–5 dan ulasan kepuasan untuk tiket resolved | `200 OK` / `400 Bad Request` |
| `POST` | `/api/ai/triage` | Privat (Semua) | Triage pintar (Kategori, Urgensi, SLA, Rekomendasi) via Gemini API & 9Router | `200 OK` / `400 Bad Request` |
| `DELETE` | `/api/tickets/:id` | Privat (Khusus Admin)| Menghapus tiket secara permanen | `200 OK` / `403 Forbidden` / `404` |
| `GET` | `/api/health` | Publik | Pengecekan status ketersediaan server | `200 OK` |

---

## Section 6 — Authentication & Security Architecture

1. **Password Hashing (Bcrypt):**
   Kata sandi pengguna tidak pernah disimpan dalam format teks biasa (*plaintext*). Sistem menggunakan pustaka `bcryptjs` dengan faktor garam (*salt rounds*) 10 untuk menghasilkan hash satu arah sepanjang 60 karakter.
2. **Stateless JWT Tokens:**
   Setelah pengguna berhasil melakukan autentikasi pada endpoint `/api/auth/login`, server menerbitkan tanda pengenal digital terenkripsi (*JSON Web Token*) yang memuat klaim identitas (`id`, `username`, `role`, `full_name`) dengan masa kedaluwarsa 8 jam.
3. **Role-Based Access Control (RBAC):**
   Middleware `requireAuth` memverifikasi keaslian token pada setiap pemanggilan endpoint sensitif. Akses ke tindakan khusus teknisi (seperti mengubah status penyelesaian tiket pada `PATCH /api/tickets/:id` atau menghapus tiket pada `DELETE /api/tickets/:id`) dibatasi secara ketat hanya untuk pengguna dengan atribut `role === 'admin'`.

---

## Section 7 — Verification & Automated Test Results

Untuk memastikan keandalan backend, tim telah menyusun dan menjalankan skrip pengujian integrasi otomatis (`run_tests.bat` / `run_tests.ps1`) yang menguji seluruh siklus sistem secara menyeluruh dari port 3000:

* **Test Case 1 (Ketersediaan Server):** `GET /api/health` → Server online & responsif (HTTP 200).
* **Test Case 2 (Registrasi Pengguna Baru):** `POST /api/auth/register` → Berhasil membuat akun baru (HTTP 201).
* **Test Case 3 (Autentikasi & Login JWT):** `POST /api/auth/login` → Menerima token JWT valid (HTTP 200).
* **Test Case 4 (Pencegahan Akses Tanpa Token):** `POST /api/tickets` tanpa header → Ditolak (HTTP 401).
* **Test Case 5 (Pembuatan Tiket & Auto-Assign Spesialis):** `POST /api/tickets` dengan Bearer token → Tiket tercatat di SQLite dan ter-assign ke teknisi spesialis yang tepat (HTTP 201).
* **Test Case 6 (Pengambilan Antrean Tiket):** `GET /api/tickets` → Daftar tiket berhasil ditarik sesuai hak akses (HTTP 200).
* **Test Case 7 (Pembaruan Status oleh Admin):** `PATCH /api/tickets/:id` → Transisi status *In Progress* ke *Resolved* berhasil (HTTP 200).
* **Test Case 8 (Ulasan Kepuasan & Rating Bintang):** `PATCH /api/tickets/:id/feedback` → Rating 5 bintang dan testimoni tersimpan di database (HTTP 200).
* **Test Case 9 (Smart AI Ticket Triage):** `POST /api/ai/triage` → Klasifikasi kategori, urgensi, dan rekomendasi solusi berhasil dieksekusi (HTTP 200).
* **Test Case 10 (Penghapusan Tiket oleh Admin):** `DELETE /api/tickets/:id` → Tiket berhasil dihapus secara bersih (HTTP 200).

**Hasil Uji:** 10/10 Test Suite Lolos 100% tanpa kendala (*Zero Failures*).

---

## Section 8 — Milestone Roadmap & Team Division

| Periode | Milestone Capstone | Status | Penanggung Jawab Utama |
|---|---|---|---|
| **Week 7 - 8** | Scaffolding Frontend React Vite, Mock Data, Desain UI Halaman | **Selesai** | Johannes Christian Tahun (Frontend) |
| **Week 9 - 10** | Perancangan Database Relasional SQLite, Backend Express, REST API & Auth JWT | **Selesai** | Aldrich Taqi Marvel (Backend) & Ivan Pratama (Database) |
| **Week 10** | Penyusunan Living Design Document (ERD, Arsitektur, Verifikasi API) | **Selesai** | Darren Christian Rapang (System Analyst) |
| **Week 11** | Integrasi Penuh Frontend-Backend, Role-Based IT Assignment, SLA Matrix, Rating CSAT, AI Triage & FAQ | **Selesai** | Tim Kelompok 12 (Johannes, Aldrich, Ivan, Darren) |
| **Week 12** | Inisialisasi Klien Mobile React Native (Expo) & Sinkronisasi Token Auth | **Selesai** | Johannes Christian Tahun (Mobile UI) |
| **Week 13** | Capstone Architecture, Walking Skeleton Deployment (Render, Turso, Vercel) & Context Files (AGENTS.md, PROGRESS.md) | **Selesai** | Seluruh Anggota Kelompok 12 |
| **Week 14 - 16** | End-to-End Cross-Platform Testing, Final Capstone Showcase & Live Demo | *Sedang Berjalan* | Seluruh Anggota Kelompok 12 |
