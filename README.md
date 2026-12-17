# THEZAR Events — Enterprise Multi-Event & Multi-District Platform

**THEZAR Events** is the permanent, database-driven multi-event management, visual CMS, registration form builder, ticketing, Razorpay payment, digital QR pass, advertisement campaign, media library, and role-based administration platform for **THEZAR** (`Tirunelveli 627001, Tamil Nadu`).

**Cake Thiruvila** (`cake-thiruvila`, Kovilpatti / Thoothukudi, `₹100` competition registration fee) has been migrated into this architecture as an individual managed event rather than the platform-wide identity.

---

## Brand Identity & Design System

- **Organization**: THEZAR (`THEZAR Events`)
- **Logo**: `apps/web/public/logo.png`
- **Official Contact**: `+91 99447 04699` | `thezarevents@gmail.com`
- **Secretariat**: Tirunelveli 627001, Tamil Nadu
- **Technology Partner Credit**: Powered by Kaira Technologies
- **Color Palette**: Deep Burgundy `#65000B`, Royal Red `#B50918`, Metallic Gold `#D4A33D`, Warm Ivory `#F8F5EF`, Charcoal `#292929`
- **Typography**: `Plus Jakarta Sans`, `Inter`, and `Noto Sans Tamil`

---

## Technology Stack & Monorepo Layout

- **Frontend / Backend**: Next.js 15 App Router, React 19, TypeScript, Tailwind CSS (`apps/web`)
- **Database & Storage**: Supabase PostgreSQL (`supabase/migrations/001` through `006`) + Supabase Storage (`thezar-media`)
- **Payments**: Razorpay Checkout + HMAC signature verification + idempotent webhook handler (`/api/payments/webhook`)
- **Authentication**:
  - **Participants**: Mobile OTP via MSG91 or Twilio (`/api/auth/send-otp`, `/api/auth/verify-otp`) + signed `HttpOnly` session cookies backed by `token_version`
  - **Administrators (`SUPER_ADMIN`, `DISTRICT_ADMIN`)**: Individual email + `scrypt` password + optional RFC 6238 TOTP 2FA (`/api/auth/admin-login`, `/api/auth/admin-bootstrap`)
- **Monorepo Packages**:
  - `apps/web` — Public portal, event microsites, participant portal, Super Admin & District Admin consoles, Next.js API routes
  - `packages/shared` — Shared Tamil Nadu district constants and domain helpers
  - `packages/validation` — Shared Zod validation schemas
  - `supabase/migrations` — Incremental PostgreSQL schema, RPC functions, and RLS policies
  - `supabase/seed_multi_event_platform.sql` — Multi-district, multi-category, Cake Thiruvila migration, and CMS baseline seed

---

## Key Routes

### Public & Event Microsites
- `/` — Dynamic CMS-driven THEZAR Events homepage
- `/events` — Filterable multi-event discovery directory (district, category, free/paid, search)
- `/events/[slug]` — Individual dynamic event microsite (hero, countdown, schedule, categories, tickets, rules, FAQ, gallery, venue)
- `/events/[slug]/register` — Dynamic schema-driven multi-step event registration & payment wizard
- `/events/[slug]/tickets` — Atomic ticket inventory reservation & Razorpay checkout
- `/districts` & `/districts/[slug]` — District directory and district-scoped event listings
- `/categories` & `/categories/[slug]` — Event category discovery
- `/contestant/register` — Multi-event registration hub (defaults cleanly without forcing Kovilpatti/Thoothukudi globally)
- `/[cmsSlug]` — Custom CMS pages created from the admin console

### Participant Portal (`/dashboard/*`)
- `/login` — Mobile OTP login
- `/dashboard` — Centralized participant overview across all registered events
- `/dashboard/events`, `/dashboard/registrations`, `/dashboard/tickets`, `/dashboard/pass`, `/dashboard/payments`, `/dashboard/favourites`, `/dashboard/certificates`, `/dashboard/notifications`, `/dashboard/profile`, `/dashboard/support`

### Administration Consoles (`/admin/*`)
- `/admin/login` — Individual administrator sign-in & one-time Super Admin bootstrap
- `/admin/dashboard` — Role-scoped KPI analytics (`SUPER_ADMIN` or `DISTRICT_ADMIN`)
- `/admin/districts` — District management (Super Admin)
- `/admin/admins` — District Admin onboarding, district/event assignment, granular permissions, and session revocation (Super Admin)
- `/admin/events`, `/admin/events/new`, `/admin/events/[eventId]/edit` — Multi-tab event builder & approval workflow
- `/admin/forms` — Drag/reorder dynamic registration form builder
- `/admin/tickets` — Ticket tiers, capacity, discounts & sales windows
- `/admin/cms/*` — Visual homepage, custom pages, navigation, footer & site settings CMS (Super Admin)
- `/admin/advertisements/*` — Banners, popups, sticky bars, countdown strips, scheduling & CTR analytics
- `/admin/media` — Central Supabase Storage asset library
- `/admin/scanner`, `/admin/attendance`, `/admin/participants`, `/admin/payments`, `/admin/notifications`, `/admin/reports`, `/admin/audit-logs`, `/admin/settings`

---

## Local Development Setup

1. Install workspace dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables:
   ```bash
   copy apps\web\.env.example apps\web\.env.local
   ```
3. Configure `apps/web/.env.local` (leave Supabase unset only for local development fixture `.thezar-dev-fixture.json`; **production requires Supabase and refuses local fallback with HTTP 503**).
4. Start the web server:
   ```bash
   npm run dev:web
   ```
5. Run typecheck, lint, tests, and production build:
   ```bash
   npx tsc -p apps/web/tsconfig.json --noEmit
   npm run lint
   npm test
   npm run build:web
   ```

---

## Additional Documentation

- **[Non-Technical Administrator User Guide](docs/ADMIN_USER_GUIDE.md)** — Step-by-step instructions for Super Admins and District Admins.
- **[Production Deployment & Migration Guide](docs/PRODUCTION_DEPLOYMENT_AND_MIGRATION.md)** — Database migrations (`005`, `006`, seed), backup/validation/rollback, Super Admin bootstrap, Razorpay & SMS configuration, and Vercel checklist.
