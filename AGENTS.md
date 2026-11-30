# AGENTS.md — Development Rules & Architecture Context
> **Project:** QuickDesk — Internal IT Helpdesk & Support Ticketing Portal  
> **Course:** Web & Mobile Application Development (Semester 4, 2026, UPH)  
> **Capstone Team:** Kelompok 12  
> **Standard:** Week 13 S51 Team Workflow with Git & Agents  

---

## 1. Project Purpose & Scope
QuickDesk is a unified internal IT support and helpdesk management platform for university students, faculty, and administrative staff. 
It bridges the gap between end-users reporting technical campus issues (hardware, network, software, accounts) and internal IT support teams, featuring **AI Ticket Triage**, **SLA tracking**, **Specialist auto-assignment**, and **Customer Satisfaction (CSAT) ratings**.

---

## 2. Monorepo Architecture & Tech Stack

```text
00_PROYEK_CAPSTONE_QUICKDESK/
├── backend/            # Express 5 REST API + SQLite (Turso compatible)
│   ├── server.js       # Main API server & database seed
│   ├── test.js         # Automated 10-point test runner
│   ├── quickdesk.db    # Local SQLite database
│   └── .env.example    # Server secrets template
├── frontend/           # React 19 + Vite SPA (Vercel target)
│   ├── src/            # Components, Contexts, Pages, Styles
│   └── vite.config.js  # Vite build configuration
├── mobile/             # React Native + Expo Router (iOS & Android target)
│   ├── app/            # File-based routing (_layout.js, index.js, ticket/[id].js)
│   └── .env.example    # EXPO_PUBLIC_API_URL configuration
├── design-document/    # Capstone Proposal, ERD, and API Contracts
├── AGENTS.md           # This file (Persistent agent rules)
└── PROGRESS.md         # Team hand-over note & sprint status
```

### Component Technologies
- **Backend:** Node.js, Express 5, `better-sqlite3` (with Turso `@libsql/client` readiness), JWT (`jsonwebtoken`), `bcryptjs`, Google Gemini 1.5 Flash API.
- **Web Frontend:** React 19, Vite 8, React Router 7, `lucide-react`, Modular CSS (Dark & Light theme system).
- **Mobile Client:** React Native, Expo SDK, Expo Router (File-based navigation), `expo-secure-store`.
- **Database:** Relational SQLite with strict foreign key constraints (`PRAGMA foreign_keys = ON`).

---

## 3. Strict Development Rules for AI Agents

1. **Test Verification Before Completion:**
   - Every modification to backend code or database queries MUST be validated by running:
     ```powershell
     cd backend
     node test.js
     ```
   - All 10 tests must pass 100% (Zero regressions permitted).

2. **Environment & Secrets Safety:**
   - NEVER hardcode API keys, JWT secrets, or cloud database credentials into tracked source files.
   - Use `.env` locally and `.env.example` as a sanitised schema for teammates.
   - Variables exposed to the web client must use prefix `VITE_` (e.g., `VITE_API_URL`).
   - Variables exposed to the mobile client must use prefix `EXPO_PUBLIC_` (e.g., `EXPO_PUBLIC_API_URL`).

3. **Dual-Mode Graceful Fallback:**
   - The frontend and mobile apps MUST operate in **Dual-Mode**:
     - *Online Mode:* Fetch live records from the Express REST API.
     - *Offline/Standalone Fallback:* If the backend is unreachable or local development server is offline, gracefully fallback to local storage / mock data without throwing unhandled exceptions.

4. **Preserve Design & Theme Standards:**
   - Light mode primary accent: `#2563eb` (Professional Blue).
   - Dark mode primary accent: `#facc15` (Vibrant Gold) with `#0f172a` text contrast.
   - Touch targets for mobile actions must be at least **48pt** with `hitSlop` where appropriate.
   - Submit buttons must provide busy states (`disabled={isBusy}` + `<ActivityIndicator>` or spinner) to prevent duplicate submissions.

5. **Git & Pull Request Etiquette:**
   - PRs must be small, atomic, and focused on a single feature or fix.
   - Every PR description must answer three mandatory questions:
     1. *What changed?*
     2. *What did AI write?*
     3. *How was it tested?*
