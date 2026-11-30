# QuickDesk — Internal IT Support & Helpdesk Portal
> **Capstone Project — Kelompok 12**  
> **Course:** Web & Mobile Application Development (Semester 4, 2026, UPH)  
> **Dosen Pengampu:** David Habsara Hareva, S.Si., MHS  
> **Teaching Assistants:** Li Zhenping, Dave Jovan Tandiono  

---

## 👥 Tim Pengembang (Kelompok 12)
- **Johannes Christian Tahun (01881250050)** — Frontend UI & QA Lead
- **Aldrich Taqi Marvel (01881250005)** — Backend API Engineer
- **Ivan Pratama (01881250021)** — Database Specialist & Cloud Migration
- **Darren Christian Rapang (01881250011)** — System Analyst & Mobile Integration

---

## 🌐 Arsitektur Sistem (Capstone Monorepo)

QuickDesk dibangun menggunakan pola arsitektur **1 Backend dengan 2 Frontend (Web & Mobile)**:

```text
00_PROYEK_CAPSTONE_QUICKDESK/
├── README.md                       # Panduan lengkap menjalankan & menguji proyek
├── AGENTS.md                       # Aturan arsitektur & coding standards untuk AI agents (S51)
├── PROGRESS.md                     # Catatan sprint tim & hand-over notes (S51)
├── JALANKAN_QUICKDESK.bat          # 1-Click launcher untuk Server Backend & Web App
├── JALANKAN_QUICKDESK_MOBILE.bat   # 1-Click launcher untuk Mobile Client (Expo)
├── TES_API_BACKEND.bat             # 1-Click automated test runner (10/10 test API)
│
├── backend/                        # REST API Server (Express 5 + SQLite / Turso)
│   ├── server.js                   # Entry point API & schema seeder
│   ├── test.js                     # 10 integration & unit tests
│   ├── quickdesk.db                # Database lokal SQLite
│   └── .env.example                # Schema konfigurasi port, JWT, AI, & Turso
│
├── frontend/                       # Web Single Page Application (React 19 + Vite)
│   ├── src/                        # Dashboard, Tiket, FAQ, Dual-Mode Auth, Contexts
│   ├── vercel.json                 # Konfigurasi SPA routing untuk deployment Vercel
│   └── .env.example                # VITE_API_URL template
│
├── mobile/                         # Cross-platform Mobile Client (Expo SDK + React Native)
│   ├── app/                        # File-based routing (Expo Router)
│   ├── components/                 # Accessible buttons (S49 48pt & Busy States)
│   ├── lib/                        # Secure session storage (expo-secure-store)
│   └── .env.example                # EXPO_PUBLIC_API_URL template
│
└── design-document/                # Proposal, ERD, dan kontrak API
```

---

## ⚡ Cara Menjalankan Proyek di Laptop

### 1. Jalankan Web Portal & Backend (Paling Cepat)
Cukup klik ganda (double-click) file:
👉 **`JALANKAN_QUICKDESK.bat`**  
Browser akan otomatis membuka `http://localhost:3000` dengan seluruh fitur web dan API aktif.

### 2. Jalankan Mobile Client (Expo)
Cukup klik ganda (double-click) file:
👉 **`JALANKAN_QUICKDESK_MOBILE.bat`**  
Aplikasi mobile akan langsung terbuka di browser melalui *Expo Web* (`http://localhost:8081`). Tekan `F12` untuk melihat simulasi tampilan ponsel.

### 3. Pengujian Otomatis (Automated Tests)
Cukup klik ganda (double-click) file:
👉 **`TES_API_BACKEND.bat`**  
Seluruh 10 skenario pengujian backend (Health, Register, Login, Auth Guard, Triage AI, CRUD Tiket, SLA & Rating) akan dieksekusi dengan hasil 10/10 lolos.

---

## 🚀 Target Deployment Online (Walking Skeleton — Week 13 S52)

| Layer | Platform | Alamat Target / Live |
|---|---|---|
| **Database** | Turso (Singapore) | `libsql://quickdesk-kelompok12.turso.io` |
| **Backend API** | Render | `https://quickdesk-api.onrender.com` |
| **Web App** | Vercel | `https://quickdesk-portal.vercel.app` |
| **Mobile App** | Expo Go | iOS & Android via QR / `EXPO_PUBLIC_API_URL` |
