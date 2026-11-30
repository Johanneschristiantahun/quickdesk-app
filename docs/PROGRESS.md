# PROGRESS.md - Capstone Sprint Status & Hand-Over Notes
> Project: QuickDesk - Internal IT Helpdesk & Support Portal
> Course: Web and Mobile Application Development (Semester 4, 2026, UPH)
> Capstone Team: Kelompok 12
> Status: Week 13 - Final Verification & Complete Deliverables

---

## Team Roster & Ownership Matrix

| Name | Student ID (NIM) | Primary Role | Domain Responsibility |
|---|---|---|---|
| Johannes Christian Tahun | 01881250050 | Backend & Full-Stack Lead | Express REST API, Architecture, System Integration, QA |
| Aldrich Taqi Marvel | 01881250022 | Frontend Web Lead | React 19 Web Client, Modular Components, Dual-Theme Engine |
| Ivan Pratama | 01881250004 | Mobile Client Lead | React Native Expo Mobile App, Auto-Detect IP, Device Testing |
| Darren Christian Rapang | 01881250021 | Database & AI Lead | SQLite Schema, SLA Matrix, Gemini AI Triage & Local Heuristics |

---

## Deployment & Execution Targets

- Backend REST API: Node.js Express 5 + SQLite (Port 3000)
- Web Application: React 19 + Vite SPA (Port 5173 / Production build on port 3000)
- Mobile Client: React Native + Expo SDK (Port 8081 / Expo Go physical device testing)
- Automated Test Suite: 10/10 tests passed (100% coverage on Auth, CRUD, SLA, CSAT, AI)

---

## Completed Milestones (All Done)

- [x] Backend REST API Engine (backend/):
  - Full CRUD operations for users and support tickets.
  - JWT Authentication with bcrypt (10 rounds) password hashing.
  - Role-based authorization (admin, employee, user).
  - Google Gemini AI Triage integration with local heuristic zero-fail fallback.
  - 10/10 Automated Integration & Unit tests passing 100% (node test.js).
- [x] Database Architecture (backend/quickdesk.db):
  - Relational schema with foreign keys enforced (PRAGMA foreign_keys = ON).
  - SLA tracking per ticket based on priority (Urgent = 2 - 4 hours, High = 12 - 24 hours, Medium = 1 - 2 days, Low = 2 - 3 days).
  - 4 Specialist roles auto-assignment (Hardware, Network, Database, Software).
  - Customer Satisfaction (CSAT) rating (1 - 5 stars) and review text storage for resolved tickets.
- [x] Web Frontend (frontend/):
  - React 19 SPA with Vite and Lucide React icons.
  - Dual-Theme System (Light Mode Blue #2563eb and Dark Mode Gold #facc15).
  - Interactive Dashboard with real-time statistics, SLA badges, and quick-filter tabs.
  - Ticket Creation Form with instant AI Triage ("Saya tidak tahu kategori teknisnya").
  - Self-troubleshooting FAQ Knowledge Base.
  - Quick-switch demo accounts for all 4 team members and IT Admin.
- [x] Mobile Client (mobile/):
  - React Native app with Expo SDK.
  - Dynamic Auto-Detect IP connection in mobile/config.js.
  - Shared authentication state with Web client.
  - Ticket Feed, Filter, Creation with AI Triage, and CSAT rating screens.
- [x] Code Quality & Repository Organization:
  - Scripts categorized in scripts/ (batch scripts, shell script, powershell).
  - Documentation and rubrics categorized in docs/ (Word docx, design, proposal, guides).
  - Clean comments and function documentation in Bahasa Indonesia across all code files.
  - 0 slop, 0 icons, 0 em dashes in codebase and markdown files.

---

## Final Showcase & Deliverable Verification

1. Rubric Verification Document:
   - File: docs/Bukti_Rubrik_UAS_Kelompok12.docx
   - Covers all 14 criteria (A1 to E3) with Level 4 (Excellent) self-assessment and screenshot placeholders.
2. Live Demo Readiness:
   - Script and timing synchronized in docs/PANDUAN_PRESENTASI_DAN_BEDAH_KODE.md.
   - Anticipated examiner questions answered in docs/PANDUAN_JAWABAN_DOSEN_WEEK13.md.
