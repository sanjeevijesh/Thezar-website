# THEZAR - Environment Variables Reference Guide

Every application within the monorepo requires specific environment variables for local development, staging, and production.

---

## 1. Frontend (`apps/web/.env.example`)

```env
# Public application domain
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Backend REST API URL
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000

# Supabase Public Keys (safe for browser exposure)
NEXT_PUBLIC_SUPABASE_URL=https://xyzcompany.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Optional Analytics & Feature Flags
NEXT_PUBLIC_ENABLE_MAPS=false
NEXT_PUBLIC_ENABLE_WHATSAPP_UPDATES=true
```

> **Security Warning:** Never expose service-role secret keys in variables starting with `NEXT_PUBLIC_`.

---

## 2. Backend REST API (`apps/api/.env.example`)

```env
# Runtime Environment & Port
NODE_ENV=development
PORT=5000

# Supabase Server Credentials
SUPABASE_URL=https://xyzcompany.supabase.co
SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SECRET_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# CORS & Domain Whitelist
FRONTEND_URL=http://localhost:3000
ALLOWED_ORIGINS=http://localhost:3000,https://thezarevents.com

# Cryptographic Token Secret for QR passes
QR_SIGNING_SECRET=thezar_qr_signature_super_secret_key_change_in_prod

# Notification Provider Credentials (optional in dev, required in production)
SMS_PROVIDER=TWILIO
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=

WHATSAPP_API_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=

SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASSWORD=
SMTP_FROM=no-reply@thezarevents.com
```

---

## 3. Background Worker (`apps/worker/.env.example`)

```env
NODE_ENV=development
SUPABASE_URL=https://xyzcompany.supabase.co
SUPABASE_SECRET_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Outbox polling frequency (milliseconds)
WORKER_POLL_INTERVAL_MS=3000
MAX_JOB_RETRIES=5

# Notification Mode: SANDBOX (logs to console/DB) or LIVE (transmits to providers)
NOTIFICATION_PROVIDER_MODE=SANDBOX
```

