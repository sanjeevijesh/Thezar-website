# THEZAR - Local Development & Setup Guide

This guide walks you through setting up and running the complete THEZAR monorepo locally.

---

## 1. Prerequisites

- **Node.js:** v20.x or v22.x LTS (compatible with Node 24)
- **Package Manager:** `npm` (v10+) or `pnpm` (v9+)
- **Supabase Account:** Free or Pro project for PostgreSQL, Auth, and Storage.
- **Git**

---

## 2. Repository Layout

```
thezar/
├── apps/
│   ├── web/        # Next.js 15 App Router Frontend (Port 3000)
│   ├── api/        # Node.js/Express REST API (Port 5000 / $PORT)
│   └── worker/     # Background Notification & Outbox Worker
├── packages/
│   ├── shared/     # Shared Constants, Districts, Helpers
│   ├── types/      # Shared TypeScript DTOs and Database Types
│   └── validation/ # Shared Zod Schemas
├── supabase/
│   ├── migrations/ # SQL DDL, Indexes, RLS Policies, Triggers
│   └── seed.sql    # 38 Districts, Pilot Categories, Sample Season
└── docs/           # Architecture, Specs, API docs
```

---

## 3. Step-by-Step Setup

### Step 3.1: Install Dependencies
From the repository root:
```bash
npm install
```

### Step 3.2: Configure Supabase Database
1. Create a project in [Supabase Dashboard](https://supabase.com).
2. Open the **SQL Editor** in Supabase.
3. Run the migrations in order from `supabase/migrations/`:
   - `001_initial_schema.sql`: Tables, Enums, Foreign Keys, Indexes.
   - `002_rls_policies.sql`: Row-Level Security policies.
   - `003_triggers_and_functions.sql`: Automated contestant code generator.
4. Run `supabase/seed.sql` to populate the 38 Tamil Nadu districts, default categories (Cooking, Dancing, Singing, Special Talents), and the Thezar 2026 Season.
5. Create two Storage Buckets:
   - `contestant-documents` (Private)
   - `public-assets` (Public)

### Step 3.3: Environment Configuration
Copy `.env.example` in `apps/web`, `apps/api`, and `apps/worker`:

```bash
cp apps/web/.env.example apps/web/.env.local
cp apps/api/.env.example apps/api/.env
cp apps/worker/.env.example apps/worker/.env
```
Fill in your Supabase Project URL and Keys.

### Step 3.4: Running Applications
To run all workspaces concurrently in development:
```bash
npm run dev
```

Or run individual apps:
- Frontend: `npm run dev --workspace=@thezar/web` (http://localhost:3000)
- Backend API: `npm run dev --workspace=@thezar/api` (http://localhost:5000)
- Background Worker: `npm run dev --workspace=@thezar/worker`

---

## 4. Bootstrapping the First Administrator

To prevent public administrative registration routes, an administrator bootstrap script or direct Supabase SQL command is provided:

```sql
-- Replace 'YOUR_AUTH_USER_UUID' with the UUID of your signed-up user in auth.users
INSERT INTO user_roles (user_id, role_id)
SELECT 'YOUR_AUTH_USER_UUID', id FROM roles WHERE code = 'SUPER_ADMIN'
ON CONFLICT DO NOTHING;
```

