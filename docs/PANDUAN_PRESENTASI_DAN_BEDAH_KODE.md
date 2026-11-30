# PANDUAN LENGKAP PRESENTASI DAN BEDAH KODE (RUBRIK E1 DAN E2)
> Proyek Capstone: QuickDesk - Internal IT Helpdesk & Support Ticketing Portal
> Mata Kuliah: Web and Mobile Application Development (Semester 4, 2026, UPH)
> Kelompok 12:
> - Johannes Christian Tahun (01881250050) - Backend & Full-Stack Lead
> - Aldrich Taqi Marvel (01881250022) - Frontend Web Lead
> - Ivan Pratama (01881250004) - Mobile Client Lead
> - Darren Christian Rapang (01881250021) - Database & AI Lead

---

## BAGIAN 1: PEMBAGIAN TUGAS DAN SKENARIO PRESENTASI (RUBRIK E1)

### Pembagian Waktu Presentasi (Total 10 - 12 Menit)

#### Pembicara 1: Johannes Christian Tahun (01881250050) - Backend & Full-Stack Lead (2.5 Menit)
* Bagian: Pembukaan, Latar Belakang Masalah, Arsitektur Sistem Terpadu (Express 5 REST API + SQLite + React 19 + Expo), Stateless JWT Authentication, dan Koordinasi Live Demo.
* Naskah:
  > "Selamat pagi/siang Bapak Dosen dan rekan-rekan. Saya Johannes Christian Tahun, Backend & Full-Stack Lead dari Kelompok 12. Di lingkungan kampus, kendala fasilitas teknis seperti proyektor mati, Wi-Fi lambat, atau PC laboratorium error sering kali dilaporkan secara lisan atau pesan instan tanpa pencatatan terstruktur. Dampaknya, laporan tercecer, mahasiswa tidak mendapat kejelasan SLA pengerjaan, dan tim IT kesulitan memprioritaskan penanganan.
  > Untuk menyelesaikan masalah tersebut, kami membangun QuickDesk, portal internal IT helpdesk terpadu dengan arsitektur REST API menggunakan Express 5 dan SQLite pada backend, serta dua klien front-end: web aplikasi React 19 dan mobile app React Native Expo. Backend kami menerapkan otentikasi stateless menggunakan JSON Web Token (JWT) dengan enkripsi bcrypt 10 rounds, pemisahan hak akses berbasis peran (RBAC), serta automated test suite 10/10 lulus verifikasi."

#### Pembicara 2: Aldrich Taqi Marvel (01881250022) - Frontend Web Lead (2.5 Menit)
* Bagian: Arsitektur Frontend Web (React 19 + Vite), Komponen Modular Reusable, Dual-Theme Engine (Light & Dark), Form Pengajuan Tiket, dan Validasi Input.
* Naskah:
  > "Dari sisi web client, QuickDesk dibangun menggunakan React 19 dan Vite dengan pendekatan arsitektur komponen modular dan reusable. Kami merancang komponen independen seperti WebNavbar, StatCard, TicketRow, dan FilterBar sehingga pemeliharaan kode menjadi sangat efisien.
  > Kami juga mengimplementasikan sistem tema dinamis (Light Mode Biru dan Dark Mode Emas) yang responsif untuk berbagai ukuran layar. Pada formulir pengajuan tiket, validasi input dilakukan secara ketat pada sisi klien sebelum data dikirim ke API, memastikan integritas data dan kenyamanan pengalaman pengguna."

#### Pembicara 3: Ivan Pratama (01881250004) - Mobile Client Lead (2.5 Menit)
* Bagian: Klien Mobile Expo React Native, Auto-Detect IP Connection, Sinkronisasi Cross-Platform dengan Backend, Navigasi Tab / Screen, dan Pengujian di HP Fisik (Expo Go).
* Naskah:
  > "Untuk sisi mobile, QuickDesk dikembangkan menggunakan React Native dan Expo SDK 54 yang dapat dijalankan langsung di perangkat fisik iOS maupun Android melalui Expo Go. Salah satu fitur unggulan yang kami buat adalah mekanisme Auto-Detect IP backend pada mobile/config.js, sehingga aplikasi mobile dapat langsung mendeteksi alamat IP lokal laptop host tanpa perlu mengganti kode secara manual saat berpindah jaringan Wi-Fi.
  > Data tiket pada aplikasi mobile tersinkronisasi secara real-time dengan backend Express yang sama dengan web client, membuktikan interoperabilitas multi-platform sesuai kriteria Rubrik A1."

#### Pembicara 4: Darren Christian Rapang (01881250021) - Database & AI Lead (2.5 Menit)
* Bagian: Desain Skema Database SQLite (users & tickets), Foreign Key Integrity, Parameterized Statements, Fitur AI Ticket Triage (Gemini & Heuristic Fallback), Matriks SLA Otomatis, dan CSAT Rating Review.
* Naskah:
  > "Dari sisi data dan kecerdasan buatan, QuickDesk menggunakan SQLite via driver better-sqlite3 dengan constraint PRAGMA foreign_keys = ON dan parameterized queries untuk mencegah celah keamanan SQL Injection. Kami memodelkan dua tabel utama, users dan tickets, dengan pencatatan riwayat penugasan ke empat spesialisasi teknisi (Hardware, Network, Database, dan Software).
  > Untuk membantu mahasiswa yang awam menentukan divisi tujuan, kami mengintegrasikan AI Ticket Triage Assistant berbasis Google Gemini dengan fallback mesin heuristik lokal tanpa gagal. Sistem juga secara otomatis menghitung target SLA pengerjaan berdasarkan urgensi kendala, serta menyediakan formulir CSAT Rating 1 sampai 5 bintang beserta testimoni untuk tiket yang telah berstatus Resolved."

---

### URUTAN LIVE DEMO APLIKASI (Langkah demi Langkah)

1. Demo 1: Login dan Switch Akun Demo
   - Buka halaman login web (http://localhost:3000 atau port dev 5173).
   - Tunjukkan tombol quick-login untuk seluruh anggota tim:
     - Johannes (User)
     - Aldrich (User)
     - Ivan (User)
     - Darren (User)
     - Admin IT Support
   - Klik akun Johannes untuk masuk ke Dashboard Pelapor.

2. Demo 2: Pusat Bantuan FAQ (Solusi Mandiri)
   - Buka menu Pusat Bantuan (/faq).
   - Demonstrasikan pencarian interaktif: ketik "Wi-Fi".
   - Buka accordion solusi kendala Wi-Fi untuk menampilkan langkah penanganan mandiri.
   - Klik tombol "Kendala belum teratasi? Ajukan Tiket Sekarang" untuk langsung menuju formulir.

3. Demo 3: Form Tiket, Opsi Tidak Tahu, dan AI Triage
   - Masukkan judul: "Proyektor Ruang 201 Mati Total".
   - Centang opsi: "Saya bingung / tidak tahu harus minta ke divisi IT mana".
   - Klik tombol: "Klasifikasi Otomatis dengan AI".
   - Tunjukkan hasil analisis AI:
     - Dropdown otomatis terisi: Kategori Hardware, Urgensi URGENT dengan badge Disarankan AI.
     - Estimasi SLA otomatis terhitung ke target 2 - 4 Jam (Kritis).
     - Rekomendasi tindakan teknis awal muncul di banner informasi.
   - Klik "Simpan & Ajukan Tiket".

4. Demo 4: Riwayat Tiket dan Feedback Kepuasan (Rating CSAT)
   - Buka halaman My Tickets (/my-tickets).
   - Tiket baru tampil di daftar teratas dengan estimasi SLA dan teknisi yang dialokasikan (Hendra Wijaya - Hardware Specialist).
   - Pilih tiket yang berstatus Resolved (misal TCK-102 atau TCK-103).
   - Klik tombol "Beri Ulasan & Rating Pelayanan".
   - Berikan rating 5 bintang dan testimoni kepuasan, lalu kirim ulasan.
   - Ulasan langsung tersimpan ke database SQLite.

5. Demo 5: Sinkronisasi Mobile Client (Expo Go)
   - Buka aplikasi QuickDesk di HP fisik via Expo Go.
   - Tunjukkan bahwa tiket yang baru diajukan melalui Web langsung tampil pada antrean tiket di layar Mobile.
   - Buka detail tiket di mobile, perlihatkan konsistensi data antara Web dan Mobile.

6. Demo 6: Dashboard Admin IT Support
   - Logout dari akun user, lalu login menggunakan tombol Admin IT Support.
   - Tunjukkan metrik kepuasan pengguna (CSAT Score) yang terakumulasi otomatis.
   - Perlihatkan tabel antrean tiket lengkap dengan filter kategori, urgensi, alokasi teknisi spesialis, dan tombol pembaruan status kerja.

---

## CONTEKAN BEDAH KODE DOSEN (RUBRIK E2 - EXPLAIN YOUR CODE)

### 1. Kenapa seluruh anggota tim terdaftar sebagai User pada data demo?
> "Dalam skenario nyata di kampus atau perusahaan, setiap mahasiswa, dosen, dan staf adalah pelapor kendala (User / Requester). Dengan mendaftarkan seluruh anggota tim sebagai User, kami dapat mendemonstrasikan pengujian tiket dari sudut pandang pelapor yang sebenarnya, memantau SLA masing-masing, dan memberikan ulasan kepuasan setelah kendala diselesaikan oleh tim IT Support."

### 2. Bagaimana cara kerja Role-based IT Support Assignment?
> "Pada backend server.js, sistem memetakan kategori kendala ke divisi teknisi spesialis yang relevan: kategori Hardware dialokasikan ke Hardware Specialist, Network ke Network Engineer, Database ke Database Administrator, dan Software/Akun ke Software Support. Mekanisme ini mencegah penumpukan pekerjaan pada satu admin dan memastikan tiket ditangani oleh teknisi yang kompeten."

### 3. Bagaimana estimasi waktu penyelesaian (SLA) dihitung?
> "Estimasi SLA dihitung otomatis berdasarkan Tingkat Urgensi kendala: tingkat URGENT dialokasikan 2 - 4 jam kerja, HIGH dialokasikan 12 - 24 jam kerja, MEDIUM dialokasikan 1 - 2 hari kerja, dan LOW dialokasikan 2 - 3 hari kerja."

### 4. Bagaimana alur rating bintang dan ulasan kepuasan (CSAT)?
> "Ulasan kepuasan hanya dapat diberikan pada tiket yang statusnya telah RESOLVED. Pelapor mengirimkan rating 1 sampai 5 bintang dan testimoni melalui endpoint PATCH /api/tickets/:id/feedback. Nilai ini disimpan ke database SQLite dan langsung terakumulasi pada skor CSAT di dashboard admin."

### 5. Bagaimana cara kerja AI Ticket Triage dan penanganan error-nya?
> "Fitur AI Triage di endpoint POST /api/ai/triage menggunakan model Google Gemini 1.5 Flash untuk menganalisis teks judul dan deskripsi tiket. Jika koneksi internet terputus atau kuota API habis, sistem secara transparan beralih ke mesin heuristik lokal berbasis aturan kata kunci regex, sehingga fungsi triase dijamin tidak pernah gagal (zero-fail fallback)."
