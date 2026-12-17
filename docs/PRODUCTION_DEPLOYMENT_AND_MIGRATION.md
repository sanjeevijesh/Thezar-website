# THEZAR Events — Production Deployment & Database Migration Guide

This document describes how to migrate an existing THEZAR / Cake Thiruvila Supabase database to the multi-event THEZAR Events platform, configure production authentication, payment webhooks, SMS OTP, and deploy safely to Vercel.

---

## 1. Architecture & Production Safety Guarantees

- **Strict Database Guard (`apps/web/lib/server/store.ts`)**: When `NODE_ENV === 'production'`, THEZAR Events **never** falls back to local JSON or in-memory files. If `NEXT_PUBLIC_SUPABASE_URL` or `SUPABASE_SERVICE_ROLE_KEY` is missing, API routes throw `DatabaseConfigurationError` and respond with HTTP `503`.
- **Single Authoritative Store**: All multi-event tables, district RBAC policies, registrations, ticket inventory locks, Razorpay orders/webhooks, CMS pages, ad campaigns, notifications, and audit logs live in Supabase PostgreSQL.
- **Storage Bucket**: Uploaded posters, banners, category photos, and gallery assets use Supabase Storage bucket `thezar-media` (public read via CDN, authenticated admin write via `/api/media`).

---

## 2. Database Backup Before Migration

Before applying migrations `005` and `006` to a live Supabase project:

1. Open **Supabase Dashboard -> Database -> Backups** and trigger a manual backup (or export via `pg_dump`):
   ```bash
   pg_dump "$SUPABASE_DB_URL" --format=custom --no-owner --file=thezar_pre_multi_event_$(date +%Y%m%d).dump
   ```
2. Record pre-migration row counts for reconciliation:
   ```sql
   SELECT
     (SELECT COUNT(*) FROM user_profiles) AS users_before,
     (SELECT COUNT(*) FROM thezar_events) AS events_before,
     (SELECT COUNT(*) FROM event_categories) AS event_categories_before,
     (SELECT COUNT(*) FROM event_registrations) AS registrations_before,
     (SELECT COUNT(*) FROM payment_transactions) AS payments_before,
     (SELECT COUNT(*) FROM event_passes) AS passes_before;
   ```
3. If your previous deployment stored any temporary JSON records in `apps/web/.thezar-store.json`, back up that file offline before retiring it.

---

## 3. Supabase Schema Migrations & Seed Order

Apply SQL files in exact chronological order via **Supabase SQL Editor** or `supabase db push`:

1. Existing baseline migrations (if starting from an empty database):
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_triggers_and_functions.sql`
   - `supabase/migrations/004_cake_thiruvila_platform.sql`
2. New multi-event platform migrations:
   - `supabase/migrations/005_multi_event_platform.sql` — Adds 3-role RBAC (`SUPER_ADMIN`, `DISTRICT_ADMIN`, `PARTICIPANT`), `admin_permissions`, `admin_event_assignments`, `admin_sessions`, `otp_challenges`, `rate_limits`, extended `districts`, `platform_event_categories`, extended `thezar_events`, `event_editions`, `event_districts`, `event_sections`, `event_rules`, `event_faqs`, `event_speakers`, `event_prizes`, `event_sponsors`, `event_slug_redirects`, `registration_forms`, `registration_form_versions`, `registration_fields`, `registration_answers`, `registration_team_members`, `ticket_types`, `discount_codes`, `ticket_orders`, `ticket_order_items`, `inventory_reservations`, `tickets`, `waitlist_entries`, `payment_webhook_events`, `discount_redemptions`, `cms_pages`, `cms_sections`, `cms_versions`, `navigation_items`, `media_assets`, `advertisement_campaigns`, `campaign_analytics`, `notification_templates`, `notifications`, `notification_deliveries`, `communication_preferences`, `favourites`, `testimonials`, `event_feedback`, `event_certificates`, plus atomic RPCs (`fn_generate_event_reg_code`, `fn_release_expired_reservations`, `fn_reserve_ticket_inventory`, `fn_confirm_ticket_order`).
   - `supabase/migrations/006_rls_multi_event.sql` — Enables Row-Level Security across all tables and adds `is_super_admin()`, `is_district_admin_for_district()`, and `is_authorized_for_event()`.
3. Multi-event baseline seed & Cake Thiruvila migration:
   - `supabase/seed_multi_event_platform.sql` — Enriches Tamil Nadu districts with Tamil names, creates 10 platform event categories, migrates `cake-thiruvila` cleanly (linked to Thoothukudi `TUT`, Kovilpatti venue, `₹100` / `10000` paise ticket tier, competition categories, schedule, rules), and seeds default `site_settings`, `navigation_items`, and homepage `cms_pages` / `cms_sections`.
4. Storage bucket setup in Supabase Storage:
   - Create bucket `thezar-media` marked **Public** (or let `/api/media` create/use it with the `SUPABASE_SERVICE_ROLE_KEY`).

---

## 4. Migration Validation & Reconciliation Queries

Run these queries immediately after applying `005`, `006`, and `seed_multi_event_platform.sql`:

```sql
-- 1. Verify Cake Thiruvila preservation & ₹100 registration pricing
SELECT id, slug, code, name, registration_fee_paise, lifecycle_status
FROM thezar_events
WHERE slug = 'cake-thiruvila';

SELECT id, name, price_paise, is_active
FROM ticket_types
WHERE event_id = (SELECT id FROM thezar_events WHERE slug = 'cake-thiruvila');

-- 2. Verify zero orphaned registrations or payments without an event_id
SELECT COUNT(*) AS registrations_missing_event FROM event_registrations WHERE event_id IS NULL;
SELECT COUNT(*) AS payments_missing_event FROM payment_transactions WHERE event_id IS NULL;

-- 3. Verify pre/post record counts match (or exceed by newly seeded defaults)
SELECT
  (SELECT COUNT(*) FROM user_profiles) AS users_after,
  (SELECT COUNT(*) FROM districts WHERE is_active = true) AS active_districts,
  (SELECT COUNT(*) FROM platform_event_categories WHERE is_active = true) AS active_platform_categories,
  (SELECT COUNT(*) FROM event_registrations) AS registrations_after,
  (SELECT COUNT(*) FROM payment_transactions) AS payments_after,
  (SELECT COUNT(*) FROM event_passes) AS passes_after;

-- 4. Verify RLS is enabled on sensitive tables
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'admin_permissions', 'admin_sessions', 'otp_challenges',
    'event_registrations', 'payment_transactions', 'tickets',
    'cms_pages', 'advertisement_campaigns', 'audit_logs'
  );
```

### Legacy JSON Store Reconciliation (If Applicable)
If an earlier staging deployment ran on `.thezar-store.json`:
1. Export any test/staging registrations or transactions from that file into SQL `INSERT ... ON CONFLICT DO NOTHING` statements targeting `user_profiles`, `event_registrations`, `payment_transactions`, and `event_passes`.
2. Set `event_id` on imported rows to the `id` of `cake-thiruvila` (`SELECT id FROM thezar_events WHERE slug = 'cake-thiruvila'`).
3. Verify zero duplicate `registration_code` or `gateway_order_id` records.

---

## 5. Rollback Procedure

If an issue is discovered immediately after deployment:
1. **Vercel Instant Rollback**: In Vercel Dashboard -> **Deployments**, promote the previous known-good deployment back to Production.
2. **Database Restore**: Restore the pre-migration snapshot via Supabase Dashboard -> **Database -> Backups** or:
   ```bash
   pg_restore --clean --if-exists --no-owner -d "$SUPABASE_DB_URL" thezar_pre_multi_event_YYYYMMDD.dump
   ```
3. Do **not** manually drop tables selectively in production once live orders have arrived; always restore from backup or apply a forward fix migration.

---

## 6. Environment Variables (Vercel Production)

Configure all required variables in Vercel (`apps/web/.env.example` documents every key):

### Required Core & Database
- `NEXT_PUBLIC_SITE_URL` — e.g., `https://thezarevents.vercel.app`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_STORAGE_BUCKET` — default `thezar-media`

### Authentication & Cryptography (Mandatory in Production)
- `THEZAR_AUTH_SECRET` — Minimum 32-byte cryptographically random secret (`openssl rand -hex 32`)
- `THEZAR_QR_SECRET` — Distinct 32-byte random secret for QR pass verification HMACs
- `THEZAR_OTP_SECRET` — Distinct 32-byte random secret for OTP challenge hashes
- `THEZAR_BOOTSTRAP_SECRET` — Strong secret used **once** at `/admin/login` to create the first Super Admin (`POST /api/auth/admin-bootstrap`); **remove or rotate** after bootstrapping!
- *Note*: Do **not** configure a shared `THEZAR_ADMIN_ACCESS_KEY` in production; admins authenticate individually with email, password, and TOTP MFA.

### Mobile OTP SMS Provider
Set `SMS_PROVIDER` to one of:
- `MSG91`: set `MSG91_AUTH_KEY`, `MSG91_TEMPLATE_ID`, `MSG91_SENDER_ID`
- `TWILIO`: set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`
- `CONSOLE`: **development/staging only** (never use `CONSOLE` in production; `send-otp` will not deliver real SMS)

### Razorpay Payments
- `RAZORPAY_KEY_ID` (live `rzp_live_...` for production)
- `RAZORPAY_KEY_SECRET`
- `NEXT_PUBLIC_RAZORPAY_KEY_ID` (same live key ID)
- `RAZORPAY_WEBHOOK_SECRET` (configured in Razorpay Dashboard -> **Webhooks**, pointing to `https://<domain>/api/payments/webhook` for events `payment.captured`, `payment.failed`, `refund.processed`)

---

## 7. First-Time Production Launch Checklist

1. [ ] Apply `005_multi_event_platform.sql`, `006_rls_multi_event.sql`, and `seed_multi_event_platform.sql` in Supabase.
2. [ ] Create public Supabase Storage bucket `thezar-media`.
3. [ ] Set all production env vars in Vercel (Supabase, distinct `THEZAR_*_SECRET` values, Razorpay live keys + webhook secret, MSG91/Twilio SMS credentials).
4. [ ] Deploy `apps/web` to Vercel (Root Directory: `apps/web` or monorepo build `npm run build:web`).
5. [ ] Visit `/admin/login`, use **Bootstrap Super Admin** with `THEZAR_BOOTSTRAP_SECRET` to create the primary Super Admin account, then immediately enroll TOTP MFA under `/admin/settings`.
6. [ ] Remove `THEZAR_BOOTSTRAP_SECRET` from Vercel env vars and trigger a quick redeploy (or verify `/api/auth/admin-bootstrap` returns `403` because an admin already exists).
7. [ ] Configure Razorpay Webhook URL `https://thezarevents.vercel.app/api/payments/webhook` and verify test delivery returns HTTP `200`.
8. [ ] Verify `/events/cake-thiruvila` renders with `₹100` registration, Kovilpatti/Thoothukudi details, and working registration + QR verification flow.
9. [ ] Verify `/api/health` returns `200 OK` with database connectivity `connected`.

---

## 8. Known Boundaries & Operational Notes

- **Webhook Email/SMS Dispatch**: Notification templates and delivery logs are stored in PostgreSQL (`notifications`, `notification_deliveries`); transactional SMS uses MSG91/Twilio when configured, whereas email SMTP/Resend transport can be plugged into `apps/web/lib/server/sms.ts` or `apps/worker` if external bulk email blasting is added later.
- **Image Optimization**: Event posters and banners stored in Supabase Storage or external HTTPS CDNs use standard `<img />` tags with `loading="lazy"` where arbitrary admin-uploaded domains are allowed without forcing Next.js `images.remotePatterns` edits.
- **Razorpay Live Refunds**: `/api/refunds` records full refund audit state (`REQUESTED`, `INITIATED`, `PROCESSED`, `REJECTED`); connect Razorpay Refunds REST call or reconcile against Razorpay Dashboard when processing payouts.
