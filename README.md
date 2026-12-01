# QuickDesk - Internal IT Support & Helpdesk Portal

Capstone Project - Kelompok 12
Mata Kuliah: Web and Mobile Application Development (Semester 4, 2026, UPH)
Dosen Pengampu: David Habsara Hareva, S.Si., MHS
Teaching Assistants: Li Zhenping, Dave Jovan Tandiono

## Tim Pengembang (Kelompok 12)
- Johannes Christian Tahun (01881250050) - Backend & Full-Stack Lead
- Aldrich Taqi Marvel (01881250022) - Frontend Web Lead
- Ivan Pratama (01881250004) - Mobile Client Lead
- Darren Christian Rapang (01881250021) - Database & AI Lead

## Struktur Proyek

```text
00_PROYEK_CAPSTONE_QUICKDESK/
├── package.json          # Skrip monorepo utama (setup, backend, web, build, mobile, test)
├── README.md             # Dokumentasi utama proyek
├── backend/              # Server REST API Express + SQLite + test suite
│   ├── server.js         # Entry point API, auth JWT, CRUD tiket, dan AI Triage
│   ├── seed.js           # Seeder akun awal dan data tiket
│   ├── test.js           # Automated API test suite (10 skenario)
│   └── quickdesk.db      # File database SQLite lokal
├── frontend/             # Aplikasi web SPA (React 19 + Vite)
│   └── src/              # Komponen, context state, halaman, dan stylesheet
├── mobile/               # Aplikasi mobile native (React Native + Expo)
│   ├── app/              # Rute layar Expo Router
│   ├── components/       # Komponen antarmuka mobile
│   └── lib/              # API helper, normalizer, dan secure storage
├── scripts/              # Launcher (.bat, .sh) dan test runner (.ps1)
│   ├── JALANKAN_QUICKDESK.bat
│   ├── JALANKAN_QUICKDESK_MOBILE.bat
│   ├── JALANKAN_MAC.sh
│   └── TES_API_BACKEND.bat
└── docs/                 # Dokumen desain, proposal, panduan presentasi, dan arsip
    ├── design/           # Design document (.md / .html), diagram arsitektur, dan wireframe
    ├── proposal/         # Proposal proyek lengkap (ID & EN)
    └── archives/         # Paket arsip pengumpulan
```

## Cara Menjalankan Proyek

### 1. Web Portal & Backend (Windows)
Klik ganda file `scripts/JALANKAN_QUICKDESK.bat` untuk menyalakan server backend dan membuka `http://localhost:3000`.

### 2. Mobile Client Expo (Windows)
Klik ganda file `scripts/JALANKAN_QUICKDESK_MOBILE.bat` untuk menyalakan Expo Web / QR bundler (`http://localhost:8081`).

### 3. MacBook / macOS
Jalankan melalui terminal:
```bash
chmod +x scripts/JALANKAN_MAC.sh
./scripts/JALANKAN_MAC.sh
```

### 4. Pengujian Otomatis Backend
Klik ganda `scripts/TES_API_BACKEND.bat` atau jalankan lewat terminal:
```bash
npm test
```

## Target & URL Deployment Aktif

| Layer | Platform | Alamat Aktif |
|---|---|---|
| Web App | Vercel | `https://quickdesk-app.vercel.app/` |
| Backend API | HTTPS Production Endpoint | `https://scale-bony-penguin.abasthan.app` |
| Database | SQLite (`backend/quickdesk.db`) | Terhubung langsung ke Backend API |
| Mobile App | Expo Go | iOS & Android via QR / `EXPO_PUBLIC_API_URL` |
| Video Demo | YouTube (Unlisted) | `https://www.youtube.com/playlist?list=PLRIl9XuAQM6c` |
