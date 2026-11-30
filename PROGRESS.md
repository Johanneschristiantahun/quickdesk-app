# PROGRESS.md — Capstone Sprint Status & Hand-Over Notes
> **Project:** QuickDesk — Internal IT Helpdesk & Support Portal  
> **Course:** Web & Mobile Application Development (Semester 4, 2026, UPH)  
> **Capstone Team:** Kelompok 12  
> **Last Updated:** Week 13 — Capstone Architecture & Walking Skeleton  

---

## 👥 Team Roster & Ownership Matrix

| Name | Student ID (NIM) | Primary Role | Domain Responsibility |
|---|---|---|---|
| **Johannes Christian Tahun** | 01881250050 | Frontend UI & QA Lead | Web UI/UX, Theme Engine, Integration QA |
| **Aldrich Taqi Marvel** | 01881250005 | Backend API Engineer | Express REST API, Stateless JWT Auth, Routing |
| **Ivan Pratama** | 01881250021 | Database Specialist | SQLite Schema, SLA Matrix, Turso Cloud Migration |
| **Darren Christian Rapang** | 01881250011 | System Analyst & Mobile | Knowledge Base FAQ, ERD, Mobile Client (Expo) |

---

## 🚀 Deployment Targets (Walking Skeleton)

- **Backend API (Render):** `https://quickdesk-api.onrender.com` (Target)
- **Web App (Vercel):** `https://quickdesk-portal.vercel.app` (Target)
- **Database (Turso):** `libsql://quickdesk-kelompok12.turso.io` (Target)
- **Mobile Client:** Expo Go / EAS Build (iOS & Android)

---

## ✅ Completed Milestones (Done)

- [x] **Backend REST API Engine (`backend/`):**
  - Full CRUD operations for users and support tickets.
  - JWT Authentication with bcrypt (10 rounds) password hashing.
  - Role-based authorization (`admin`, `employee`, `user`).
  - Google Gemini 1.5 Flash AI Triage integration with local heuristic zero-fail fallback.
  - 10/10 Automated Integration & Unit tests passing 100% (`node test.js`).
- [x] **Database Architecture (`backend/quickdesk.db`):**
  - Relational schema with foreign keys enforced (`PRAGMA foreign_keys = ON`).
  - SLA tracking per ticket based on priority (Urgent = 2–4 hours, High = 12–24 hours, Medium = 1–2 days, Low = 3 days).
  - 4 Specialist roles auto-assignment (Hardware, Network, Database, Software).
  - Customer Satisfaction (CSAT) rating (1–5 stars) and review text storage for resolved tickets.
- [x] **Web Frontend (`frontend/`):**
  - React 19 SPA with React Router 7.
  - Dual-Theme System (Light Mode Blue `#2563eb` & Dark Mode Gold `#facc15`).
  - Interactive Dashboard with real-time statistics, SLA badges, and quick-filter tabs.
  - Ticket Creation Form with instant AI Triage ("Saya tidak tahu kategori teknisnya").
  - Self-troubleshooting FAQ Knowledge Base.
  - Quick-switch demo accounts for all 4 team members + IT Admin.
- [x] **Team Collaboration Artifacts (Week 13 S51):**
  - Created persistent rules and architectural constraints in `AGENTS.md`.
  - Created live hand-over sprint tracker in `PROGRESS.md`.

---

## 🔄 Currently In Progress (Week 13 — Walking Skeleton)

- [ ] **Dual-Mode API Integration on Web Frontend:**
  - Create `frontend/src/services/api.js` to dynamically connect to `VITE_API_URL` or fallback to mock data when server is idle.
- [ ] **Mobile Client Initialization (`mobile/`):**
  - Initialize Expo React Native project structure for QuickDesk.
  - Implement mobile login screen with `expo-secure-store`.
  - Implement mobile ticket feed (`<FlatList>`) and ticket submission screen.
- [ ] **Cloud Deployment Preparations:**
  - Configure `backend/.env.example` with Turso database connection parameters.
  - Configure `frontend/vercel.json` for client-side routing rewrites.

---

## 🔮 Next Sprint (Week 14 — Final Integration & Showcase)

1. **End-to-End Cross-Platform Verification:**
   - Create ticket on Mobile (Expo) ➔ Live update visible on Web Admin Dashboard ➔ Admin resolves ticket ➔ Mobile receives updated status and submits CSAT rating.
2. **Final Showcase Dry Run:**
   - Rehearse 10–12 minute live presentation per script in `PANDUAN_PRESENTASI_DAN_BEDAH_KODE.md`.
   - Record presentation backup video.
