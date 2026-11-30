# PANDUAN LENGKAP PRESENTASI & BEDAH KODE (RUBRIK E1 & E2)
> **Proyek Capstone: QuickDesk — Internal IT Helpdesk & Support Ticketing Portal**  
> **Mata Kuliah: Web & Mobile Application Development (Semester 4, 2026, UPH)**  
> **Kelompok 12:**  
> - Johannes Christian Tahun (01881250050) — User / Frontend UI & QA Tester  
> - Aldrich Taqi Marvel (01881250005)      — User / Backend API Engineer  
> - Ivan Pratama (01881250021)             — User / Database Specialist  
> - Darren Christian Rapang (01881250011)  — User / System Analyst  

---

## 🎯 BAGIAN 1: PEMBAGIAN TUGAS & SKENARIO PRESENTASI (RUBRIK E1)

### ⏱️ Pembagian Waktu Presentasi (Total ± 10–12 Menit)

#### 🗣️ Pembicara 1: Johannes Christian Tahun (01881250050) — 2.5 Menit
* **Bagian:** Pembukaan, Latar Belakang Masalah, Solusi QuickDesk, Demo Form Tiket, Opsi "Tidak Tahu Harus Minta ke Siapa", dan Fitur AI Triage.
* **Naskah:**
  > *"Selamat pagi/siang Bapak Dosen dan rekan-rekan. Saya Johannes dari Kelompok 12. Di lingkungan kampus, kendala fasilitas teknis seperti proyektor mati, Wi-Fi lambat, atau PC laboratorium error sering kali dilaporkan secara lisan atau chat WhatsApp. Masalahnya: laporan tercecer, mahasiswa tidak tahu kapan masalahnya diselesaikan, dan teknisi tidak punya prioritas kerja.  
  > QuickDesk hadir sebagai portal helpdesk internal terintegrasi. Mahasiswa dapat mengajukan tiket dengan mudah. Jika mahasiswa awam dan tidak tahu harus lapor ke divisi mana, kami menyediakan opsi 'Saya tidak tahu kategori teknisnya' yang otomatis memicu **AI Ticket Triage Assistant** untuk menentukan Kategori, Tingkat Urgensi, serta Rekomendasi Solusi Teknis Awal secara instan."*

#### 🗣️ Pembicara 2: Aldrich Taqi Marvel (01881250005) — 2.5 Menit
* **Bagian:** Arsitektur Backend Express, Stateless JWT Auth, dan Penugasan IT Support Sesuai Spesialisasi.
* **Naskah:**
  > *"Dari sisi backend, QuickDesk dibangun menggunakan Node.js dan Express 5 dengan arsitektur REST API. Untuk menjawab masukan dosen, penanganan tiket kini didistribusikan ke 4 spesialisasi peran: Hardware Specialist, Network Engineer, Software Support, dan Database Administrator—tidak lagi ditumpuk ke satu orang. Untuk keamanan, kami mengimplementasikan autentikasi stateless berbasis JSON Web Token (JWT) dan password hashing menggunakan bcrypt dengan salt 10 rounds."*

#### 🗣️ Pembicara 3: Ivan Pratama (01881250021) — 2.5 Menit
* **Bagian:** Database Modeling (SQLite), Foreign Key Integrity, Parameterized Queries, dan Fitur Feedback Kepuasan.
* **Naskah:**
  > *"Penyimpanan data QuickDesk menggunakan database relasional SQLite via driver better-sqlite3. Kami merancang 2 entitas utama: tabel users dan tabel tickets dengan PRAGMA foreign_keys = ON. Sesuai masukan dosen, kami menambahkan skema riwayat pekerjaan yang mencatat timestamp pengiriman tiket, estimasi waktu penyelesaian (SLA), serta formulir review kepuasan pelanggan berupa rating 1 s.d. 5 bintang dan testimoni teks pada tiket yang sudah berstatus RESOLVED."*

#### 🗣️ Pembicara 4: Darren Christian Rapang (01881250011) — 2.5 Menit
* **Bagian:** Halaman FAQ & Solusi Mandiri (Knowledge Base), Matriks SLA, dan Kesimpulan.
* **Naskah:**
  > *"Sebagai garda terdepan sebelum tiket dibuat, kami membangun Pusat Bantuan FAQ interaktif agar mahasiswa dapat menyelesaikan masalah ringan secara mandiri (self-troubleshooting). Kami juga menerapkan matriks SLA otomatis berdasarkan Urgensi tiket, mulai dari 2–4 jam untuk kasus Urgent hingga 3 hari untuk Low. Dengan demikian, alur pelaporan IT menjadi lebih efisien, terukur, dan transparan."*

---

### 🖥️ URUTAN LIVE DEMO APLIKASI (Langkah demi Langkah)

1. **Demo 1: Login Fleksibel untuk Seluruh Anggota Tim**
   - Tunjukkan tombol demo cepat di halaman Login:
     - `Johannes (User)`
     - `Aldrich (User)`
     - `Ivan (User)`
     - `Darren (User)`
     - `Admin IT Support`
   - Klik akun `Johannes` ➔ Masuk ke Dashboard.

2. **Demo 2: Pusat Bantuan FAQ (Solusi Mandiri)**
   - Buka menu **Pusat Bantuan** (`/faq`).
   - Tunjukkan fitur *live search*: ketik `"Wi-Fi"`.
   - Buka *accordion* solusi Wi-Fi RTO ➔ muncul langkah pemulihan mandiri.
   - Klik tombol: *"Kendala belum teratasi? Ajukan Tiket Sekarang"*.

3. **Demo 3: Form Tiket, Opsi "Tidak Tahu", dan AI Triage (Week 11)**
   - Ketik Judul: `"Proyektor Ruang 201 Mati Total"`
   - Centang opsi: **"Saya bingung / tidak tahu harus minta ke divisi IT mana"**.
   - Klik tombol: **"Klasifikasi Otomatis dengan AI"**.
   - *Tunjukkan:*
     - Dropdown otomatis memilih: Kategori **Hardware**, Urgensi **URGENT** dengan badge `✨ Disarankan AI`.
     - Target SLA otomatis terkunci ke **2 – 4 Jam** (Kritis).
     - Saran tindakan teknis awal muncul di banner biru.
   - Klik **Simpan & Ajukan Tiket**.

4. **Demo 4: Riwayat Tiket & Feedback Kepuasan (Rating Bintang ⭐⭐⭐⭐⭐)**
   - Masuk ke `/my-tickets`.
   - Tiket baru muncul di paling atas dengan target SLA dan penugasan teknisi (*Hendra Wijaya - Hardware Specialist*).
   - Scroll ke tiket **`TCK-102`** atau **`TCK-103`** yang statusnya `RESOLVED`.
   - *Tunjukkan:*
     - Terdapat tombol **"Beri Ulasan & Rating Pelayanan"**.
     - Buka form ➔ pilih rating 5 bintang ⭐⭐⭐⭐⭐, status "Sangat Puas", dan isi ulasan teks.
     - Klik **Kirim Ulasan** ➔ review langsung tersimpan di kartu tiket!

5. **Demo 5: Login sebagai IT Administrator**
   - Logout, lalu login dengan tombol **Admin IT Support**.
   - Tunjukkan metrik kepuasan pengguna baru: **CSAT Score (4.8 / 5.0 ★)** di kartu metrik dashboard.
   - Di tabel antrean, Admin dapat melihat kolom **Teknisi Spesialis**, **Target SLA**, dan **Rating Kepuasan**.

---

## 🔍 CONTEKAN BEDAH KODE DOSEN (RUBRIK E2 - EXPLAIN YOUR CODE)

### 1. Kenapa seluruh anggota tim sekarang adalah User?
> *"Di lingkungan kampus nyata, mahasiswa dan staf bertindak sebagai pelapor kendala (User). Kami mendesain sistem otentikasi sehingga seluruh anggota tim dapat login dengan akun masing-masing untuk mengajukan tiket, memantau SLA pengerjaan, dan memberikan rating review setelah kendala diselesaikan oleh tim IT."*

### 2. Bagaimana cara kerja Role-based IT Support Assignment?
> *"Sistem memetakan kategori kendala ke divisi teknisi yang kompeten: kategori Hardware ke Hardware Specialist, Network ke Network Engineer, Database ke Database Administrator, dan Software/Akun ke Software Support. Ini mencegah penumpukan tugas pada satu admin general."*

### 3. Bagaimana estimasi waktu selesai (SLA) dihitung?
> *"SLA dihitung otomatis berdasarkan Tingkat Urgensi kendala: tiket URGENT dialokasikan 2–4 jam, HIGH dialokasikan 8 jam kerja (1 hari), MEDIUM dialokasikan 24 jam, dan LOW dialokasikan 2–3 hari kerja."*

### 4. Bagaimana alur rating bintang dan ulasan kepuasan?
> *"Hanya tiket berstatus RESOLVED yang dapat diberikan ulasan. Pelapor dapat memilih 1–5 bintang dan menulis komentar. Data disimpan ke database SQLite melalui endpoint PATCH `/api/tickets/:id/feedback` dan langsung terakumulasi pada skor CSAT di dashboard."*
