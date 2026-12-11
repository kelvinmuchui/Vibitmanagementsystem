# VATC Enterprise ERP Transformation — Codebase Audit & Development Roadmap

**Institution:** Vibit Agricultural Training College (VATC)  
**Document Version:** 1.0  
**Scope:** Complete architectural, functional, security, database, finance, academic, and operational audit + 10-phase transformation roadmap.

---

## 1. Executive Summary

The existing VATC platform already implements a rich feature surface across 13 institutional modules (`Dashboard`, `Student Information System`, `Admissions`, `Coffee & Agribusiness`, `Academic & CBET`, `LMS`, `Examinations`, `Attendance`, `Finance & M-Pesa`, `HR, Library & Inventory`, `CRM & Communications`, `AI Studio Hub`, and `Audit & Settings`), supporting 23 institutional roles and Kenya TVET/CBET workflows alongside specialized Coffee Agronomy, Nursery, Wet/Dry Milling, and SCA 100-Point Cupping operations.

However, the current implementation behaves like an early prototype in three critical areas:
1. **Whole-Dataset Synchronization & Schema Truncation:** A 400ms client timer posts the entire application state to `/api/data/sync` (`vbit_global_dataset`), while `appDataSchema` in `server.ts` omits `vbitCourses`, `teachers`, `courseNotes`, `courseAssessments`, and `financeData`, causing Mongoose `strict: true` to silently discard them on MongoDB Atlas writes. Finance sub-modules (`BankingAndGeneralLedger`, `PettyCashModule`) overwrite the same `vbit_finance_master` blob with partial payloads, wiping each other's records.
2. **Authentication, RBAC & Secret Hygiene:** Passwords are stored and compared in plaintext (`server.ts`), tokens are unsigned strings (`vbit-token-mongo-...`), endpoints lack authentication/RBAC middleware, `Navbar.tsx` allows unauthenticated/client-side switching to `Super Admin`/`Principal`, and `.env.example` contains a specific personal Atlas cluster string.
3. **Disconnected & Hardcoded Sub-Modules:** `FinancialReports.tsx` uses hardcoded `baseCoA` balances, `FinanceMPesaModule.tsx` renders static Cash Flow and Inventory Valuation tables, `AssetDepreciationCalculator.tsx` and `HRLibraryInventoryModule.tsx` rely on local/component-only state, M-Pesa STK and Africa's Talking SMS are simulated, and `AIStudioHubModule.tsx` posts to `/api/ai/predict-risk` while the server exposes `/api/ai/predict-dropout`.

This roadmap preserves every existing working module, institutional role, and VATC visual identity while systematically re-engineering persistence, security, accounting integrity, external integrations, and automated testing across 10 incremental phases.

---

## 2. Complete Codebase Audit Findings

### 2.1 Features That Work Correctly
- **23-Role RBAC/ABAC Matrix (`src/utils/rbacAbacMatrix.ts`):** Comprehensive permission matrix covering `Super Admin` through `Guest` with 13 granular actions (`canView`, `canEdit`, `canDelete`, `canExport`, `canApprove`, `canReject`, `canPublish`, `canArchive`, `canRestore`, `canPrint`, `canDownload`, `canAssign`, `canGenerateReports`) plus `ABACEvaluator` helpers.
- **Core UI & Navigation Shell (`src/App.tsx`, `Sidebar.tsx`, `Navbar.tsx`):** Clean dark/light mode, command palette (`Ctrl/Cmd+K`), notification drawer, and VATC color palette (`#4A2C11`, amber, emerald).
- **Coffee & Agribusiness Domain Logic (`CoffeeAgriModule.tsx`):** SCA 100-point sensory cupping calculator, coffee nursery batch tracking, and farm plot telemetry capture.
- **Asset Depreciation Engine (`AssetDepreciationCalculator.tsx`):** Accurate Straight-Line, 150% Declining Balance, and 200% Double-Declining Balance mathematical schedules.
- **QR Attendance Scanning (`AttendanceModule.tsx`):** Functional QR scanner (`html5-qrcode`) and QR badge generation (`qrcode.react`).
- **PDF & CSV Exports (`financialPdfExporter.ts`, `jsPDF`):** Branded VATC financial statement PDF generation.

### 2.2 Features That Work Partially
- **User-Scoped Document Middleware (`src/utils/mongoMiddleware.ts`):** Enforces `user_id` scoping when connected, but `authSessionScopeMiddleware` relies on unverified request headers (`x-user-id`, `x-user-role`) instead of cryptographically verified session tokens, and falls back to volatile RAM (`inMemoryScopedDocuments`).
- **Student & Lecturer Persistence (`AppContext.tsx`, `server.ts`):** `/api/students` and `/api/teachers` work for immediate append, but `updateStudent` / `updateTeacherCourses` / `assignStudentCourse` lack dedicated endpoints and rely on the global 400ms blob sync.
- **Banking & General Ledger (`BankingAndGeneralLedger.tsx`):** Interactive journal posting updates CoA balances in React/`localStorage`, but does not use integer/decimal-safe math, lacks draft/posted/reversed/voided workflow states, and is disconnected from student billing, petty cash, supplier bills, and fixed assets.
- **Admissions (`AdmissionsModule.tsx`):** Captures applications and approves status in UI state, but lacks automatic student conversion, duplicate national ID checks, and server-side workflow enforcement.

### 2.3 Features Disconnected From the Backend
- **Asset Depreciation Calculator (`AssetDepreciationCalculator.tsx`):** Operates purely on `INITIAL_ASSETS` in React state; assets do not persist to DB or post monthly depreciation journals.
- **HR Payroll, Leave & Appraisals (`HRLibraryInventoryModule.tsx`):** Uses `localStorage` (`vbit_staff_list`) and hardcoded `leaveRequests`; references non-existent `AppContext` keys (`staffMembers`, `libraryBooks`, `hostelRooms`, `inventoryItems`).
- **Purchases/Supplier Bills, Budgets & KRA Tax (`FinanceMPesaModule.tsx`):** Stored in local component state rather than normalized backend collections and ledger postings.
- **Audit Logs & Settings (`AuditSettingsModule.tsx`):** Audit logs only append client-side and do not record sensitive server-side actions (login failures, role changes, financial reversals, deletions).
- **AI Dropout Risk Predictor (`AIStudioHubModule.tsx`):** Calls `/api/ai/predict-risk`, which returns 404 because `server.ts` implements `/api/ai/predict-dropout`.

### 2.4 Features Using Mock or Hardcoded Data
- **Financial Reports (`FinancialReports.tsx`):** Uses hardcoded `baseCoA` balances (`kcbBank: 14200000`, `ppeOriginalCost: 28500000`, etc.) and `DEFAULT_JOURNAL_ENTRIES` when no live ledger entries are supplied.
- **Cash Flow & Inventory Valuation (`FinanceMPesaModule.tsx`):** Renders static tables (`KES 22,650,000` cash balance; `KES 5,500,000` inventory stock) unrelated to live bank accounts, transactions, or farm/inventory stock.
- **Role Dashboards (`DashboardModule.tsx`, `SuperAdminDashboard.tsx`, `PrincipalDashboard.tsx`, `LecturerDashboard.tsx`):** Combine live entity counts with hardcoded chart series (`revenueTrendData`, `departmentPerformance`) and sample schedules/tasks.
- **M-Pesa STK Push (`/api/payments/mpesa-stk`):** Generates random `QK...` receipt numbers immediately upon request without Safaricom Daraja OAuth/callback verification.
- **CRM Bulk SMS (`CRMCommunicationModule.tsx`):** Simulates Africa's Talking dispatch via `setTimeout` without an HTTP gateway or persistent delivery log.

### 2.5 Security Vulnerabilities (Critical)
1. **Plaintext Passwords (`server.ts:652, 731`):** Passwords stored and compared directly without hashing.
2. **Forged / Unsigned Tokens & Unauthenticated APIs:** Tokens (`vbit-token-mongo-...`) are not verified by middleware; `/api/data/sync`, `/api/students`, `/api/teachers`, `/api/finance/*`, `/api/seed`, `/api/clear-all-data`, and `/api/ai/*` are completely unauthenticated.
3. **Client-Side Privilege Escalation (`Navbar.tsx`, `AppContext.tsx`):** Unauthenticated users start in `Principal` view and can switch to `Super Admin` from a dropdown; backend trusts `x-user-role` header.
4. **Credential / Cluster Leak in `.env.example`:** Line 12 exposes a specific MongoDB Atlas username and cluster hostname (`muchuikelvin423_db_user@...cluster0.zwwpjwy.mongodb.net/`).
5. **Unsafe Print Window HTML (`src/utils/exportUtils.ts`):** Uses `window.open` + `document.write` with unescaped string interpolation and violates iframe constraints.
6. **Public Destructive Routes:** `GET/POST /api/seed` and `POST /api/clear-all-data` can wipe or reset the entire database without authentication or confirmation tokens.
7. **Missing Rate Limiting, CORS Policy & Helmet Headers:** Auth, AI, and webhook routes have no brute-force protection or security headers.

### 2.6 Data Persistence Problems
- **Mongoose `strict: true` Silent Drops:** `appDataSchema` drops `vbitCourses`, `teachers`, `courseNotes`, `courseAssessments`, and `financeData` when persisting to MongoDB Atlas.
- **400ms Full-Dataset Sync (`AppContext.tsx:256`):** Race conditions and last-write-wins overwrites when multiple users or tabs edit different modules simultaneously.
- **Finance Master Overwrite Collision:** `PettyCashModule.tsx` posts `{ pettyVouchers, pettyReplenishments, totalFloat }` to `/api/finance/sync`, overwriting `bankAccounts`, `ledgerAccounts`, and `transactions` saved by `BankingAndGeneralLedger.tsx`.
- **Volatile RAM Stores:** `inMemoryUsers` (newly registered users), `inMemoryFinanceMaster`, `inMemoryFinanceData`, and `inMemoryScopedDocuments` vanish on server restart when MongoDB is unavailable.
- **Base64 Image Bloat:** Student passport photos stored inline as Data URLs inside the `students` JSON document inflate payload sizes and degrade query performance.

### 2.7 Duplicate Business Logic
- Separate Chart of Accounts definitions exist in `serverSeedData.ts`, `BankingAndGeneralLedger.tsx`, and `FinancialReports.tsx` with mismatched account codes (`1010` vs `1120` for bank; `1200` vs `1130` for student receivables; `4010` vs `4100` for tuition revenue).
- Duplicate mock/seed data across `src/data/mockData.ts` and `serverSeedData.ts`.
- Duplicate PDF/CSV export routines across `exportUtils.ts`, `financialPdfExporter.ts`, `FinancialReports.tsx`, and `PettyCashModule.tsx`.

### 2.8 Performance Bottlenecks
- Loading the entire institutional dataset (`GET /api/data/sync`) and re-uploading it every 400ms on any UI state change.
- Lack of server-side pagination, filtering, and MongoDB indexes on students, invoices, transactions, attendance, and journal lines.
- Oversized monolithic components (`FinanceMPesaModule.tsx` is 4,435 lines; `server.ts` is 1,214 lines) hindering maintainability and code-splitting.

### 2.9 UI Inconsistencies
- Mixed institution references: **Vibit Agricultural Training College (VATC)** in `metadata.json`/`Sidebar.tsx` vs `VIBIT Management system` in `index.html`, `@vbit.ac.ke` emails, `VBIT/` prefixes in registration numbers, asset tags, and AI prompts.
- Unwired `localStorage` vs DB indicators and browser `alert()` / `window.confirm()` calls (`CRMCommunicationModule.tsx`, `PettyCashModule.tsx`, `exportUtils.ts`).
- `HRLibraryInventoryModule.tsx` references undefined context properties.

### 2.10 Missing Production Requirements
- Zero automated unit or integration tests (`vitest` / `supertest`).
- No database migration script from legacy `vbit_global_dataset` / `vbit_database_store.json` to normalized collections.
- No safelist file upload/storage service for student passport photos and LMS materials.
- No Kenya Data Protection Act (2019) consent/retention/audit/export controls or backup/restore runbook.
- Outdated Gemini model reference (`gemini-3.6-flash` on `@google/genai ^2.4.0` instead of current `@google/genai` + `gemini-4-hydrogen`).

---

## 3. Dependency Graph & Priorities

| Priority | Phase | Dependency | Key Outcome |
| :--- | :--- | :--- | :--- |
| **P0 (Critical)** | Phase 1: Security & DB Integrity | None | Clean `.env.example`, remove plaintext passwords, fix schema drops, lock dangerous routes |
| **P0 (Critical)** | Phase 2: Auth & 23-Role RBAC/ABAC | Phase 1 | `bcryptjs` hashing, HMAC-signed Bearer tokens, server-side RBAC/ABAC, rate limits, audit logs |
| **P0 (Critical)** | Phase 3: Modular Collections & CRUD APIs | Phases 1–2 | Normalized MongoDB models + atomic disk persistence fallback, paginated CRUD, migration from legacy store |
| **P1 (High)** | Phase 5: Centralized Double-Entry Accounting | Phase 3 | Unified CoA, integer-cents ledger engine, draft/posted/reversed/voided states, live Balance Sheet/P&L/Cash Flow |
| **P1 (High)** | Phase 4: Student, Admissions, CBET & LMS | Phases 2–3 | Duplicate detection, `VATC/` reg format, file/photo uploads, course-scoped LMS & CBET reassessment |
| **P1 (High)** | Phase 6: Safaricom Daraja M-Pesa Integration | Phases 3, 5 | OAuth, STK Push, idempotent callback webhook, reconciliation; never mark paid on STK initiation |
| **P2 (Medium)** | Phase 7: HR, Payroll, Assets & Agribusiness | Phases 3, 5 | Persistent staff/payroll/leave, inventory valuation linked to ledger, fixed assets depreciation, SCA cupping |
| **P2 (Medium)** | Phase 8: Gemini AI & Real Communications | Phases 2–3 | Fix `/api/ai/predict-dropout`, upgrade `@google/genai` (`gemini-4-hydrogen`), Africa's Talking SMS & SMTP email |
| **P3 (Polish)** | Phase 9: UI/UX Consistency & VATC Branding | Phases 3–8 | Unify VATC branding, replace `alert`/`window.open`, add pagination/skeletons/empty states |
| **P0 (Gate)** | Phase 10: Automated Tests, DPA 2019 & Deploy | All | `vitest` + `supertest` suite, `tsc --noEmit`, `vite build`, backup scripts, `DEPLOYMENT.md` |

---

## 4. Phased Implementation Milestones

### Phase 1: Critical Security & Database Integrity Fixes
- Scrub `.env.example` of personal Atlas credentials and document Daraja, Africa's Talking, SMTP, and storage env vars.
- Lock `/api/seed` and `/api/clear-all-data` behind `Super Admin` authentication + explicit confirmation token (`NODE_ENV !== 'production'` guard for destructive resets).
- Add security headers (`helmet`), strict CORS, input validation (`zod`), and eliminate `window.open`/`document.write` XSS vectors in `exportUtils.ts`.

### Phase 2: Authentication & 23-Role RBAC/ABAC Enforcement
- Implement `bcryptjs` password hashing, timing-safe token verification (HMAC-SHA256 JWT-style signed Bearer tokens stored in client memory/session), refresh/revocation registry, account lockout/rate limiting, and password reset flow.
- Enforce `ROLE_PERMISSION_MATRIX` and `ABACEvaluator` on every backend route via centralized `requireAuth` and `requirePermission(module, action)` middleware.
- Remove client-side privilege escalation in `Navbar.tsx` and `AppContext.tsx` (only authenticated `Super Admin` users can preview another perspective, without mutating backend authority).
- Persist server-side `AuditLog` entries for auth events, role actions, financial postings/reversals, and record mutations.

### Phase 3: Replace Whole-Dataset Sync With Modular Collections & APIs
- Refactor `/server.ts` into `/server/config`, `/server/models`, `/server/middleware`, `/server/services`, and `/server/modules/*`.
- Define normalized Mongoose models with indexes, references, and timestamps (`User`, `RolePermission`, `Student`, `Admission`, `Department`, `Course`, `Unit`, `Teacher`, `CohortEnrollment`, `Timetable`, `Attendance`, `ExamResult`, `FeeStructure`, `FeeInvoice`, `PaymentTransaction`, `ChartOfAccount`, `JournalEntry`, `BankAccount`, `BankReconciliation`, `PettyCashVoucher`, `PettyCashReplenishment`, `SupplierBill`, `BudgetAllocation`, `TaxFiling`, `PayrollRecord`, `LeaveRequest`, `InventoryItem`, `LibraryBook`, `LibraryBorrowing`, `HostelRoom`, `FixedAsset`, `CoffeeNurseryBatch`, `AgriFarmRecord`, `CuppingRecord`, `Notification`, `MessageLog`, `AuditLog`, `StoredDocument`).
- Implement a resilient persistent store adapter (`server/services/persistenceAdapter.ts`) that uses MongoDB Atlas (with Mongoose transactions when replica set is active) when `MONGODB_URI` is connected, and an atomic JSON-collection store on disk (`vatc_collections_db.json`) when running offline/without Atlas—plus automatic one-time migration from `vbit_database_store.json`.
- Remove the 400ms full-dataset auto-POST from `AppContext.tsx` and replace with targeted CRUD API calls and optimistic/refetched state.

### Phase 4: Student Lifecycle, Admissions, Academic & CBET Integration
- Enforce duplicate detection (National ID, email, regNo) and `VATC/<COURSE>/<YEAR>/<SEQ>` registration numbering.
- Replace inline Base64 student photos with `/api/documents/upload` storing validated image/PDF files under `/uploads` with path-traversal protection and DB metadata.
- Wire Admissions approval -> Student enrollment -> Fee invoice creation -> Cohort/Unit enrollment -> LMS course-scoped access -> CBET 30/40/30 grading + NYC reassessment workflow.

### Phase 5: Centralized Double-Entry Accounting & Integrated Finance
- Build `server/services/accountingService.ts` using integer-cents (`money.ts`) arithmetic.
- Standardize unified Chart of Accounts (merging `1010/1120` etc. seamlessly with backward-compatible lookup aliases) across all finance widgets.
- Enforce `debitTotalCents === creditTotalCents`, unique transaction references, `draft` | `posted` | `reversed` | `voided` states, and immutable posted journals (reversal entries only).
- Connect Student Invoices, Fee Payments, Banking & General Ledger, Petty Cash Vouchers & Replenishments, Supplier Bills, Fixed Asset Depreciation, Inventory Valuation, KRA VAT/WHT Schedules, Budget vs Actual Variance, Trial Balance, P&L, Balance Sheet, and Cash Flow Statement to the single live ledger API (`/api/finance/*`).

### Phase 6: Safaricom Daraja M-Pesa Integration
- Implement `server/modules/mpesa/` with Daraja OAuth token caching, STK Push (`/api/payments/mpesa-stk`), STK Query, and Callback Webhook (`/api/payments/mpesa-callback`) with idempotency keys (`CheckoutRequestID` + `MpesaReceiptNumber`).
- Record initiated STK requests as `Pending`—only confirmed Daraja callbacks (or explicit authorized Sandbox Callback Simulator in non-production) mark the payment `Completed`, update student/invoice balances, and post the balanced double-entry journal (`Dr Bank/M-Pesa Float`, `Cr Student Fee Debtors`).

### Phase 7: HR, Payroll, Inventory, Library, Infrastructure & Coffee/Agribusiness
- Persist HR staff, Kenya statutory payroll (PAYE, NSSF, SHIF, Housing Levy) posting salary & statutory payable journals, leave approvals, library book borrowing/returns, hostel room allocations, inventory stock movements, and fixed assets.
- Persist Coffee Nursery batches, Farm records, and SCA 100-point Cupping scorecards to dedicated APIs while keeping AI cupping feedback strictly advisory.

### Phase 8: Gemini AI & Real Communications
- Upgrade `@google/genai` and standardize on `model: "gemini-4-hydrogen"` across `/api/ai/chat`, `/api/ai/analyze-cupping`, and `/api/ai/predict-dropout` (with `/api/ai/predict-risk` alias for backwards compatibility), protected by auth & rate limiting.
- Wire `CRMCommunicationModule` to `/api/communications/sms` and `/api/communications/email` supporting Africa's Talking REST API and SMTP/Nodemailer-compatible HTTP/SMTP dispatch with persisted delivery logs and clear configuration status when external credentials are absent.

### Phase 9: UI/UX Polish & Consistent VATC Branding
- Update `index.html`, page titles, email placeholders (`@vatc.ac.ke`), registration prefixes, and module headers to **Vibit Agricultural Training College (VATC)** while preserving `#4A2C11`, amber, and emerald palette.
- Replace browser `alert()` / `window.confirm()` / `window.open()` with clean in-app modals, inline notifications, and `jsPDF` exports; add loading states, empty states, search, and pagination.

### Phase 10: Automated Testing, DPA 2019 Compliance & Deployment Readiness
- Add `vitest` + `supertest` test suites covering auth, 23-role RBAC/ABAC, double-entry accounting invariants, concurrent/idempotent M-Pesa callbacks, student duplicates, and CBET calculations.
- Add Kenya Data Protection Act (2019) data export/anonymization endpoints, backup/restore CLI scripts, and `DEPLOYMENT.md`.
- Verify zero TypeScript lint errors (`npm run lint`), passing test suite (`npm test`), and clean production bundle (`npm run build`).

---

## 5. Transformation Execution Status (Completed)

- [x] **Phase 1 & 2 (Security & Auth):** Scrubbed `.env.example`, implemented `bcryptjs` hashing, HMAC-SHA256 Bearer JWTs with token revocation and brute-force lockout, Helmet/CORS/rate limiting, and server-side 23-role RBAC + ABAC middleware.
- [x] **Phase 3 (Normalized Collections & Modular Backend):** Replaced 400ms `vbit_global_dataset` sync with 41 normalized Mongoose/disk collections (`server/models/mongooseModels.ts`, `server/services/persistenceAdapter.ts`) and modular `/api/*` routers.
- [x] **Phase 4 (Students, Admissions, CBET & LMS):** Added duplicate detection, `VATC/` numbering, validated document/photo uploads (`/api/documents/upload`), course-scoped LMS access, and configurable 100-weight CBET grading + transcript GPA.
- [x] **Phase 5 (Centralized Double-Entry Accounting):** Built integer-cents `accountingService.ts` + unified Chart of Accounts linking all 15 finance tabs (Fee Billing, Financial Analytics, P&L, Balance Sheet, Cash Flow, General Journal, Trial Balance, Bank Reconciliation, Banking & GL, Petty Cash, Purchases, Inventory Valuation, Asset Depreciation, KRA Tax, Budget Variance).
- [x] **Phase 6 (Safaricom Daraja M-Pesa):** Implemented `Pending` STK initiation + idempotent callback webhook (`/api/payments/mpesa-callback`) + sandbox confirmation flow updating receivables & double-entry GL.
- [x] **Phase 7, 8 & 9 (HR/Payroll, Ops, AI, Comms & VATC Branding):** Connected HR payroll (PAYE/NSSF/SHIF/Housing Levy), leave, library, hostels, inventory, Coffee/SCA cupping, Gemini AI endpoints, SMS/Email gateways, and standardized **Vibit Agricultural Training College (VATC)** branding without `window.alert`/`window.open`/`localStorage` data leakage.
- [x] **Phase 10 (Tests & Deployment):** Added `server/tests/erp.test.ts` (`vitest` + `supertest`), `scripts/backup-db.ts`, and `DEPLOYMENT.md`.

