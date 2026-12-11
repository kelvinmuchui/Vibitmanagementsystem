# VATC Enterprise ERP — Production Deployment & Operations Guide

**Institution:** Vibit Agricultural Training College (VATC)  
**Architecture:** React + TypeScript + Vite SPA served by Node.js + Express (`server.ts`) backed by MongoDB Atlas (`mongoose`) with an atomic local JSON-collection fallback (`vatc_collections_db.json`) for offline/dev testing.

---

## 1. Environment Configuration

Copy `.env.example` to `.env` and provide production secrets before starting:

### Core & Security (Required in Production)
- `NODE_ENV=production`
- `PORT=3000`
- `APP_URL=https://erp.vatc.ac.ke`
- `CORS_ORIGIN=https://erp.vatc.ac.ke`
- `JWT_SECRET` — **Required** (minimum 32 random characters, e.g. `openssl rand -hex 48`). Server refuses to boot in production if omitted or too short.
- `MONGODB_URI` — MongoDB Atlas SRV connection string (`mongodb+srv://<user>:<pass>@.../?retryWrites=true&w=majority`).

### Safaricom Daraja M-Pesa API
- `MPESA_ENV=production` (`sandbox` for testing)
- `MPESA_CONSUMER_KEY` / `MPESA_CONSUMER_SECRET`
- `MPESA_SHORTCODE` — Institutional PayBill / Till number
- `MPESA_PASSKEY` — Lipa na M-Pesa Online Passkey
- `MPESA_CALLBACK_URL` — Public HTTPS callback endpoint (`https://erp.vatc.ac.ke/api/payments/mpesa-callback`)
- `MPESA_CALLBACK_SECRET` — Shared webhook header (`x-mpesa-signature` / `x-callback-secret` / `?secret=`)

### Communications & Gemini AI (Optional)
- `AT_ENV=production`, `AT_USERNAME`, `AT_API_KEY`, `AT_SENDER_ID=VATC` (Africa's Talking SMS)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM=noreply@vatc.ac.ke` (Institutional email)
- `GEMINI_API_KEY` — Enables AI Study Advisor, Dropout Predictor, and SCA Cupping advisory notes (`/api/ai/*`)

---

## 2. Build, Test, and Start Commands

```bash
# 1. Install dependencies
npm install

# 2. TypeScript verification
npm run lint

# 3. Run automated backend & accounting tests (Vitest + Supertest)
npm test

# 4. Build Vite frontend + ESBuild server bundle (dist/server.cjs)
npm run build

# 5. Start production server on port 3000
npm start
```

---

## 3. Database Migration & Initial Accounts

- Legacy single-blob records (`vbit_global_dataset` or `vbit_database_store.json`) are migrated automatically on first startup into normalized collections without losing student, ledger, or cupping history.
- Default seeded login accounts use `@vatc.ac.ke` (and legacy `@vbit.ac.ke` aliases) with `bcryptjs` hashed passwords (`password123`). **Change all seeded passwords immediately after first production login.**
- Public registration (`/api/auth/register`) is restricted to `Student`, `Parent / Guardian`, and `Guest`. Privileged roles (`Super Admin`, `Principal`, `Finance Officer`, etc.) must be created by an authenticated `Super Admin` or `ICT Administrator`.

---

## 4. Backups, DPA 2019 Compliance & Monitoring

- **CLI Backup:** Run `npx tsx scripts/backup-db.ts` to write a timestamped snapshot into `backups/` (passwords excluded).
- **In-App Backup:** Authenticated `Super Admin` / `ICT Administrator` users can export a full JSON snapshot from **Audit & Settings** or the Admin Dashboard (`GET /api/operations/admin/backup`).
- **Kenya Data Protection Act (2019):**
  - Consent timestamps stored on accounts (`consentGiven`, `consentAt`).
  - Subject Data Export (`GET /api/students/:id/export-data`) and Anonymization (`POST /api/students/:id/anonymize`) preserve financial audit trails while clearing personal identifiers.
- **Health Check:** `GET /api/health` returns database connectivity, AI availability, and server timestamp for uptime probes.
