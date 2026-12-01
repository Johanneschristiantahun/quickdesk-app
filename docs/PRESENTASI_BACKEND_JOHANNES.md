# Panduan Utuh Backend QuickDesk untuk Presentasi dan Bedah Kode

**Penyusun:** Johannes Christian Tahun (NIM: 01881250050)
**Peran di Kelompok 12:** Backend & Full-Stack Lead
**Proyek:** QuickDesk (Internal IT Helpdesk & Support Portal)
**Mata Kuliah:** Web and Mobile Application Development (Semester 4, 2026, UPH)
**GitHub Repository:** `https://github.com/Johanneschristiantahun/quickdesk-app`
**Deployed Web App (Vercel):** `https://quickdesk-app.vercel.app/`
**Deployed Backend API:** `https://scale-bony-penguin.abasthan.app` (`/api/health`)
**YouTube Video (Unlisted):** `https://www.youtube.com/playlist?list=PLRIl9XuAQM6c`

Dokumen ini disusun sebagai satu alur penjelasan utuh dari gambaran besar hingga detail baris kode aktual di repositori. Tujuannya agar bagian backend mudah dipahami sebagai satu sistem yang menyatu saat presentasi maupun ketika menjawab pertanyaan bedah kode dari dosen.

---

## 1. Posisi Kamu di Tim dan Gambaran Besar (The Big Picture)

### 1.1 Tanggung Jawab Utama di Kelompok 12
Dalam pembagian tugas resmi kelompok (`README.md` dan `docs/PANDUAN_KELOMPOK_12.txt`), peran tim dibagi menjadi empat fokus:
1. **Johannes Christian Tahun (01881250050):** Backend & Full-Stack Lead (server REST API, autentikasi JWT, otorisasi peran, integrasi Web dan Mobile, serta automated testing).
2. **Aldrich Taqi Marvel (01881250022):** Frontend Web Lead (antarmuka web React 19 + Vite, tema Light/Dark, komponen UI).
3. **Ivan Pratama (01881250004):** Mobile Client Lead (aplikasi Expo React Native, layar mobile, pengujian di HP fisik via Expo Go).
4. **Darren Christian Rapang (01881250021):** Database & AI Lead (desain skema relasi tabel, matriks SLA, serta prompt dan logika AI Triage).

Sebagai **Backend & Full-Stack Lead**, tugas inti kamu adalah menjadi **jembatan utama dan pengendali aturan sistem**. Kamu memastikan aplikasi Web yang dibuat Aldrich, aplikasi Mobile yang dibuat Ivan, serta Database dan AI yang dirancang Darren dapat berbicara lewat satu jalur API yang aman, konsisten, dan tersinkronisasi secara langsung.

### 1.2 Masalah Nyata yang Diselesaikan oleh Backend
Di lingkungan kampus, pelaporan masalah teknis (misalnya proyektor kelas mati, Wi-Fi gedung putus-putus, atau PC lab bermasalah) sering disampaikan lewat chat pribadi atau lisan. Akibatnya:
* Laporan tercecer dan tidak terlacak status pengerjaannya.
* Pelapor tidak tahu siapa teknisi yang menangani dan berapa lama estimasi penyelesaiannya (SLA).
* Data tidak sinkron jika pelapor melapor lewat laptop lalu ingin mengecek perkembangan lewat HP.

Untuk menyelesaikan masalah tersebut, QuickDesk tidak membiarkan aplikasi Web maupun Mobile menyimpan data sendiri secara terpisah, dan tidak membiarkan klien menyentuh database secara langsung. Semua permintaan melewati **satu pusat kendali di Backend Server** (`backend/server.js`).

### 1.3 Arsitektur Sistem Secara Keseluruhan

```mermaid
flowchart LR
    Web["Web Client\n(React 19 + Vite)\nhttp://localhost:3000 atau :5173"] -->|HTTP JSON + Bearer JWT| API["Backend Server\nExpress 4.21 (Node.js)\nPort 3000"]
    Mobile["Mobile Client\n(React Native + Expo Go)\nLAN IP laptop:3000"] -->|HTTP JSON + Bearer JWT| API
    API -->|better-sqlite3\nParameterized SQL| DB[("SQLite Database\nbackend/quickdesk.db")]
    API -->|Lapis 1: Cloud LLM| Gemini["Google Gemini API\n(gemini-1.5-flash)"]
    API -->|Lapis 2: Local Gateway\nTimeout 2.5 detik| Router["9Router Proxy\n(127.0.0.1:20128)"]
    API -->|Lapis 3: Offline Engine| LocalAI["Rule-Based Heuristics\n(localRuleBasedTriage)"]
```

Mengapa arsitektur dibuat terpusat di backend seperti diagram di atas? Ada tiga alasan teknis yang paling penting untuk diingat:
1. **Satu Sumber Kebenaran (Single Source of Truth):** Ketika user `ivan` membuat tiket dari browser laptop, data langsung masuk ke `backend/quickdesk.db`. Detik berikutnya saat `ivan` membuka aplikasi Expo Go di HP dengan akun yang sama, HP memanggil `GET /api/tickets` ke server yang sama dan langsung menampilkan tiket tersebut beserta status dan teknisi penanggung jawabnya.
2. **Keamanan Hak Akses Ditegakkan di Server:** Penyaringan data milik user (`WHERE t.requester_id = ?`) dan pembatasan aksi khusus admin (`PATCH` status dan `DELETE` tiket) diputuskan di server berdasarkan token JWT yang sudah diverifikasi, bukan di kode antarmuka Web atau Mobile yang bisa dimodifikasi dari luar.
3. **Perlindungan Kunci Rahasia (API Key & Secret):** Kunci `JWT_SECRET` dan `GEMINI_API_KEY` hanya berada di server (`.env`). Jika API Key Gemini diletakkan di aplikasi HP atau browser, orang lain dapat membongkar kode frontend/APK dan mencuri kuota API tersebut.

---

## 2. Tools dan Teknologi yang Dipakai

Semua dependensi backend tercatat di `backend/package.json`. Lingkungan runtime yang digunakan saat pengembangan dan pengujian di laptop adalah **Node.js v24.19.0** dengan **npm v11.17.0**.

| Tool / Library | Versi di Project | Fungsi di Backend QuickDesk | Alasan Pemilihan |
| :--- | :--- | :--- | :--- |
| **Node.js** | `v24.19.0` | Runtime JavaScript di sisi server. | Memungkinkan penggunaan satu bahasa pemrograman (JavaScript) dari backend, web, hingga mobile, serta sudah memiliki API `fetch()` bawaan untuk memanggil Gemini AI tanpa library tambahan. |
| **Express (`express`)** | `^4.21.0` | Framework REST API dan penyaji file statis web. | Ringan, fleksibel untuk mengatur urutan middleware (`cors`, `json`, `static`), definisi endpoint `/api/*`, dan SPA fallback ke `public/index.html`. |
| **SQLite + `better-sqlite3`** | `^11.3.0` | Mesin database relasional berbasis file tunggal (`backend/quickdesk.db`). | Tidak membutuhkan instalasi daemon database terpisah di laptop tiap anggota tim. Driver `better-sqlite3` berjalan sinkron (cepat untuk SQLite) dan mendukung *prepared statements* (`?`) untuk mencegah SQL Injection. |
| **`bcryptjs`** | `^2.4.3` | Hashing kata sandi pengguna saat register, login, dan seeding. | Implementasi pure-JavaScript yang stabil di Windows maupun macOS tanpa kompilasi C++ tambahan. Password diacak satu arah dengan `10 salt rounds`. |
| **`jsonwebtoken`** | `^9.0.2` | Pembuatan (`jwt.sign`) dan verifikasi (`jwt.verify`) token sesi autentikasi. | Autentikasi bersifat *stateless*: server tidak perlu menyimpan daftar sesi di memori/RAM karena seluruh klaim identitas (`id`, `username`, `role`, `full_name`) tertanam aman dan ditandatangani secara kriptografis di dalam token. |
| **`cors`** | `^2.8.5` | Middleware Cross-Origin Resource Sharing. | Mengizinkan permintaan API dari origin yang berbeda port atau IP selama pengembangan, seperti Vite (`localhost:5173`), Expo Web (`localhost:8081`), dan HP fisik via Wi-Fi LAN (`192.168.0.x`). |
| **`fetch` + `AbortController`** | Bawaan Node.js | Klien HTTP keluar untuk integrasi AI Triage. | Memanggil endpoint Google Gemini Cloud API dan mengontrol batas waktu (*timeout*) 2,5 detik pada proxy cadangan 9Router agar antarmuka pengguna tidak menggantung saat proxy mati. |
| **`http` & `stream`** | Bawaan Node.js | Simulasi request/response di dalam memori pada `backend/test.js`. | Memungkinkan seluruh 10 skenario API diuji langsung terhadap objek `app` Express tanpa harus membuka port jaringan sungguhan. |

---

## 3. Environment dan Konfigurasi Sistem

Bagian environment sering ditanyakan saat demo karena menentukan apakah aplikasi aman dari kebocoran rahasia dan bisa berjalan lintas perangkat (laptop Windows, MacBook, serta HP Android/iOS).

### 3.1 Cara `server.js` Membaca File `.env`
Di baris 14 sampai 33 `backend/server.js`, terdapat fungsi `loadEnvConfig()` yang dibuat mandiri menggunakan modul bawaan `fs` dan `path` tanpa harus menginstal package `dotenv`:
1. Fungsi memeriksa keberadaan file `backend/.env`.
2. Jika ada, isi file dibaca per baris, mengabaikan baris kosong atau komentar (`#`).
3. Setiap pasangan `KEY=VALUE` dibersihkan dari tanda kutip lalu dimasukkan ke `process.env[key]` hanya jika variabel tersebut belum diset oleh sistem operasi / platform hosting.
4. Pendekatan ini membuat server aman dipakai baik di laptop lokal (memakai file `.env`) maupun saat di-deploy ke server cloud (di mana environment variables disuntikkan langsung oleh platform seperti Render).

### 3.2 Variabel Lingkungan di Backend (`backend/.env` dan `.env.example`)
Isi konfigurasi yang dikelola oleh backend terdiri dari:

| Nama Variabel | Nilai Default / Lokal | Fungsi |
| :--- | :--- | :--- |
| `PORT` | `3000` | Port jaringan tempat Express mendengarkan request API dan melayani Web UI. |
| `JWT_SECRET` | Ditetapkan di `.env` (fallback kode: `quickdesk-secret-key-2026`) | Kunci rahasia untuk menandatangani dan memvalidasi keaslian token JWT. Jika token diubah oleh pihak luar tanpa kunci ini, `jwt.verify()` akan menolak dengan status `403`. |
| `GEMINI_API_KEY` | Diisi dari Google AI Studio (saat kosong, sistem otomatis memakai fallback lokal) | Kunci API resmi untuk memanggil model Google Gemini di `POST /api/ai/triage`. |
| `GEMINI_MODEL` | `gemini-1.5-flash` | Nama model LLM yang ditembak ke endpoint `generativelanguage.googleapis.com`. |
| `NINEROUTER_BASE_URL` | `http://127.0.0.1:20128/v1` | Alamat gateway proxy AI lokal opsional berformat OpenAI-compatible. |
| `NINEROUTER_API_KEY` | Token gateway lokal | Kunci otorisasi untuk proxy 9Router. |
| `NINEROUTER_MODEL` | `gemini/gemini-1.5-flash` | Identifier model yang diminta ke 9Router. |
| `TURSO_DATABASE_URL` & `TURSO_AUTH_TOKEN` | Dikomentari di `.env.example` | Disiapkan di templat `.env.example` sebagai catatan target cloud database Turso jika suatu saat backend dideploy ke hosting non-disk permanen. Pada eksekusi berjalan saat ini, `server.js` menggunakan SQLite lokal (`quickdesk.db`). |

Untuk menjaga keamanan repositori Git, file sensitif seperti `.env.local` dan `.env.production` didaftarkan pada `.gitignore`, sedangkan `.env.example` disediakan sebagai templat kosong bagi anggota tim lain.

### 3.3 Pengaturan Koneksi Klien Web dan Mobile ke Backend
Agar backend dapat melayani kedua platform sekaligus baik di lingkungan lokal maupun production online:
1. **Production Online (Vercel + HTTPS API):**
   Aplikasi web aktif secara publik di `https://quickdesk-app.vercel.app/`, dan terhubung ke backend REST API publik di `https://scale-bony-penguin.abasthan.app` (dapat dicek kesehatannya di `https://scale-bony-penguin.abasthan.app/api/health`).
2. **Web Client (Production Build Lokal di Port 3000):**
   Hasil kompilasi frontend React (`npm run build` di folder `frontend/`) disalin ke folder `backend/public/`. Ketika server backend dijalankan pada `http://localhost:3000`, Express menyajikan langsung halaman web sekaligus menangani endpoint `/api/*` di origin yang sama.
3. **Web Client (Mode Dev di Port 5173):**
   Saat pengembangan, `frontend/src/services/api.js` membaca `import.meta.env.VITE_API_URL || 'http://localhost:3000'`. Adanya middleware `app.use(cors())` memungkinkan port `5173` berkomunikasi lancar dengan port `3000`.
4. **Mobile Client di HP Fisik (Expo Go):**
   HP fisik tidak bisa memanggil `http://localhost:3000` karena `localhost` di HP merujuk ke perangkat HP itu sendiri, bukan ke laptop server. Masalah ini diselesaikan melalui dua lapis konfigurasi:
   * File `mobile/.env` menyimpan `EXPO_PUBLIC_API_URL=http://192.168.0.109:3000` (IP Wi-Fi LAN laptop host).
   * File `mobile/config.js` memiliki fungsi `resolveApiUrl()`. Saat berjalan di perangkat native melalui Expo Go, kode membaca `Constants.expoConfig?.hostUri` (atau `debuggerHost` dari manifest Metro bundler), mengekstrak IP laptop secara otomatis (`hostUri.split(":")[0]`), lalu membentuk URL `http://<laptopIp>:3000`. Jika tidak ditemukan dan URL masih `localhost`, sistem otomatis jatuh ke `LAN_FALLBACK_URL` (`http://192.168.0.109:3000`).

### 3.4 Struktur Folder dan Skrip Eksekusi Monorepo
Dari `package.json` di root proyek (`00_PROYEK_CAPSTONE_QUICKDESK/`), seluruh alur kerja dapat dijalankan dengan perintah standar:
* `npm run setup`: menginstal `node_modules` untuk `backend`, `frontend`, dan `mobile` secara berurutan.
* `npm run backend`: menjalankan `node backend/server.js` di port `3000`.
* `npm run web`: menjalankan server development Vite di port `5173`.
* `npm run build`: mengompilasi aplikasi web React ke folder build produksi.
* `npm run mobile`: menyalakan Metro bundler Expo di port `8081` untuk di-scan lewat Expo Go.
* `npm test`: menjalankan `node backend/test.js` (10 skenario uji otomatis).

Di folder `scripts/`, tersedia juga pintasan siap klik untuk anggota tim: `JALANKAN_QUICKDESK.bat` (menyalakan backend dan membuka browser ke `http://localhost:3000` di Windows), `JALANKAN_QUICKDESK_MOBILE.bat` (menyalakan Expo), `JALANKAN_MAC.sh` (khusus MacBook Ivan), dan `TES_API_BACKEND.bat` (menjalankan `node test.js`).

---

## 4. Alur Lengkap Kerja Backend (Dari Request Masuk hingga Respon Keluar)

Bagian ini menjelaskan seluruh `backend/server.js` (698 baris) sebagai satu cerita utuh dari saat server dinyalakan sampai seluruh fitur berjalan.

### 4.1 Tahap 1: Startup Server & Urutan Middleware
Ketika perintah `node backend/server.js` dijalankan, program mengeksekusi langkah-langkah berikut secara berurutan:
1. Memanggil `loadEnvConfig()` untuk mengisi variabel `PORT`, `JWT_SECRET`, dan konfigurasi AI.
2. Mengaktifkan tiga middleware global Express:
   ```javascript
   app.use(cors());
   app.use(express.json());
   app.use(express.static(path.join(__dirname, 'public')));
   ```
3. Memasang middleware **SPA Fallback** untuk mendukung navigasi React Router:
   ```javascript
   app.use((req, res, next) => {
     if (req.method === 'GET' && !req.path.startsWith('/api')) {
       return res.sendFile(path.join(__dirname, 'public', 'index.html'));
     }
     next();
   });
   ```
   **Poin penting untuk diingat:** Alasan syarat `!req.path.startsWith('/api')` sangat krusial adalah agar permintaan `GET /api/tickets` atau `GET /api/health` tetap diteruskan (`next()`) ke route API di bawahnya, tidak dibajak dan dibalas dengan file HTML.

### 4.2 Tahap 2: Inisialisasi Database, Migrasi Aman, dan Seeding Data
Setelah middleware siap, backend membuka file `backend/quickdesk.db` melalui `better-sqlite3` dan langsung mengaktifkan integritas relasional:
```javascript
const db = new Database(dbPath);
db.pragma('foreign_keys = ON');
```
Secara default, SQLite menonaktifkan penegakan Foreign Key kecuali diaktifkan secara eksplisit per koneksi dengan `PRAGMA foreign_keys = ON`. Dengan baris ini, sebuah tiket tidak mungkin dibuat untuk `requester_id` yang tidak ada di tabel `users`, dan jika seorang user dihapus, seluruh tiket miliknya ikut dibersihkan (`ON DELETE CASCADE`).

Skema database terdiri dari **2 tabel utama**:

1. **Tabel `users`:**
   * `id` (`INTEGER PRIMARY KEY AUTOINCREMENT`)
   * `username` (`TEXT UNIQUE NOT NULL`): mencegah akun ganda dengan username sama.
   * `password_hash` (`TEXT NOT NULL`): menyimpan hasil hash bcrypt, bukan teks asli.
   * `full_name` (`TEXT NOT NULL`)
   * `role` (`TEXT CHECK(role IN ('admin', 'employee', 'user')) NOT NULL DEFAULT 'employee'`): memvalidasi di level database bahwa role hanya boleh salah satu dari tiga nilai ini.
   * `created_at` (`DATETIME DEFAULT CURRENT_TIMESTAMP`)

2. **Tabel `tickets`:**
   * `id` (`INTEGER PRIMARY KEY AUTOINCREMENT`)
   * `requester_id` (`INTEGER NOT NULL`, Foreign Key ke `users(id) ON DELETE CASCADE`)
   * `title`, `category`, `priority`, `description` (`TEXT NOT NULL`)
   * `status` (`TEXT NOT NULL DEFAULT 'Open'`)
   * `assigned_to` (`INTEGER`, Foreign Key ke `users(id) ON DELETE SET NULL`), `assigned_name` (`TEXT`), `assigned_role` (`TEXT`)
   * `estimated_sla` (`TEXT`)
   * `rating` (`INTEGER`), `satisfaction` (`TEXT`), `feedback_text` (`TEXT`)
   * `resolved_at` (`DATETIME`), `created_at` (`DATETIME DEFAULT CURRENT_TIMESTAMP`), `updated_at` (`DATETIME DEFAULT CURRENT_TIMESTAMP`)

**Bagaimana jika ada penambahan kolom di versi kode terbaru?**
Di baris 103 sampai 116, `server.js` menjalankan perulangan migrasi aman (`ALTER TABLE tickets ADD COLUMN ...`) yang dibungkus dalam blok `try/catch` untuk kolom `assigned_name`, `assigned_role`, `estimated_sla`, `rating`, `satisfaction`, `feedback_text`, dan `resolved_at`. Jika file `quickdesk.db` berasal dari versi lama, kolom baru otomatis ditambahkan tanpa menghapus tiket yang sudah ada; jika kolom sudah ada, error dari SQLite ditangkap diam-diam sehingga server tetap jalan normal.

**Perbedaan Seeding Otomatis di `server.js` vs `seed.js`:**
* `initializeSeedData()` di dalam `server.js` berjalan otomatis setiap server dinyalakan memakai `INSERT OR IGNORE`. Ia memastikan 6 akun tersedia (`johannes`, `aldrich`, `ivan`, `darren`, `user` dengan password `user123` sebagai `employee`, serta `admin` dengan password `admin123` sebagai `admin`). Jika tabel `tickets` masih kosong (`count === 0`), ia menyisipkan 3 contoh tiket awal. Jika sudah ada tiket riil, fungsi tidak menimpa apa pun.
* `backend/seed.js` (`npm run seed`) adalah skrip inisialisasi manual terpisah yang mengisi 5 akun (`admin`, `johannes`, `aldrich`, `ivan`, `darren`) memakai password default `password123` bila belum ada di database.

### 4.3 Tahap 3: Alur Autentikasi, Enkripsi Password, dan Otorisasi (RBAC)
Keamanan akses dibagi menjadi tiga tahapan yang berurutan:

1. **Registrasi (`POST /api/auth/register`):**
   * Validasi awal memastikan `username`, `password`, dan `full_name` tidak kosong (jika kurang, balas `400 Bad Request`).
   * Role dipaksa aman: `const assignedRole = role === 'admin' ? 'admin' : 'employee';` (mencegah pengisian role sembarangan).
   * Password diacak memakai `bcrypt.hashSync(password, 10)`. Angka `10` adalah *cost factor / salt rounds* ($2^{10}$ iterasi hashing) yang menyeimbangkan keamanan anti-brute-force dengan kecepatan respon login.
   * Jika `username` sudah terdaftar, error SQLite `UNIQUE constraint failed` ditangkap dan diubah menjadi respon rapi HTTP `400`. Jika berhasil, server membalas HTTP `201 Created` dengan profil user **tanpa menyertakan `password_hash`**.

2. **Login (`POST /api/auth/login`):**
   * Query mencari satu baris pengguna: `db.prepare('SELECT * FROM users WHERE username = ?').get(username)`.
   * Tanda tanya `?` menjamin input `username` diperlakukan murni sebagai nilai parameter SQL, bukan potongan perintah SQL (*anti SQL Injection*).
   * Password yang diketik pengguna dicocokkan dengan hash di database memakai `bcrypt.compareSync(password, user.password_hash)`. Jika user tidak ditemukan atau password salah, keduanya membalas HTTP `401 Unauthorized`.
   * Jika cocok, server menerbitkan token JWT:
     ```javascript
     const token = jwt.sign(
       { id: user.id, username: user.username, role: user.role, full_name: user.full_name },
       JWT_SECRET,
       { expiresIn: '8h' }
     );
     ```
     Token ini berlaku selama **8 jam**, lalu dikirim ke Web (disimpan di `localStorage` dengan key `quickdesk_jwt_token`) dan ke Mobile (disimpan di `Expo SecureStore` terenkripsi Keystore/Keychain pada `mobile/lib/session.js`, atau `localStorage` bila mode web).

3. **Penjaga Rute (`requireAuth`) dan Pembatasan Peran:**
   Setiap endpoint tiket dilindungi oleh fungsi middleware `requireAuth(req, res, next)`:
   * Mengecek header `Authorization` pada request masuk. Jika tidak ada, langsung tolak dengan `401`.
   * Memecah string `Bearer <token>`. Jika bagian token kosong, tolak dengan `401`.
   * Memverifikasi tanda tangan dan masa berlaku token lewat `jwt.verify(token, JWT_SECRET)`. Jika token palsu atau kadaluarsa, tolak dengan `403`.
   * Jika sah, hasil decode payload (`id`, `username`, `role`, `full_name`) ditempel ke `req.user`, lalu `next()` dipanggil untuk melanjutkan ke fungsi endpoint.

   Setelah identitas di `req.user` terjamin asli, server menerapkan **Role-Based Access Control (RBAC)** di dua level:
   * **Level Data (Isolasi Pelapor):** Pada `GET /api/tickets`, query melakukan `JOIN users u ON t.requester_id = u.id` untuk membawa nama lengkap pelapor. Namun jika `req.user.role !== 'admin'`, server memaksa filter `WHERE t.requester_id = ?` menggunakan `req.user.id` dari token JWT. Pada `GET /api/tickets/:id`, jika bukan admin dan `ticket.requester_id !== req.user.id`, server membalas `403 Forbidden`. Artinya, pelapor biasa mustahil mengintip tiket milik pelapor lain meskipun memanipulasi URL atau ID.
   * **Level Aksi Admin:** Pada `PATCH /api/tickets/:id` (jika body mengandung perubahan `status`) dan `DELETE /api/tickets/:id`, server memeriksa `if (req.user.role !== 'admin')` dan membalas `403 Forbidden`.

### 4.4 Tahap 4: Peta Lengkap Seluruh Endpoint API & Siklus Hidup Tiket
Secara keseluruhan, `backend/server.js` mengekspos **10 endpoint REST API**:

| Method & Path | Autentikasi | Peran yang Diizinkan | Fungsi Utama & Logika Bisnis |
| :--- | :--- | :--- | :--- |
| `POST /api/auth/register` | Publik | Semua | Validasi field wajib, hash password bcrypt 10 rounds, simpan ke `users`, tangani duplikat username (`201` / `400`). |
| `POST /api/auth/login` | Publik | Semua | Verifikasi user dan `bcrypt.compareSync`, terbitkan JWT 8 jam (`200` / `401`). |
| `GET /api/tickets` | `requireAuth` | `admin` (semua), `employee` (milik sendiri) | Ambil daftar tiket terurut `ORDER BY t.created_at DESC` dengan `JOIN users`. |
| `GET /api/tickets/:id` | `requireAuth` | `admin` atau pemilik tiket | Ambil detail 1 tiket; blokir dengan `403` jika bukan pemilik atau admin, `404` jika ID tidak ada. |
| `POST /api/tickets` | `requireAuth` | Semua user login | Validasi field, auto-assign teknisi spesialis, hitung estimasi SLA otomatis, simpan status awal `'Open'` (`201`). |
| `PATCH /api/tickets/:id` | `requireAuth` | Update status khusus `admin` | Perbarui status/data tiket, catat timestamp `resolved_at` otomatis saat status menjadi `'Resolved'`, perbarui `updated_at`. |
| `PATCH /api/tickets/:id/feedback` | `requireAuth` | User login | Validasi `rating` angka `1` sampai `5`, simpan `rating`, `satisfaction`, dan `feedback_text` (`200` / `400`). |
| `DELETE /api/tickets/:id` | `requireAuth` | Khusus `admin` | Hapus tiket permanen dari SQLite; user non-admin ditolak `403` (`200` / `403` / `404`). |
| `POST /api/ai/triage` | Publik / API Client | Semua | Klasifikasi judul dan deskripsi masalah lewat pipeline 3 lapis AI Triage (`200` / `400`). |
| `GET /api/health` | Publik | Semua | Mengembalikan status `online`, info database `quickdesk.db`, status `ai_configured`, model Gemini, dan timestamp. |

**Logika Otomatis saat Membuat Tiket (`POST /api/tickets`):**
Saat user mengirim tiket baru, backend tidak hanya menyimpan data mentah, melainkan langsung mengeksekusi dua aturan bisnis:
1. **Specialist Auto-Assignment (4 Teknisi Spesialis):**
   * Default awal: `Hendra Wijaya` (`Hardware Specialist`).
   * Jika kategori mengandung kata `'net'` atau `'wifi'`: otomatis ditugaskan ke `Rian Pratama` (`Network Engineer`).
   * Jika kategori mengandung kata `'data'` atau `'sql'`: otomatis ditugaskan ke `Agus Setiawan` (`Database Administrator`).
   * Jika kategori mengandung kata `'soft'`, `'pass'`, atau `'akun'`: otomatis ditugaskan ke `Siti Rahma` (`Software & Account Support`).
2. **Perhitungan Target SLA:**
   Jika klien tidak mengirim nilai `estimated_sla` khusus, server menentukan otomatis dari `priority`:
   * `URGENT` -> `'2 - 4 Jam'`
   * `HIGH` -> `'8 Jam Kerja (1 Hari)'`
   * Selain itu (`MEDIUM` / `LOW`) -> `'24 Jam'`

### 4.5 Tahap 5: Pipeline AI Ticket Triage 3 Lapis (`POST /api/ai/triage`)
Banyak mahasiswa masih bingung bagaimana menjelaskan fitur AI saat API Key kosong atau koneksi terputus. Di QuickDesk, fungsi `POST /api/ai/triage` dirancang dengan arsitektur **3-Layer Cascading Fallback** (anti-gagal):

1. **Lapis 1: `callGoogleGeminiAPI(title, description)`**
   Berjalan jika `GEMINI_API_KEY` tersedia di `.env`. Backend mengirim `POST` ke endpoint Google Generative Language (`gemini-1.5-flash`) dengan `systemInstruction` yang memaksa model mengembalikan JSON murni (`responseMimeType: 'application/json'`, `temperature: 0.1`) berisi tepat 3 field: `category`, `priority`, dan `suggested_resolution` (2 langkah troubleshooting awal). Perangkat keras kelas seperti meja, kursi, kabel, stopkontak, AC, lampu, proyektor, dan monitor juga diarahkan secara eksplisit ke kategori `Hardware`.

2. **Lapis 2: `callNineRouterAPI(title, description)`**
   Jika `GEMINI_API_KEY` kosong atau panggilan Cloud Gemini gagal/error, server otomatis mencoba Lapis 2 yakni gateway proxy lokal 9Router (`http://127.0.0.1:20128/v1/chat/completions`). Pemanggilan ini memakai `AbortController` dengan batas tunggu maksimal `2500 ms` (2,5 detik). Jika gateway lokal tidak dinyalakan, request dibatalkan cepat tanpa membuat user menunggu lama.

3. **Lapis 3: `localRuleBasedTriage(title, description)`**
   Jika Lapis 1 dan Lapis 2 tidak mengembalikan hasil (misalnya kondisi offline atau kuota habis), backend menjalankan mesin heuristik lokal berbasis analisis kata kunci dari gabungan huruf kecil `title + ' ' + description`:
   * Kata kunci `wifi`, `internet`, `jaringan`, `network`, `switch`, `lan`, `rto` -> `Network`, prioritas `HIGH`.
   * Kata kunci `database`, `query`, `sql`, `timeout`, `pool` -> `Database`, prioritas `URGENT`.
   * Kata kunci `password`, `login`, `akun`, `sso`, `lupa` -> `Access & Account`, prioritas `LOW`.
   * Kata kunci `bug`, `crash`, `software`, `aplikasi`, `sistem`, `error code` -> `Software`, prioritas `MEDIUM`.
   * Selain kata kunci di atas -> `Hardware`, dengan prioritas `HIGH` bila mengandung kata `mati total`, `terbakar`, `patah`, atau `rusak parah` (jika tidak, `MEDIUM`).

Hasil dari lapisan mana pun dinormalisasi menjadi format JSON yang seragam (`category`, `priority`, `suggested_resolution`, `badge: 'AI-suggested'`, `ai_engine`, `analyzed_at`) sehingga frontend Web dan Mobile selalu menerima struktur data yang konsisten dan tidak pernah crash.

---

## 5. Pengujian Otomatis Backend (`backend/test.js`)

Untuk membuktikan seluruh endpoint bekerja sesuai kontrak API tanpa perlu mengklik antarmuka secara manual setiap kali ada perubahan kode, backend memiliki suite pengujian di `backend/test.js` (`npm test`).

### 5.1 Cara Kerja Simulasi Tanpa Membuka Port
Di baris paling bawah `backend/server.js`, terdapat pengaman:
```javascript
if (require.main === module) {
  app.listen(PORT, ...);
}
module.exports = { app, db };
```
Pengaman ini sangat penting: jika file dijalankan langsung (`node server.js`), Express akan membuka port `3000`. Namun saat `test.js` mengimpor `{ app }` (`require('./server')`), `require.main === module` bernilai `false`, sehingga port `3000` tidak dibuka. Sebagai gantinya, fungsi `invokeApp()` di `test.js` membuat stream `Readable` dan objek `http.ServerResponse` tiruan di memori, lalu menyuntikkannya langsung ke fungsi `app(req, res)`. Hasilnya, tes berjalan cepat dan tidak pernah gagal akibat port `3000` sudah terpakai server yang sedang jalan.

### 5.2 Daftar 10 Skenario Pengujian Otomatis
1. **Test 1 (`GET /api/health`):** Memastikan status HTTP `200` dan payload `status === 'online'`.
2. **Test 2 (`POST /api/auth/register`):** Mendaftarkan user dinamis (`user_test_<timestamp>`) dan memverifikasi status `201`.
3. **Test 3 (`POST /api/auth/login`):** Login memakai akun tes baru dan memverifikasi kembalinya string JWT token (`200`).
4. **Test 4 (`POST /api/tickets` tanpa token):** Membuktikan middleware `requireAuth` menolak akses ilegal dengan status `401 Unauthorized`.
5. **Test 5 (`POST /api/tickets` dengan Bearer token):** Membuat tiket bertopik `Hardware` dan memastikan auto-assignment mengisi field `assigned_role` dan `assigned_name` (`201`).
6. **Test 6 (`GET /api/tickets`):** Mengambil daftar tiket user tersebut dan memverifikasi return berupa array berisi minimal 1 tiket (`200`).
7. **Test 7 (`PATCH /api/tickets/:id` sebagai Admin):** Login sebagai `admin`, mengubah status tiket baru menjadi `Resolved` (`200`).
8. **Test 8 (`PATCH /api/tickets/:id/feedback`):** Mengirim rating `5` bintang, kepuasan `'Sangat Puas'`, dan teks ulasan oleh pelapor (`200`).
9. **Test 9 (`POST /api/ai/triage`):** Mengirim kasus `Wi-Fi Sering RTO` dan memastikan AI Triage mengembalikan kategori `Network` serta badge `AI-suggested` (`200`).
10. **Test 10 (`DELETE /api/tickets/:id` sebagai Admin):** Menghapus tiket tes yang baru dibuat dan memastikan pesan penghapusan berhasil (`200`).

---

## 6. Alur Bicara Presentasi Bagian Backend (2,5 Menit)

Saat giliran kamu berbicara, ikuti urutan logis berikut agar audiens dan dosen langsung menangkap gambaran utuh tanpa terasa menghafal:

1. **Buka dengan Masalah & Peran Backend (30 detik):**
   Jelaskan masalah pelaporan IT kampus yang tercecer, lalu posisikan dirimu sebagai penanggung jawab arsitektur backend. Tekankan bahwa QuickDesk memakai **satu server Express API dan satu database SQLite (`quickdesk.db`)** yang melayani dua klien sekaligus: Web React 19 dan Mobile Expo Go.
2. **Jelaskan Fondasi Tools & Environment (30 detik):**
   Sebutkan stack utamanya (`Node.js`, `Express`, `better-sqlite3`, `bcryptjs`, `jsonwebtoken`, `cors`) dan cara konfigurasi dipisah lewat file `.env` (dibaca oleh `loadEnvConfig()`) sehingga rahasia seperti `JWT_SECRET` dan `GEMINI_API_KEY` tidak pernah masuk ke source code GitHub. Untuk HP Expo Go, `mobile/config.js` mendeteksi IP Wi-Fi laptop secara otomatis agar terhubung ke port `3000`.
3. **Jelaskan Alur Keamanan & Siklus Tiket (45 detik):**
   Ceritakan perjalanan satu request: user login (`POST /api/auth/login`), password dicocokkan dengan hash bcrypt 10 rounds, server menerbitkan token JWT 8 jam. Saat user mengakses atau membuat tiket, middleware `requireAuth` memeriksa header `Bearer <token>`, membatasi pelapor hanya melihat tiketnya sendiri (`WHERE requester_id = ?`), otomatis menunjuk salah satu dari 4 teknisi spesialis dan target SLA, sementara perubahan status `Resolved` dan penghapusan tiket dibatasi khusus `role === 'admin'`.
4. **Jelaskan Fitur AI Anti-Gagal & Verifikasi (45 detik):**
   Terangkan bahwa pemanggilan AI (`POST /api/ai/triage`) diletakkan di backend demi keamanan API key, dengan 3 lapis fallback: Google Gemini (`gemini-1.5-flash`) -> proxy lokal 9Router (timeout 2,5 detik) -> mesin heuristik lokal (`localRuleBasedTriage`). Tutup dengan fakta pengujian: seluruh alur API terverifikasi 10/10 lulus oleh `backend/test.js` dan terbukti sinkron langsung antara Web dan Mobile pada database yang sama.

---

## 7. Daftar Tanya-Jawab Bedah Kode untuk Persiapan Dosen

Gunakan daftar ini untuk melatih jawaban cepat jika dosen atau asisten menyela dan meminta bukti langsung di kode:

1. **Tanya:** *"Mengapa memilih SQLite dengan `better-sqlite3` dibanding database lain seperti MySQL?"*
   **Jawab:** Untuk aplikasi portal kampus berskala capstone yang harus mudah dijalankan di laptop Windows dan macOS seluruh anggota tim serta saat demo langsung, SQLite dengan `better-sqlite3` menyimpan seluruh data di satu file (`backend/quickdesk.db`) tanpa setup server database tambahan. Driver `better-sqlite3` mendukung *prepared statements* untuk mencegah SQL Injection dan mendukung penuh relasi tabel lewat `PRAGMA foreign_keys = ON`. Jika nantinya butuh database cloud terdistribusi, `.env.example` sudah memetakan variabel target untuk integrasi `libsql` / Turso.

2. **Tanya:** *"Di mana pembuktian bahwa user biasa tidak bisa membaca atau menghapus tiket milik orang lain atau mengubah status seenaknya?"*
   **Jawab:** Semuanya ditegakkan di `backend/server.js`, bukan di frontend:
   * Di `GET /api/tickets` (baris 300): jika `req.user.role !== 'admin'`, query langsung memaksa kondisi `WHERE t.requester_id = ?` memakai `req.user.id` dari token JWT yang terverifikasi.
   * Di `GET /api/tickets/:id` (baris 325): server mengembalikan `403 Forbidden` jika `req.user.role !== 'admin' && ticket.requester_id !== req.user.id`.
   * Di `PATCH /api/tickets/:id` (baris 385) dan `DELETE /api/tickets/:id` (baris 446): server memblokir request dengan `403 Forbidden` jika `req.user.role !== 'admin'`.

3. **Tanya:** *"Kenapa token JWT dipilih, dan bagaimana aplikasi Web dan Mobile menyimpannya?"*
   **Jawab:** JWT memungkinkan server bersifat *stateless*, artinya backend tidak perlu menyimpan daftar sesi aktif di memori server; cukup memverifikasi tanda tangan digital menggunakan `JWT_SECRET` via `jwt.verify()`. Di Web (`frontend/src/services/api.js`), token disimpan di `localStorage` (`quickdesk_jwt_token`), sedangkan di aplikasi Mobile native (`mobile/lib/session.js`), token disimpan menggunakan `expo-secure-store` yang dienkripsi oleh Keystore Android dan Keychain iOS. Saat HP mendapat respon `401`, `mobile/lib/api.js` otomatis menghapus sesi dengan `clearSession()`.

4. **Tanya:** *"Kenapa `bcryptjs` dipakai untuk password? Mengapa bukan enkripsi dua arah?"*
   **Jawab:** Password harus di-hash satu arah menggunakan algoritma lambat ber-salt seperti `bcrypt` (`10 salt rounds`), bukan enkripsi dua arah. Dengan hashing satu arah, bahkan jika file `quickdesk.db` bocor, kata sandi asli pengguna tidak bisa didekripsi balik; saat login, server cukup mencocokkan input dengan hash menggunakan `bcrypt.compareSync()`.

5. **Tanya:** *"Bagaimana Web di laptop dan Mobile di HP bisa langsung sinkron melihat tiket yang sama?"*
   **Jawab:** Keduanya berkomunikasi ke host REST API Express yang sama (`port 3000`) yang terhubung ke satu file SQLite `backend/quickdesk.db`. Saat HP memakai Expo Go di jaringan Wi-Fi yang sama, `mobile/config.js` mengekstrak alamat IP LAN laptop host dari `Constants.expoConfig.hostUri` (atau fallback `http://192.168.0.109:3000` di `mobile/.env`), sehingga request `POST /api/tickets` dari Web atau HP menulis ke tabel `tickets` yang persis sama.

6. **Tanya:** *"Apa yang terjadi pada fitur AI Triage kalau tidak ada internet atau `GEMINI_API_KEY` belum diisi?"*
   **Jawab:** Endpoint `POST /api/ai/triage` memakai pola *cascading fallback* tiga lapis: pertama mencoba `callGoogleGeminiAPI`, jika key kosong atau gagal berlanjut ke `callNineRouterAPI` dengan batas timeout 2,5 detik (`AbortController`), dan lapis terakhir selalu ditangani `localRuleBasedTriage` yang menganalisis kata kunci deskripsi masalah secara lokal. Hasil JSON dan badge `AI-suggested` tetap dikembalikan tanpa crash.

7. **Tanya:** *"Mengapa di `backend/server.js` ada blok `ALTER TABLE` di dalam `try/catch`, lalu `if (require.main === module)` di paling bawah?"*
   **Jawab:**
   * Blok `ALTER TABLE tickets ADD COLUMN ...` memastikan skema database lama otomatis bermigrasi menambah kolom baru (`estimated_sla`, `rating`, `feedback_text`, `resolved_at`) tanpa harus menghapus isi database yang sudah ada.
   * Penjagaan `if (require.main === module)` memastikan `app.listen(PORT)` hanya berjalan saat server dinyalakan langsung (`node server.js`), tetapi tidak ikut membuka port saat `backend/test.js` mengimpor `app` untuk pengujian simulasi dalam memori.
