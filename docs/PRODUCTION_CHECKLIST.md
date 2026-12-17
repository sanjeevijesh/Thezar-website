# THEZAR - Production Readiness & Launch Checklist

Before launching the Tirunelveli Cooking Competition pilot or expanding state-wide, all checklist items must be verified and signed off.

---

## 1. Security & Compliance
- [ ] Row Level Security (RLS) is enabled and verified on every Supabase table.
- [ ] No `SUPABASE_SECRET_KEY` or service-role credentials exist in frontend code or `NEXT_PUBLIC_*` variables.
- [ ] Private documents bucket (`contestant-documents`) is not publicly readable; signed URLs have max 15-minute validity.
- [ ] Admin MFA is enforced for `SUPER_ADMIN` and `RESULT_APPROVER` accounts.
- [ ] Public leaderboards omit contestant contact details, private identification, and internal judge commentary.
- [ ] Compliance review conducted for Digital Personal Data Protection Act (DPDPA 2023) regarding consent and retention.
- [ ] Guardian consent collection and storage verified for minor participants.

## 2. Infrastructure & Reliability
- [ ] Next.js frontend deployed to Vercel with custom domain `thezarevents.com` and SSL active.
- [ ] REST API deployed to Render Web Service, bound to `0.0.0.0:$PORT`, passing `/health` checks.
- [ ] Background Worker running on Render, monitoring `notification_jobs` table.
- [ ] Supabase production tier configured with automated daily backups and point-in-time recovery (PITR).
- [ ] CORS headers restrict API access strictly to `thezarevents.com` and approved staging origins.
- [ ] Rate limiting active on `/api/v1/auth/request-otp` to mitigate SMS abuse and exhaustion.

## 3. Operational Readiness
- [ ] 38 Tamil Nadu districts verified in master database.
- [ ] Tirunelveli District Coordinator assigned and credentials tested.
- [ ] Evaluation criteria and maximum scores for Cooking competition validated with organizing committee.
- [ ] QR scanners tested with mobile cameras and offline queue sync verified.
- [ ] SMS / WhatsApp Business notification templates submitted and approved with provider.
- [ ] Super Admin bootstrap script run and tested.

