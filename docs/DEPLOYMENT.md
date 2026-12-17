# THEZAR - Deployment Guide (Vercel, Render, Supabase)

**Primary Target Architecture:**
- **Frontend:** Vercel
- **API & Background Worker:** Render
- **Database, Auth & Storage:** Supabase Cloud

---

## 1. Supabase Setup (Database & Storage)

1. **Deploy Migrations:**
   Execute all SQL files from `supabase/migrations/` in your Supabase SQL editor:
   - `001_initial_schema.sql`
   - `002_rls_policies.sql`
   - `003_triggers_and_functions.sql`
2. **Execute Seed Data:**
   Run `supabase/seed.sql` to initialize all 38 Tamil Nadu districts with standardized codes (`TVL`, `CHE`, `CBE`, `MDU`, etc.), core competition categories, and Season 2026.
3. **Storage Buckets:**
   - Create bucket `contestant-documents` with public access disabled. Add RLS policy granting access only to assigned staff and the document owner.
   - Create bucket `public-assets` with public access enabled.
4. **Auth Settings:**
   Enable Phone OTP provider in Supabase Auth (e.g. Twilio or MessageBird for production; SMS test numbers for staging).

---

## 2. Render Deployment (API & Background Worker)

Render can be deployed automatically via the included `render.yaml` blueprint.

### 2.1 Backend REST API (`apps/api`)
- **Service Type:** Web Service
- **Runtime:** Node.js
- **Build Command:** `npm run build:api` (or `npm install && npm run build --workspace=@thezar/api`)
- **Start Command:** `node apps/api/dist/main.js`
- **Health Check Path:** `/health`
- **Environment Variables:**
  - `PORT`: (Auto-provided by Render, e.g. 10000; server binds to `0.0.0.0`)
  - `NODE_ENV`: `production`
  - `SUPABASE_URL`: `https://<your-project>.supabase.co`
  - `SUPABASE_SECRET_KEY`: `<service-role-secret-key>`
  - `SUPABASE_PUBLISHABLE_KEY`: `<anon-public-key>`
  - `FRONTEND_URL`: `https://thezarevents.com`
  - `ALLOWED_ORIGINS`: `https://thezarevents.com,https://thezar-web.vercel.app`
  - `JWT_SECRET`: `<jwt-signing-key>`

### 2.2 Background Worker (`apps/worker`)
- **Service Type:** Background Worker
- **Runtime:** Node.js
- **Build Command:** `npm run build:worker`
- **Start Command:** `node apps/worker/dist/main.js`
- **Environment Variables:**
  - `NODE_ENV`: `production`
  - `SUPABASE_URL`: `https://<your-project>.supabase.co`
  - `SUPABASE_SECRET_KEY`: `<service-role-secret-key>`
  - `NOTIFICATION_PROVIDER_MODE`: `SANDBOX` or `LIVE` (Twilio / WhatsApp Business API / SendGrid)

---

## 3. Vercel Deployment (Frontend `apps/web`)

1. Connect the repository in Vercel.
2. Set **Root Directory** to `apps/web` (or root with monorepo build command).
3. **Build Command:** `npm run build --workspace=@thezar/web`
4. **Output Directory:** `.next`
5. **Environment Variables:**
   - `NEXT_PUBLIC_APP_URL`: `https://thezarevents.com`
   - `NEXT_PUBLIC_API_BASE_URL`: `https://thezar-api.onrender.com`
   - `NEXT_PUBLIC_SUPABASE_URL`: `https://<your-project>.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: `<anon-public-key>`
6. **Custom Domain:** Configure `thezarevents.com` with CNAME `cname.vercel-dns.com` in your DNS provider.

---

## 4. Render Blueprint Specification (`render.yaml`)

```yaml
services:
  - type: web
    name: thezar-api
    runtime: node
    plan: standard
    region: singapore
    buildCommand: npm install && npm run build --workspace=@thezar/api
    startCommand: node apps/api/dist/main.js
    healthCheckPath: /health
    envVars:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: 10000

  - type: worker
    name: thezar-worker
    runtime: node
    plan: standard
    region: singapore
    buildCommand: npm install && npm run build --workspace=@thezar/worker
    startCommand: node apps/worker/dist/main.js
    envVars:
      - key: NODE_ENV
        value: production
```

