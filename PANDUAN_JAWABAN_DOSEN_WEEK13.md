# PANDUAN JAWABAN TANYA-JAWAB DOSEN & ASISTEN (WEEK 13)
> **Proyek Capstone:** QuickDesk — Internal IT Helpdesk & Support Portal  
> **Kelompok 12:** Johannes Christian Tahun, Aldrich Taqi Marvel, Ivan Pratama, Darren Christian Rapang  
> **Dosen Pengampu:** David Habsara Hareva, S.Si., MHS  
> **Teaching Assistants:** Li Zhenping, Dave Jovan Tandiono  

Dokumen ini adalah "contekan resmi" jawaban teknis jika dosen atau asisten dosen berkeliling ke meja kelompokmu dan menanyakan pertanyaan evaluasi dari **Capstone Checklist**:

---

### 1. Pertanyaan Seputar Backend & Database

**Tanya 1:** *"Di mana data production kalian disimpan? Apa yang terjadi kalau server Render di-restart?"*  
👉 **Jawaban:**  
> *"Data production kami tidak disimpan di disk lokal server Render, melainkan di hosted cloud database **Turso** (`libsql://...`). Jadi ketika server Render restart atau sleep setelah 15 menit, seluruh data akun dan tiket tetap 100% aman dan tidak hilang karena datanya terpisah di Turso."*

**Tanya 2:** *"Di mana JWT secret kalian disimpan? Coba cari di repositori Git, apakah ada?"*  
👉 **Jawaban:**  
> *"JWT secret hanya disimpan di file `.env` lokal laptop masing-masing dan di menu Environment Variables server Render. Di GitHub tidak ada, karena file `.env` sudah masuk ke `.gitignore`. Di repositori kami hanya menyediakan file contoh `.env.example` tanpa rahasia."*

**Tanya 3:** *"Kalau kalian butuh menambah kolom baru di database production, apa yang harus kalian jalankan dan apa yang TIDAK BOLEH dijalankan?"*  
👉 **Jawaban:**  
> *"Kami menjalankan perintah `ALTER TABLE tickets ADD COLUMN ...` melalui Turso SQL Console agar data yang sudah ada tidak terhapus. Yang **SANGAT DILARANG** adalah menjalankan `npm run seed` di production, karena seeder akan menghapus/menimpa data pengguna riil."*

**Tanya 4:** *"Apa yang terjadi kalau user biasa mencoba menembak route admin? Tunjukkan di mana server kalian memblokirnya!"*  
👉 **Jawaban:**  
> *"Server langsung mengembalikan respon `HTTP 403 Forbidden`. Pengecekan ini ada di middleware `requireAdmin` pada file `backend/server.js`, di mana server memverifikasi klaim token `req.user.role === 'admin'`. Jika bukan admin, eksekusi rute langsung dihentikan."*

---

### 2. Pertanyaan Seputar Mobile App (Expo)

**Tanya 5:** *"Di mana token JWT disimpan di aplikasi HP? Kenapa tidak pakai AsyncStorage biasa? Apa yang terjadi saat pengguna logout?"*  
👉 **Jawaban:**  
> *"Token disimpan menggunakan library **`expo-secure-store`** (pada file `mobile/lib/session.js`). Kami tidak memakai AsyncStorage biasa karena AsyncStorage menyimpan data plaintext tanpa enkripsi yang rawan diekstrak malware di HP. Dengan `expo-secure-store`, token dienkripsi menggunakan Keystore di Android dan Keychain di iOS. Saat logout, fungsi `clearSession()` memanggil `deleteItemAsync` untuk menghapus token secara permanen."*

**Tanya 6:** *"Di mana diputuskan bahwa seorang user hanya bisa melihat tiket miliknya sendiri — di aplikasi HP atau di server? Mengapa di situ?"*  
👉 **Jawaban:**  
> *"Diputuskan secara ketat di **SERVER**. Pada endpoint `GET /api/tickets`, server membaca identitas pemohon langsung dari payload token JWT (`req.user.id`), lalu mengeksekusi query database `WHERE requester_id = ?`. Jika penyaringan dilakukan di aplikasi HP, pengguna yang paham inspect network bisa memodifikasi request dan mengintip tiket sensitif milik karyawan lain."*

**Tanya 7:** *"Dari mana aplikasi mobile kalian mendapatkan alamat API backend? Apa yang kalian ubah kalau mau pindah ke server lain?"*  
👉 **Jawaban:**  
> *"Aplikasi membaca alamat dari environment variable `EXPO_PUBLIC_API_URL` yang dibaca oleh `mobile/config.js`. Tidak ada URL yang di-hardcode di dalam halaman screen. Jika server berpindah, kami cukup mengubah nilai `EXPO_PUBLIC_API_URL` di file `.env` mobile."*

**Tanya 8:** *"Apa yang dilakukan aplikasi jika token pengguna kedaluwarsa (401 Unauthorized)?"*  
👉 **Jawaban:**  
> *"Di helper `mobile/lib/api.js`, setiap respon 401 secara otomatis memicu penghapusan token dari SecureStore dan me-redirect pengguna kembali ke layar `login.js` dengan pesan bahwa sesi telah berakhir."*

---

### 3. Pertanyaan Seputar Integrasi AI & Arsitektur Tim

**Tanya 9:** *"Di mana proses pemanggilan AI LLM sebenarnya terjadi? Kenapa tidak langsung dipanggil dari HP saja?"*  
👉 **Jawaban:**  
> *"Pemanggilan AI Gemini terjadi di **BACKEND** (`POST /api/ai/triage`), bukan dari HP. Alasannya: API Key Google Gemini adalah rahasia server; jika dipasang di HP, aplikasi bisa di-decompile dan API key kami dicuri orang lain. Selain itu, backend memiliki engine fallback heuristik lokal yang menjamin sistem tetap memberikan rekomendasi kategori dan urgensi meski koneksi internet ke Google sedang lambat atau kuota API habis."*

**Tanya 10:** *"Apa isi file AGENTS.md kalian? Aturan apa yang menyelamatkan tim kalian dari error?"*  
👉 **Jawaban:**  
> *"`AGENTS.md` memuat aturan arsitektur monorepo, standar warna tema (#2563eb dan #facc15), serta aturan keselamatan: bahwa setiap AI agent yang mengubah backend wajib memverifikasi kode dengan menjalankan `node test.js` dan memastikan 10/10 test lolos sebelum membuat perubahan. Aturan ini menyelamatkan tim dari perubahan fungsi yang bisa memecahkan kontrak API."*
