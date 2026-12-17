-- ==============================================================================
-- THEZAR EVENTS PLATFORM - MIGRATION 005: MULTI-EVENT, MULTI-DISTRICT, CMS,
-- DYNAMIC FORM BUILDER, TICKETING ENGINE, ADS & 3-ROLE RBAC ARCHITECTURE
-- Safe, additive migration preserving all existing Cake Thiruvila & Season data.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. THREE-ROLE RBAC, PROFILES, DISTRICTS & GRANULAR PERMISSIONS
-- Roles: SUPER_ADMIN, DISTRICT_ADMIN, PARTICIPANT
-- ------------------------------------------------------------------------------

INSERT INTO public.roles (code, name, description)
VALUES
  ('SUPER_ADMIN', 'Super Admin', 'Complete platform authority across all districts, events, CMS, and finances'),
  ('DISTRICT_ADMIN', 'District Admin', 'Scoped administration for assigned districts and authorized events'),
  ('PARTICIPANT', 'Participant', 'Centralized participant account for discovering events, registering, and tickets')
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description;

-- Ensure profiles can also store platform accounts created via OTP or admin invite
-- without requiring external auth.users rows if managed by custom session auth,
-- while remaining compatible with Supabase Auth UUIDs.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_schema = 'public'
      AND table_name = 'profiles'
      AND constraint_name = 'profiles_id_fkey'
  ) THEN
    ALTER TABLE public.profiles DROP CONSTRAINT profiles_id_fkey;
  END IF;
END $$;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS role VARCHAR(30) NOT NULL DEFAULT 'PARTICIPANT',
  ADD COLUMN IF NOT EXISTS password_hash TEXT,
  ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS mfa_enabled BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS mfa_secret TEXT,
  ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS is_invited BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS invited_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS city VARCHAR(100),
  ADD COLUMN IF NOT EXISTS preferred_language VARCHAR(10) NOT NULL DEFAULT 'en';

-- Relax NOT NULL on phone for email-only admin accounts if needed, keep unique
ALTER TABLE public.profiles ALTER COLUMN phone DROP NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_email_unique
  ON public.profiles (LOWER(email))
  WHERE email IS NOT NULL AND email <> '';

-- Extend districts for full dynamic multi-district management
ALTER TABLE public.districts
  ADD COLUMN IF NOT EXISTS tamil_name VARCHAR(150),
  ADD COLUMN IF NOT EXISTS state VARCHAR(100) NOT NULL DEFAULT 'Tamil Nadu',
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS tamil_description TEXT,
  ADD COLUMN IF NOT EXISTS banner_url TEXT,
  ADD COLUMN IF NOT EXISTS contact_name VARCHAR(150),
  ADD COLUMN IF NOT EXISTS contact_phone VARCHAR(25),
  ADD COLUMN IF NOT EXISTS contact_email VARCHAR(255),
  ADD COLUMN IF NOT EXISTS is_public BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS display_order INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Admin Permissions (Granular controls per District Admin)
CREATE TABLE IF NOT EXISTS public.admin_permissions (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  can_create_events BOOLEAN NOT NULL DEFAULT true,
  can_edit_events BOOLEAN NOT NULL DEFAULT true,
  can_publish_directly BOOLEAN NOT NULL DEFAULT false,
  can_modify_ticket_prices BOOLEAN NOT NULL DEFAULT false,
  can_approve_registrations BOOLEAN NOT NULL DEFAULT true,
  can_cancel_events BOOLEAN NOT NULL DEFAULT false,
  can_send_bulk_notifications BOOLEAN NOT NULL DEFAULT false,
  can_export_participants BOOLEAN NOT NULL DEFAULT true,
  can_manage_ads BOOLEAN NOT NULL DEFAULT true,
  can_manage_media BOOLEAN NOT NULL DEFAULT true,
  can_scan_tickets BOOLEAN NOT NULL DEFAULT true,
  can_submit_refunds BOOLEAN NOT NULL DEFAULT true,
  can_view_reports BOOLEAN NOT NULL DEFAULT true,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.admin_event_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_admin_event_assignment UNIQUE (user_id, event_id)
);

CREATE TABLE IF NOT EXISTS public.admin_invitations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(25),
  role VARCHAR(30) NOT NULL DEFAULT 'DISTRICT_ADMIN',
  token_hash TEXT UNIQUE NOT NULL,
  district_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
  invited_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.admin_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  token_jti VARCHAR(128) UNIQUE NOT NULL,
  ip_address VARCHAR(64),
  user_agent TEXT,
  revoked_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.otp_challenges (
  phone VARCHAR(20) PRIMARY KEY,
  otp_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  last_sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  full_name VARCHAR(150),
  email VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.rate_limits (
  rate_key VARCHAR(180) PRIMARY KEY,
  hits INTEGER NOT NULL DEFAULT 1,
  window_start TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2. PLATFORM EVENT CATEGORIES & MULTI-EVENT ENGINE
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.platform_event_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug VARCHAR(120) UNIQUE NOT NULL,
  name VARCHAR(150) NOT NULL,
  tamil_name VARCHAR(150),
  description TEXT,
  tamil_description TEXT,
  icon VARCHAR(60),
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Extend thezar_events for full multi-event CMS, lifecycle, SEO, ticketing, and districts
ALTER TABLE public.thezar_events
  ADD COLUMN IF NOT EXISTS platform_category_id UUID REFERENCES public.platform_event_categories(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS event_type VARCHAR(80),
  ADD COLUMN IF NOT EXISTS short_description TEXT,
  ADD COLUMN IF NOT EXISTS tamil_description TEXT,
  ADD COLUMN IF NOT EXISTS organizer_name VARCHAR(200) DEFAULT 'THEZAR',
  ADD COLUMN IF NOT EXISTS organizer_contact_name VARCHAR(150),
  ADD COLUMN IF NOT EXISTS organizer_phone VARCHAR(25),
  ADD COLUMN IF NOT EXISTS organizer_email VARCHAR(255),
  ADD COLUMN IF NOT EXISTS district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS google_maps_url TEXT,
  ADD COLUMN IF NOT EXISTS event_end_date DATE,
  ADD COLUMN IF NOT EXISTS desktop_banner_url TEXT,
  ADD COLUMN IF NOT EXISTS mobile_banner_url TEXT,
  ADD COLUMN IF NOT EXISTS thumbnail_url TEXT,
  ADD COLUMN IF NOT EXISTS promo_video_url TEXT,
  ADD COLUMN IF NOT EXISTS og_image_url TEXT,
  ADD COLUMN IF NOT EXISTS brochure_url TEXT,
  ADD COLUMN IF NOT EXISTS accent_color VARCHAR(20) DEFAULT '#D4A33D',
  ADD COLUMN IF NOT EXISTS secondary_color VARCHAR(20) DEFAULT '#B50918',
  ADD COLUMN IF NOT EXISTS ticket_sales_open_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS ticket_sales_close_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS date_tba BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS max_capacity INTEGER,
  ADD COLUMN IF NOT EXISTS allow_individual BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS allow_team BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS min_age INTEGER,
  ADD COLUMN IF NOT EXISTS max_age INTEGER,
  ADD COLUMN IF NOT EXISTS waitlist_enabled BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS requires_approval BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS registration_enabled BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS registration_confirmation_policy VARCHAR(40) NOT NULL DEFAULT 'ON_PAYMENT',
  ADD COLUMN IF NOT EXISTS is_free BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS visibility VARCHAR(20) NOT NULL DEFAULT 'PUBLIC',
  ADD COLUMN IF NOT EXISTS lifecycle_status VARCHAR(30) NOT NULL DEFAULT 'PUBLISHED',
  ADD COLUMN IF NOT EXISTS registration_availability VARCHAR(30) NOT NULL DEFAULT 'OPEN',
  ADD COLUMN IF NOT EXISTS scheduled_publish_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
  ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS seo_title VARCHAR(200),
  ADD COLUMN IF NOT EXISTS seo_description TEXT,
  ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS public.event_editions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
  edition_label VARCHAR(100) NOT NULL,
  edition_number INTEGER NOT NULL DEFAULT 1,
  year INTEGER NOT NULL,
  district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL,
  venue_name VARCHAR(250),
  start_date DATE,
  end_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'PLANNED',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.event_districts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
  district_id UUID NOT NULL REFERENCES public.districts(id) ON DELETE CASCADE,
  venue_name VARCHAR(250),
  venue_address TEXT,
  google_maps_url TEXT,
  coordinator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  capacity INTEGER,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_thezar_event_district UNIQUE (event_id, district_id)
);

CREATE TABLE IF NOT EXISTS public.event_sections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
  section_type VARCHAR(50) NOT NULL,
  internal_name VARCHAR(120) NOT NULL,
  title VARCHAR(200),
  tamil_title VARCHAR(200),
  subtitle TEXT,
  tamil_subtitle TEXT,
  content TEXT,
  tamil_content TEXT,
  config_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.event_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  tamil_title VARCHAR(200),
  content TEXT NOT NULL,
  tamil_content TEXT,
  category VARCHAR(80) DEFAULT 'General',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.event_faqs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES public.thezar_events(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  tamil_question TEXT,
  answer TEXT NOT NULL,
  tamil_answer TEXT,
  category VARCHAR(80) DEFAULT 'General',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.event_speakers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
  name VARCHAR(150) NOT NULL,
  role_type VARCHAR(30) NOT NULL DEFAULT 'SPEAKER', -- 'SPEAKER', 'JUDGE', 'GUEST', 'ORGANIZER'
  designation VARCHAR(200),
  bio TEXT,
  photo_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.event_prizes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  tamil_title VARCHAR(180),
  description TEXT,
  reward_value VARCHAR(120),
  rank_label VARCHAR(80),
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.event_sponsors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES public.thezar_events(id) ON DELETE CASCADE,
  name VARCHAR(180) NOT NULL,
  tier VARCHAR(60) NOT NULL DEFAULT 'PARTNER',
  logo_url TEXT,
  website_url TEXT,
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.event_slug_redirects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  old_slug VARCHAR(150) UNIQUE NOT NULL,
  event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.event_categories
  ADD COLUMN IF NOT EXISTS additional_fee_paise INTEGER NOT NULL DEFAULT 0 CHECK (additional_fee_paise >= 0),
  ADD COLUMN IF NOT EXISTS max_capacity INTEGER,
  ADD COLUMN IF NOT EXISTS tamil_description TEXT;

-- ------------------------------------------------------------------------------
-- 3. DYNAMIC REGISTRATION FORM BUILDER & VERSIONED SUBMISSIONS
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.registration_forms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID UNIQUE NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  is_multi_step BOOLEAN NOT NULL DEFAULT true,
  allow_save_resume BOOLEAN NOT NULL DEFAULT true,
  allow_team BOOLEAN NOT NULL DEFAULT false,
  max_team_size INTEGER NOT NULL DEFAULT 5,
  active_version_id UUID,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.registration_form_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  form_id UUID NOT NULL REFERENCES public.registration_forms(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'PUBLISHED', -- 'DRAFT', 'PUBLISHED', 'ARCHIVED'
  schema_snapshot JSONB NOT NULL DEFAULT '[]'::jsonb,
  published_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_form_version_num UNIQUE (form_id, version_number)
);

CREATE TABLE IF NOT EXISTS public.registration_fields (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  form_id UUID NOT NULL REFERENCES public.registration_forms(id) ON DELETE CASCADE,
  version_id UUID REFERENCES public.registration_form_versions(id) ON DELETE CASCADE,
  field_key VARCHAR(100) NOT NULL,
  field_type VARCHAR(40) NOT NULL,
  label VARCHAR(250) NOT NULL,
  tamil_label VARCHAR(250),
  placeholder VARCHAR(250),
  help_text TEXT,
  is_required BOOLEAN NOT NULL DEFAULT false,
  default_value TEXT,
  options_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  validation_rules JSONB NOT NULL DEFAULT '{}'::jsonb,
  conditional_logic JSONB,
  step_number INTEGER NOT NULL DEFAULT 1,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Relax auth.users FK on event_registrations if needed for unified profiles
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_schema = 'public'
      AND table_name = 'event_registrations'
      AND constraint_name = 'event_registrations_user_id_fkey'
  ) THEN
    ALTER TABLE public.event_registrations DROP CONSTRAINT event_registrations_user_id_fkey;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_schema = 'public'
      AND table_name = 'event_registrations'
      AND constraint_name = 'uq_user_event_registration'
  ) THEN
    ALTER TABLE public.event_registrations DROP CONSTRAINT uq_user_event_registration;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS uq_active_user_event_registration
  ON public.event_registrations (event_id, user_id)
  WHERE status NOT IN ('CANCELLED', 'REJECTED');

ALTER TABLE public.event_registrations
  ADD COLUMN IF NOT EXISTS district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS form_version_id UUID REFERENCES public.registration_form_versions(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS answers_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS registration_type VARCHAR(20) NOT NULL DEFAULT 'INDIVIDUAL',
  ADD COLUMN IF NOT EXISTS team_name VARCHAR(200),
  ADD COLUMN IF NOT EXISTS ticket_type_id UUID,
  ADD COLUMN IF NOT EXISTS ticket_quantity INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS discount_code VARCHAR(60),
  ADD COLUMN IF NOT EXISTS discount_paise INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tax_paise INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_paise INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

CREATE TABLE IF NOT EXISTS public.registration_answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  registration_id UUID NOT NULL REFERENCES public.event_registrations(id) ON DELETE CASCADE,
  field_key VARCHAR(100) NOT NULL,
  field_label VARCHAR(250) NOT NULL,
  answer_text TEXT,
  answer_json JSONB,
  file_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.registration_team_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  registration_id UUID NOT NULL REFERENCES public.event_registrations(id) ON DELETE CASCADE,
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(25),
  email VARCHAR(255),
  role_in_team VARCHAR(100),
  age INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 4. DYNAMIC TICKETING ENGINE, INVENTORY RESERVATIONS & WAITLIST
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.ticket_types (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
  name VARCHAR(150) NOT NULL,
  tamil_name VARCHAR(150),
  description TEXT,
  price_paise INTEGER NOT NULL DEFAULT 0 CHECK (price_paise >= 0),
  currency VARCHAR(10) NOT NULL DEFAULT 'INR',
  total_quantity INTEGER NOT NULL DEFAULT 100 CHECK (total_quantity >= 0),
  reserved_quantity INTEGER NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
  sold_quantity INTEGER NOT NULL DEFAULT 0 CHECK (sold_quantity >= 0),
  sales_open_at TIMESTAMPTZ,
  sales_close_at TIMESTAMPTZ,
  min_per_order INTEGER NOT NULL DEFAULT 1 CHECK (min_per_order >= 1),
  max_per_order INTEGER NOT NULL DEFAULT 5 CHECK (max_per_order >= 1),
  eligibility TEXT,
  is_refundable BOOLEAN NOT NULL DEFAULT false,
  cancellation_policy TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.discount_codes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES public.thezar_events(id) ON DELETE CASCADE,
  code VARCHAR(60) UNIQUE NOT NULL,
  description TEXT,
  discount_type VARCHAR(20) NOT NULL CHECK (discount_type IN ('PERCENTAGE', 'FIXED_PAISE')),
  discount_value INTEGER NOT NULL CHECK (discount_value > 0),
  max_discount_paise INTEGER,
  min_order_paise INTEGER NOT NULL DEFAULT 0,
  max_uses INTEGER,
  used_count INTEGER NOT NULL DEFAULT 0,
  valid_from TIMESTAMPTZ,
  valid_until TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ticket_orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number VARCHAR(50) UNIQUE NOT NULL,
  event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE RESTRICT,
  registration_id UUID REFERENCES public.event_registrations(id) ON DELETE SET NULL,
  user_id UUID NOT NULL,
  subtotal_paise INTEGER NOT NULL DEFAULT 0 CHECK (subtotal_paise >= 0),
  discount_paise INTEGER NOT NULL DEFAULT 0 CHECK (discount_paise >= 0),
  tax_paise INTEGER NOT NULL DEFAULT 0 CHECK (tax_paise >= 0),
  total_paise INTEGER NOT NULL DEFAULT 0 CHECK (total_paise >= 0),
  currency VARCHAR(10) NOT NULL DEFAULT 'INR',
  discount_code_id UUID REFERENCES public.discount_codes(id) ON DELETE SET NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'RESERVED',
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ticket_order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_order_id UUID NOT NULL REFERENCES public.ticket_orders(id) ON DELETE CASCADE,
  ticket_type_id UUID NOT NULL REFERENCES public.ticket_types(id) ON DELETE RESTRICT,
  ticket_name_snapshot VARCHAR(150) NOT NULL,
  unit_price_paise INTEGER NOT NULL CHECK (unit_price_paise >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  line_total_paise INTEGER NOT NULL CHECK (line_total_paise >= 0)
);

CREATE TABLE IF NOT EXISTS public.inventory_reservations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_order_id UUID NOT NULL REFERENCES public.ticket_orders(id) ON DELETE CASCADE,
  ticket_type_id UUID NOT NULL REFERENCES public.ticket_types(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', -- 'ACTIVE', 'CONVERTED', 'EXPIRED', 'RELEASED'
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.tickets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_code VARCHAR(40) UNIQUE NOT NULL,
  ticket_order_id UUID REFERENCES public.ticket_orders(id) ON DELETE SET NULL,
  ticket_type_id UUID REFERENCES public.ticket_types(id) ON DELETE SET NULL,
  event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE RESTRICT,
  registration_id UUID REFERENCES public.event_registrations(id) ON DELETE SET NULL,
  user_id UUID NOT NULL,
  attendee_name VARCHAR(150) NOT NULL,
  attendee_phone VARCHAR(25),
  attendee_email VARCHAR(255),
  pass_token VARCHAR(128) UNIQUE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', -- 'ACTIVE', 'USED', 'CANCELLED', 'REVOKED'
  unit_price_paise INTEGER NOT NULL DEFAULT 0,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at TIMESTAMPTZ,
  revoked_reason TEXT,
  checked_in_at TIMESTAMPTZ,
  checked_in_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.waitlist_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
  ticket_type_id UUID REFERENCES public.ticket_types(id) ON DELETE SET NULL,
  user_id UUID NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(25) NOT NULL,
  email VARCHAR(255) NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  status VARCHAR(20) NOT NULL DEFAULT 'WAITING',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 5. PAYMENTS, WEBHOOK DEDUPLICATION, REFUNDS & ATTENDANCE EXTENSIONS
-- ------------------------------------------------------------------------------

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_schema='public' AND table_name='payment_orders' AND constraint_name='payment_orders_user_id_fkey') THEN
    ALTER TABLE public.payment_orders DROP CONSTRAINT payment_orders_user_id_fkey;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_schema='public' AND table_name='payments' AND constraint_name='payments_user_id_fkey') THEN
    ALTER TABLE public.payments DROP CONSTRAINT payments_user_id_fkey;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_schema='public' AND table_name='event_passes' AND constraint_name='event_passes_user_id_fkey') THEN
    ALTER TABLE public.event_passes DROP CONSTRAINT event_passes_user_id_fkey;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_schema='public' AND table_name='registration_consents' AND constraint_name='registration_consents_user_id_fkey') THEN
    ALTER TABLE public.registration_consents DROP CONSTRAINT registration_consents_user_id_fkey;
  END IF;
END $$;

ALTER TABLE public.payment_orders
  ADD COLUMN IF NOT EXISTS event_id UUID REFERENCES public.thezar_events(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS ticket_order_id UUID REFERENCES public.ticket_orders(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL;

ALTER TABLE public.payments
  ADD COLUMN IF NOT EXISTS event_id UUID REFERENCES public.thezar_events(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS ticket_order_id UUID REFERENCES public.ticket_orders(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL;

ALTER TABLE public.refunds
  ADD COLUMN IF NOT EXISTS ticket_order_id UUID REFERENCES public.ticket_orders(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS requested_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS refund_type VARCHAR(20) NOT NULL DEFAULT 'FULL',
  ADD COLUMN IF NOT EXISTS notes TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE TABLE IF NOT EXISTS public.payment_webhook_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  gateway VARCHAR(30) NOT NULL DEFAULT 'RAZORPAY',
  gateway_event_id VARCHAR(150) UNIQUE NOT NULL,
  event_type VARCHAR(80) NOT NULL,
  gateway_order_id VARCHAR(120),
  gateway_payment_id VARCHAR(120),
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status VARCHAR(30) NOT NULL DEFAULT 'RECEIVED',
  error_message TEXT,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.discount_redemptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  discount_code_id UUID NOT NULL REFERENCES public.discount_codes(id) ON DELETE CASCADE,
  ticket_order_id UUID NOT NULL REFERENCES public.ticket_orders(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  discount_paise INTEGER NOT NULL CHECK (discount_paise >= 0),
  redeemed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.event_attendance
  ADD COLUMN IF NOT EXISTS ticket_id UUID REFERENCES public.tickets(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS entry_location VARCHAR(150),
  ADD COLUMN IF NOT EXISTS is_manual_override BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS override_reason TEXT,
  ADD COLUMN IF NOT EXISTS override_authorized_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

-- ------------------------------------------------------------------------------
-- 6. VISUAL CMS, NAVIGATION, MEDIA LIBRARY & ADVERTISEMENT CAMPAIGNS
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.cms_pages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug VARCHAR(150) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  tamil_title VARCHAR(200),
  page_type VARCHAR(20) NOT NULL DEFAULT 'CUSTOM', -- 'SYSTEM', 'CUSTOM'
  seo_title VARCHAR(200),
  seo_description TEXT,
  og_image_url TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'PUBLISHED', -- 'DRAFT', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED'
  scheduled_publish_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.cms_sections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  page_id UUID NOT NULL REFERENCES public.cms_pages(id) ON DELETE CASCADE,
  internal_name VARCHAR(150) NOT NULL,
  block_type VARCHAR(50) NOT NULL,
  heading VARCHAR(300),
  tamil_heading VARCHAR(300),
  subheading VARCHAR(300),
  tamil_subheading VARCHAR(300),
  description TEXT,
  tamil_description TEXT,
  desktop_image_url TEXT,
  mobile_image_url TEXT,
  video_url TEXT,
  image_alt TEXT,
  button_text VARCHAR(120),
  tamil_button_text VARCHAR(120),
  button_href VARCHAR(300),
  secondary_button_text VARCHAR(120),
  secondary_button_href VARCHAR(300),
  layout_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  background_theme VARCHAR(40) NOT NULL DEFAULT 'ivory', -- 'burgundy', 'ivory', 'white', 'royal', 'gold-tint'
  alignment VARCHAR(20) NOT NULL DEFAULT 'left',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  status VARCHAR(20) NOT NULL DEFAULT 'PUBLISHED', -- 'DRAFT', 'PUBLISHED', 'SCHEDULED'
  scheduled_publish_at TIMESTAMPTZ,
  scheduled_expire_at TIMESTAMPTZ,
  content_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  modified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.cms_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  page_id UUID NOT NULL REFERENCES public.cms_pages(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  snapshot JSONB NOT NULL,
  change_summary TEXT,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.navigation_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  location VARCHAR(30) NOT NULL DEFAULT 'HEADER', -- 'HEADER', 'FOOTER_QUICK', 'FOOTER_SUPPORT'
  label VARCHAR(120) NOT NULL,
  tamil_label VARCHAR(120),
  href VARCHAR(300) NOT NULL,
  parent_id UUID REFERENCES public.navigation_items(id) ON DELETE CASCADE,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  open_in_new_tab BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.media_assets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  file_name VARCHAR(255) NOT NULL,
  storage_bucket VARCHAR(120) NOT NULL DEFAULT 'thezar-public-media',
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  mime_type VARCHAR(120) NOT NULL,
  file_size_bytes BIGINT NOT NULL DEFAULT 0,
  width INTEGER,
  height INTEGER,
  category VARCHAR(60) NOT NULL DEFAULT 'WEBSITE_ASSET',
  folder VARCHAR(100) NOT NULL DEFAULT 'general',
  alt_text TEXT,
  is_private BOOLEAN NOT NULL DEFAULT false,
  district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL,
  event_id UUID REFERENCES public.thezar_events(id) ON DELETE SET NULL,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.advertisement_campaigns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(200) NOT NULL,
  event_id UUID REFERENCES public.thezar_events(id) ON DELETE SET NULL,
  district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL,
  ad_type VARCHAR(50) NOT NULL, -- 'HOMEPAGE_BANNER', 'HERO_CAROUSEL', 'FULLSCREEN_POPUP', 'CENTERED_POPUP', 'ANNOUNCEMENT_BAR', 'FLOATING_CARD', 'INLINE_BANNER', 'SIDEBAR_AD', 'EVENT_CARD_PROMO', 'MOBILE_BOTTOM_SHEET', 'EXIT_INTENT_POPUP'
  desktop_poster_url TEXT,
  mobile_poster_url TEXT,
  heading VARCHAR(250),
  tamil_heading VARCHAR(250),
  description TEXT,
  tamil_description TEXT,
  cta_text VARCHAR(100),
  cta_href VARCHAR(300),
  target_pages JSONB NOT NULL DEFAULT '["/"]'::jsonb,
  target_audience VARCHAR(40) NOT NULL DEFAULT 'ALL',
  device_target VARCHAR(20) NOT NULL DEFAULT 'ALL', -- 'ALL', 'DESKTOP', 'MOBILE', 'TABLET'
  priority INTEGER NOT NULL DEFAULT 10,
  start_at TIMESTAMPTZ,
  end_at TIMESTAMPTZ,
  display_delay_ms INTEGER NOT NULL DEFAULT 1500,
  frequency VARCHAR(40) NOT NULL DEFAULT 'ONCE_PER_SESSION', -- 'ONCE_PER_SESSION', 'ONCE_PER_DAY', 'ONCE_PER_CAMPAIGN', 'EVERY_VISIT'
  dismiss_hours INTEGER NOT NULL DEFAULT 24,
  show_close_button BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.campaign_analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID NOT NULL REFERENCES public.advertisement_campaigns(id) ON DELETE CASCADE,
  event_type VARCHAR(30) NOT NULL CHECK (event_type IN ('IMPRESSION', 'CLICK', 'DISMISS', 'CONVERSION')),
  session_id VARCHAR(120),
  user_id UUID,
  page_path VARCHAR(300),
  device_type VARCHAR(20),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 7. NOTIFICATIONS, FAVOURITES, TESTIMONIALS, CERTIFICATES & AUDIT LOGS
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.notification_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(80) UNIQUE NOT NULL,
  name VARCHAR(150) NOT NULL,
  channel VARCHAR(20) NOT NULL DEFAULT 'IN_APP', -- 'IN_APP', 'EMAIL', 'SMS', 'WHATSAPP'
  subject VARCHAR(250),
  body_template TEXT NOT NULL,
  tamil_body_template TEXT,
  is_transactional BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  event_id UUID REFERENCES public.thezar_events(id) ON DELETE SET NULL,
  district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  channel VARCHAR(20) NOT NULL DEFAULT 'IN_APP',
  category VARCHAR(50) NOT NULL DEFAULT 'TRANSACTIONAL',
  status VARCHAR(20) NOT NULL DEFAULT 'SENT',
  is_read BOOLEAN NOT NULL DEFAULT false,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  sent_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notification_deliveries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  notification_id UUID REFERENCES public.notifications(id) ON DELETE CASCADE,
  recipient VARCHAR(255) NOT NULL,
  channel VARCHAR(20) NOT NULL,
  provider VARCHAR(60),
  provider_message_id VARCHAR(180),
  status VARCHAR(30) NOT NULL DEFAULT 'QUEUED', -- 'QUEUED', 'SENT', 'DELIVERED', 'FAILED', 'SKIPPED_UNCONFIGURED'
  attempts INTEGER NOT NULL DEFAULT 0,
  error_message TEXT,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.communication_preferences (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  email_enabled BOOLEAN NOT NULL DEFAULT true,
  sms_enabled BOOLEAN NOT NULL DEFAULT true,
  whatsapp_enabled BOOLEAN NOT NULL DEFAULT false,
  promotional_opt_in BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.favourites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_user_favourite_event UNIQUE (user_id, event_id)
);

CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES public.thezar_events(id) ON DELETE SET NULL,
  author_name VARCHAR(150) NOT NULL,
  author_role VARCHAR(150),
  district_name VARCHAR(100),
  quote TEXT NOT NULL,
  tamil_quote TEXT,
  avatar_url TEXT,
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  is_published BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.event_feedback (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  registration_id UUID REFERENCES public.event_registrations(id) ON DELETE SET NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comments TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.event_certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
  registration_id UUID REFERENCES public.event_registrations(id) ON DELETE SET NULL,
  ticket_id UUID REFERENCES public.tickets(id) ON DELETE SET NULL,
  user_id UUID NOT NULL,
  certificate_code VARCHAR(60) UNIQUE NOT NULL,
  certificate_type VARCHAR(60) NOT NULL DEFAULT 'PARTICIPATION',
  participant_name VARCHAR(150) NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at TIMESTAMPTZ
);

ALTER TABLE public.event_announcements
  ADD COLUMN IF NOT EXISTS district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL;

ALTER TABLE public.gallery_images
  ADD COLUMN IF NOT EXISTS district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL;

ALTER TABLE public.contact_enquiries
  ADD COLUMN IF NOT EXISTS event_id UUID REFERENCES public.thezar_events(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_schema='public' AND table_name='admin_audit_logs' AND constraint_name='admin_audit_logs_actor_id_fkey') THEN
    ALTER TABLE public.admin_audit_logs DROP CONSTRAINT admin_audit_logs_actor_id_fkey;
  END IF;
END $$;

ALTER TABLE public.admin_audit_logs
  ADD COLUMN IF NOT EXISTS event_id UUID REFERENCES public.thezar_events(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS previous_values JSONB,
  ADD COLUMN IF NOT EXISTS updated_values JSONB;

-- ------------------------------------------------------------------------------
-- 8. PERFORMANCE INDEXES
-- ------------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_events_lifecycle_vis ON public.thezar_events(lifecycle_status, visibility, is_archived);
CREATE INDEX IF NOT EXISTS idx_events_district ON public.thezar_events(district_id);
CREATE INDEX IF NOT EXISTS idx_events_platform_cat ON public.thezar_events(platform_category_id);
CREATE INDEX IF NOT EXISTS idx_event_reg_district ON public.event_registrations(district_id);
CREATE INDEX IF NOT EXISTS idx_ticket_types_event ON public.ticket_types(event_id, is_active);
CREATE INDEX IF NOT EXISTS idx_tickets_event_user ON public.tickets(event_id, user_id);
CREATE INDEX IF NOT EXISTS idx_tickets_pass_token ON public.tickets(pass_token);
CREATE INDEX IF NOT EXISTS idx_reservations_expires ON public.inventory_reservations(status, expires_at);
CREATE INDEX IF NOT EXISTS idx_ads_active_window ON public.advertisement_campaigns(is_active, start_at, end_at, priority);
CREATE INDEX IF NOT EXISTS idx_campaign_analytics_cid ON public.campaign_analytics(campaign_id, event_type, created_at);
CREATE INDEX IF NOT EXISTS idx_cms_sections_page ON public.cms_sections(page_id, display_order);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON public.admin_audit_logs(created_at DESC, actor_id, event_id, district_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read, created_at DESC);

-- ------------------------------------------------------------------------------
-- 9. ATOMIC DATABASE FUNCTIONS (TICKET INVENTORY, CHECK-IN, CODE GENERATION)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.event_reg_counters (
  event_code VARCHAR(30) PRIMARY KEY,
  current_counter BIGINT NOT NULL DEFAULT 0
);

CREATE OR REPLACE FUNCTION public.fn_generate_event_reg_code(p_event_code TEXT)
RETURNS TEXT AS $$
DECLARE
  v_code TEXT;
  v_counter BIGINT;
BEGIN
  v_code := UPPER(COALESCE(NULLIF(TRIM(p_event_code), ''), 'EVT'));
  INSERT INTO public.event_reg_counters (event_code, current_counter)
  VALUES (v_code, 1)
  ON CONFLICT (event_code)
  DO UPDATE SET current_counter = public.event_reg_counters.current_counter + 1
  RETURNING current_counter INTO v_counter;

  RETURN 'THZ-' || v_code || '-' || LPAD(v_counter::TEXT, 6, '0');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.fn_release_expired_reservations()
RETURNS INTEGER AS $$
DECLARE
  v_count INTEGER := 0;
  rec RECORD;
BEGIN
  FOR rec IN
    SELECT id, ticket_type_id, ticket_order_id, quantity
    FROM public.inventory_reservations
    WHERE status = 'ACTIVE' AND expires_at < NOW()
    FOR UPDATE SKIP LOCKED
  LOOP
    UPDATE public.inventory_reservations
    SET status = 'EXPIRED'
    WHERE id = rec.id;

    UPDATE public.ticket_types
    SET reserved_quantity = GREATEST(0, reserved_quantity - rec.quantity),
        updated_at = NOW()
    WHERE id = rec.ticket_type_id;

    UPDATE public.ticket_orders
    SET status = 'EXPIRED', updated_at = NOW()
    WHERE id = rec.ticket_order_id AND status IN ('RESERVED', 'PAYMENT_PENDING');

    v_count := v_count + 1;
  END LOOP;
  RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.fn_reserve_ticket_inventory(
  p_ticket_type_id UUID,
  p_quantity INTEGER,
  p_order_id UUID,
  p_user_id UUID,
  p_expires_at TIMESTAMPTZ
)
RETURNS BOOLEAN AS $$
DECLARE
  v_event_id UUID;
  v_total INTEGER;
  v_reserved INTEGER;
  v_sold INTEGER;
  v_available INTEGER;
BEGIN
  PERFORM public.fn_release_expired_reservations();

  SELECT event_id, total_quantity, reserved_quantity, sold_quantity
  INTO v_event_id, v_total, v_reserved, v_sold
  FROM public.ticket_types
  WHERE id = p_ticket_type_id AND is_active = true
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Ticket type not found or inactive';
  END IF;

  v_available := v_total - v_reserved - v_sold;
  IF v_available < p_quantity THEN
    RETURN false;
  END IF;

  UPDATE public.ticket_types
  SET reserved_quantity = reserved_quantity + p_quantity,
      updated_at = NOW()
  WHERE id = p_ticket_type_id;

  INSERT INTO public.inventory_reservations (
    ticket_order_id, ticket_type_id, event_id, user_id, quantity, status, expires_at
  ) VALUES (
    p_order_id, p_ticket_type_id, v_event_id, p_user_id, p_quantity, 'ACTIVE', p_expires_at
  );

  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.fn_confirm_ticket_order(p_order_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  rec RECORD;
BEGIN
  FOR rec IN
    SELECT id, ticket_type_id, quantity, status
    FROM public.inventory_reservations
    WHERE ticket_order_id = p_order_id AND status = 'ACTIVE'
    FOR UPDATE
  LOOP
    UPDATE public.inventory_reservations
    SET status = 'CONVERTED'
    WHERE id = rec.id;

    UPDATE public.ticket_types
    SET reserved_quantity = GREATEST(0, reserved_quantity - rec.quantity),
        sold_quantity = sold_quantity + rec.quantity,
        updated_at = NOW()
    WHERE id = rec.ticket_type_id;
  END LOOP;

  UPDATE public.ticket_orders
  SET status = 'PAID', updated_at = NOW()
  WHERE id = p_order_id;

  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
