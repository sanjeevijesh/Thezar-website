# THEZAR - Multi-District Talent Competition Management Platform
## Master System Architecture & Technical Design Document

**Document Version:** 1.0.0  
**Domain:** thezarevents.com  
**Geographic Scope:** All 38 Districts of Tamil Nadu, India  
**Initial Pilot:** Tirunelveli District Cooking Competition  
**Grand Finale:** Chennai  

---

## 1. Executive Summary & Vision

THEZAR is an enterprise-grade digital ecosystem built to discover, nurture, evaluate, and showcase grassroots talent across Tamil Nadu's 38 administrative districts. Unlike superficial registration landing pages, Thezar manages the end-to-end competition lifecycle:
1. Public category and district-level discovery & promotion
2. Contestant authentication & multi-step registration with dynamic category-specific fields
3. Decentralized application verification by assigned District Coordinators
4. Automated unique contestant ID generation (`THZ-{SEASON}-{DISTRICT_CODE}-{COUNTER}`)
5. Digital QR passes with cryptographic signature verification
6. Event scheduling, venue management & time-slot assignment
7. Live Event Control Room & on-site QR/manual attendance scanning
8. Multi-judge digital scorecards with weighted criteria & submission locking
9. Provisional score aggregation, tie-breaking algorithms, and advancement pipelines
10. Strict multi-level result approval workflows before publication
11. Public leaderboards & verified digital winner certificates with verification QR codes
12. Multi-channel notifications (SMS OTP, WhatsApp Business, Email, In-App)
13. Historical records, audit trails, and multi-season management

---

## 2. System Architecture & Topology

The platform follows a **Modular Monolith** pattern organized as a TypeScript Monorepo, split cleanly across three deployment platforms:

```mermaid
graph TB
    subgraph Client Layer [Vercel Edge / CDN]
        Web[Next.js 15 App Router Frontend]
        subgraph Route Groups
            Pub["(public): Landing, Districts, Categories, Leaderboard"]
            Auth["(auth): Contestant & Staff Login / OTP"]
            ContestantApp["/contestant: Dashboard, QR Pass, Schedule, Status"]
            AdminApp["/admin: Central Management, Rules, Master Config"]
            OpsApp["/operations: District Coordinator, Check-in, Control Room"]
            JudgeApp["/judge: Scorecards, Assigned Contestant Evaluations"]
        end
    end

    subgraph API & Compute Layer [Render Web Services & Workers]
        API["Node.js / Express REST API /api/v1"]
        Worker["Render Background Worker (Cron, Outbox Queue, PDF, Bulk Notifications)"]
    end

    subgraph Data & Services Layer [Supabase Managed Cloud]
        DB[(PostgreSQL 16: Relational Database + RLS)]
        SupaAuth[Supabase Auth: Phone OTP, Session Tokens]
        Storage[Supabase Storage: Private Documents & Public Media]
        Realtime[Supabase Realtime: Event Status, Attendance, Notifications]
    end

    Web -->|HTTPS REST| API
    Web -->|Auth Session & Direct Public Reads| SupaAuth
    Web -->|Authorized Live Subscriptions| Realtime
    API -->|Service Role / User JWT Scope| DB
    API -->|Signed URLs| Storage
    Worker -->|Job Processing & Outbox Loop| DB
    Worker -->|Send Notifications / Render PDFs| DB
```

---

## 3. Deployment & Physical Infrastructure

| Component | Target Platform | Runtime / Stack | Primary Responsibilities |
| :--- | :--- | :--- | :--- |
| **Frontend** (`apps/web`) | **Vercel** | Next.js (App Router), React, Tailwind CSS, shadcn/ui, TanStack Query | Public portal, contestant portal, admin dashboards, judge scorecards, operator control rooms. Edge SSR & SSG. |
| **Backend API** (`apps/api`) | **Render Web Service** | Node.js, TypeScript, Express/REST, Prisma/PostgreSQL Client | Core business logic, RBAC & district authorization enforcement, score calculation, result locking, QR validation. Listens on `0.0.0.0:$PORT`. |
| **Background Worker** (`apps/worker`) | **Render Background Worker** | Node.js, TypeScript, PostgreSQL Outbox processor | Notification dispatching (Email/SMS/WhatsApp), asynchronous PDF acknowledgement/certificate rendering, audit log rollup, scheduled reminders. |
| **Database & Auth** | **Supabase** | PostgreSQL 16, Supabase Auth, Supabase Storage, Supabase Realtime | Central relational data store, strict Row-Level Security (RLS), multi-bucket storage, real-time channels for control room. |

---

## 4. Key Security Boundaries & Guardrails

1. **Dual-Layer Authorization:**
   - **Database Layer (RLS):** Supabase Row-Level Security guarantees that authenticated tokens can never query records outside their permitted roles and district assignments.
   - **API Layer (RBAC Middleware):** The API verifies JWT claims and queries `user_roles` and `district_assignments` before any mutating or privileged operation.
2. **Zero-Trust Client Access:**
   - Client applications only possess `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
   - The backend holds `SUPABASE_SECRET_KEY` (service-role), and must independently verify the caller's role before performing any operation.
3. **Storage Isolation:**
   - `contestant-documents` (Aadhaar/identity proofs, raw audition submissions) are stored in private buckets accessible only via time-limited signed URLs generated by the API for authorized reviewers.
   - `public-assets` (banners, logos, approved press releases, published gallery media) reside in a public CDN-cached bucket.
4. **QR Code Security:**
   - QR passes do **not** encode plain personal identifying information (PII). Instead, they encode an HMAC-SHA256 signed, tamper-proof, non-guessable token:
     `token = sign({ contestant_id, event_id, issued_at }, SECRET)`
   - The check-in scanner transmits this token to `/api/v1/attendance/check-in` for server-side verification against event status, district registration, and duplicate check-in rules.
5. **Scorecard Integrity & Immutability:**
   - When a judge submits a scorecard, it is timestamped, cryptographically checksummed, and locked (`status = 'submitted'`).
   - Judges cannot modify submitted scorecards or access fellow judges' entries.
   - Any score correction requires Central Admin authorization with a mandatory logged reason in `audit_logs`.

---

## 5. Architectural Communication Patterns

1. **Contestant Registration Flow:**
   - Contestant enters details in multi-step wizard $\rightarrow$ Client validates via Zod $\rightarrow$ POST to API `/api/v1/registrations` $\rightarrow$ API initiates database transaction $\rightarrow$ Atomic counter lock generates `THZ-2026-TVL-00001` $\rightarrow$ Inserts registration and enqueues welcome notification in `notification_jobs`.
2. **Live Event Control Room:**
   - Check-in staff scans contestant QR code $\rightarrow$ API updates `attendance` table $\rightarrow$ Supabase Realtime triggers broadcast on channel `event:{event_id}` $\rightarrow$ Event Manager Control Room UI updates check-in count and candidate queue instantly without polling.
3. **Score Submission to Leaderboard:**
   - Judge submits score items $\rightarrow$ API validates ranges (0-100) and computes weighted total $\rightarrow$ Stores in `evaluations` & `score_items` $\rightarrow$ When round closes, API calculates aggregate scores $\rightarrow$ Saves provisional results $\rightarrow$ Authorized Approver reviews & locks $\rightarrow$ Admin publishes $\rightarrow$ Snapshot written to `leaderboard_snapshots` $\rightarrow$ Leaderboard becomes publicly viewable.

