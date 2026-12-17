-- ==============================================================================
-- THEZAR EVENTS PLATFORM - MIGRATION 004: CAKE THIRUVILA & MULTI-EVENT ENGINE
-- Extends the existing THEZAR schema without removing historical championship data.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. SITE SETTINGS & POLICY VERSIONS
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.site_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key VARCHAR(100) UNIQUE NOT NULL,
    value JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.policy_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    policy_type VARCHAR(50) NOT NULL, -- 'PRIVACY', 'TERMS', 'REFUND', 'RULES'
    version VARCHAR(30) NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    is_approved BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT false,
    effective_from TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_policy_type_version UNIQUE (policy_type, version)
);

-- ------------------------------------------------------------------------------
-- 2. REUSABLE EVENTS, CATEGORIES & SCHEDULES
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.thezar_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug VARCHAR(120) UNIQUE NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL, -- e.g. 'CT' for Cake Thiruvila
    name VARCHAR(200) NOT NULL,
    tamil_name VARCHAR(200),
    tagline VARCHAR(300),
    description TEXT NOT NULL,
    cover_image_url TEXT,
    event_date DATE, -- NULL means To Be Announced
    event_start_time TIME,
    event_end_time TIME,
    timezone VARCHAR(60) NOT NULL DEFAULT 'Asia/Kolkata',
    venue_name VARCHAR(250), -- NULL means To Be Announced
    venue_address TEXT,
    registration_fee_paise INTEGER NOT NULL DEFAULT 10000 CHECK (registration_fee_paise >= 0),
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    registration_open_at TIMESTAMPTZ,
    registration_close_at TIMESTAMPTZ,
    status VARCHAR(30) NOT NULL DEFAULT 'REGISTRATION_OPEN', -- 'UPCOMING', 'REGISTRATION_OPEN', 'REGISTRATION_CLOSED', 'COMPLETED', 'CANCELLED'
    is_featured BOOLEAN NOT NULL DEFAULT false,
    announcement_bar_text TEXT,
    eligibility_summary TEXT,
    rules_summary TEXT,
    highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.event_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
    slug VARCHAR(120) NOT NULL,
    name VARCHAR(150) NOT NULL,
    tamil_name VARCHAR(150),
    description TEXT NOT NULL,
    image_url TEXT,
    eligibility TEXT,
    participation_instructions TEXT,
    preparation_requirements TEXT,
    judging_criteria JSONB NOT NULL DEFAULT '[]'::jsonb,
    rules TEXT,
    is_published BOOLEAN NOT NULL DEFAULT false,
    is_draft BOOLEAN NOT NULL DEFAULT true,
    registration_open BOOLEAN NOT NULL DEFAULT true,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_event_category_slug UNIQUE (event_id, slug)
);

CREATE TABLE IF NOT EXISTS public.event_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
    activity_name VARCHAR(200) NOT NULL,
    activity_date DATE,
    start_time VARCHAR(30),
    end_time VARCHAR(30),
    location VARCHAR(200),
    description TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'PROPOSED', -- 'PROPOSED', 'CONFIRMED', 'LIVE', 'COMPLETED', 'DELAYED'
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. PARTICIPANT REGISTRATIONS & CONSENT RECORDS
-- ------------------------------------------------------------------------------

CREATE SEQUENCE IF NOT EXISTS public.cake_thiruvila_reg_seq START 1;

CREATE TABLE IF NOT EXISTS public.event_registrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    registration_code VARCHAR(30) UNIQUE NOT NULL, -- e.g. THZ-CT-000001
    event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE RESTRICT,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    category_id UUID REFERENCES public.event_categories(id) ON DELETE SET NULL,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL,
    district VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    date_of_birth DATE,
    guardian_name VARCHAR(150),
    guardian_phone VARCHAR(20),
    cake_name VARCHAR(200),
    experience_level VARCHAR(50), -- 'HOME_BAKER', 'AMATEUR', 'PROFESSIONAL', 'STUDENT'
    participant_description TEXT,
    special_requirements TEXT,
    fee_paise INTEGER NOT NULL DEFAULT 10000,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT', -- 'DRAFT', 'PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED', 'REJECTED'
    payment_status VARCHAR(30) NOT NULL DEFAULT 'UNPAID', -- 'UNPAID', 'PENDING', 'PAID', 'FAILED', 'CANCELLED', 'REFUNDED'
    eligibility_status VARCHAR(30) NOT NULL DEFAULT 'PENDING_REVIEW', -- 'PENDING_REVIEW', 'APPROVED', 'FLAGGED'
    policy_version_accepted VARCHAR(50),
    consent_accepted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_user_event_registration UNIQUE (event_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_event_reg_code ON public.event_registrations(registration_code);
CREATE INDEX IF NOT EXISTS idx_event_reg_event ON public.event_registrations(event_id);
CREATE INDEX IF NOT EXISTS idx_event_reg_user ON public.event_registrations(user_id);
CREATE INDEX IF NOT EXISTS idx_event_reg_status ON public.event_registrations(status, payment_status);

CREATE OR REPLACE FUNCTION public.generate_event_registration_code(event_code TEXT)
RETURNS TEXT AS $$
DECLARE
    seq_val BIGINT;
BEGIN
    seq_val := nextval('public.cake_thiruvila_reg_seq');
    RETURN 'THZ-' || UPPER(COALESCE(NULLIF(event_code, ''), 'CT')) || '-' || LPAD(seq_val::TEXT, 6, '0');
END;
$$ LANGUAGE plpgsql;

CREATE TABLE IF NOT EXISTS public.registration_consents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    registration_id UUID NOT NULL REFERENCES public.event_registrations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    privacy_version VARCHAR(30) NOT NULL,
    terms_version VARCHAR(30) NOT NULL,
    refund_version VARCHAR(30) NOT NULL,
    rules_version VARCHAR(30) NOT NULL,
    ip_address VARCHAR(64),
    user_agent TEXT,
    accepted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 4. PAYMENT ORDERS, TRANSACTIONS & REFUNDS (RAZORPAY)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.payment_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    registration_id UUID NOT NULL REFERENCES public.event_registrations(id) ON DELETE RESTRICT,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    gateway VARCHAR(30) NOT NULL DEFAULT 'RAZORPAY',
    gateway_order_id VARCHAR(120) UNIQUE NOT NULL,
    amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    receipt_number VARCHAR(80) UNIQUE NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'CREATED', -- 'CREATED', 'ATTEMPTED', 'PAID', 'FAILED', 'CANCELLED'
    is_test_mode BOOLEAN NOT NULL DEFAULT true,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_order_id UUID NOT NULL REFERENCES public.payment_orders(id) ON DELETE RESTRICT,
    registration_id UUID NOT NULL REFERENCES public.event_registrations(id) ON DELETE RESTRICT,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    gateway VARCHAR(30) NOT NULL DEFAULT 'RAZORPAY',
    gateway_order_id VARCHAR(120) NOT NULL,
    gateway_payment_id VARCHAR(120) UNIQUE,
    gateway_signature TEXT,
    amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    method VARCHAR(50), -- 'upi', 'card', 'netbanking', 'wallet'
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'CAPTURED', 'FAILED', 'CANCELLED', 'REFUNDED'
    verified_via VARCHAR(30), -- 'SIGNATURE', 'WEBHOOK', 'RECONCILE'
    failure_reason TEXT,
    receipt_url TEXT,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.refunds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_id UUID NOT NULL REFERENCES public.payments(id) ON DELETE RESTRICT,
    registration_id UUID NOT NULL REFERENCES public.event_registrations(id) ON DELETE RESTRICT,
    gateway_refund_id VARCHAR(120) UNIQUE,
    amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
    reason TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'INITIATED', -- 'INITIATED', 'PROCESSED', 'FAILED'
    initiated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    processed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 5. DIGITAL QR EVENT PASSES & ATTENDANCE
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.event_passes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    registration_id UUID UNIQUE NOT NULL REFERENCES public.event_registrations(id) ON DELETE CASCADE,
    event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    pass_token VARCHAR(128) UNIQUE NOT NULL, -- Opaque cryptographically random token
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE', -- 'ACTIVE', 'REVOKED', 'USED'
    issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    revoked_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.event_attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES public.thezar_events(id) ON DELETE CASCADE,
    registration_id UUID UNIQUE NOT NULL REFERENCES public.event_registrations(id) ON DELETE CASCADE,
    pass_id UUID NOT NULL REFERENCES public.event_passes(id) ON DELETE CASCADE,
    checked_in_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    check_in_method VARCHAR(30) NOT NULL DEFAULT 'QR_SCAN', -- 'QR_SCAN', 'MANUAL_ID'
    checked_in_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    notes TEXT
);

-- ------------------------------------------------------------------------------
-- 6. ANNOUNCEMENTS, GALLERY, ENQUIRIES & ADMIN AUDIT LOGS
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.event_announcements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID REFERENCES public.thezar_events(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT', -- 'DRAFT', 'PUBLISHED'
    is_pinned BOOLEAN NOT NULL DEFAULT false,
    published_at TIMESTAMPTZ,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.gallery_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID REFERENCES public.thezar_events(id) ON DELETE SET NULL,
    title VARCHAR(200) NOT NULL,
    caption TEXT,
    category VARCHAR(60) NOT NULL DEFAULT 'Cake Creations', -- 'Cake Creations', 'Baking Moments', 'Cake Art', 'Event Highlights'
    image_url TEXT NOT NULL,
    is_promotional BOOLEAN NOT NULL DEFAULT true,
    is_published BOOLEAN NOT NULL DEFAULT true,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.contact_enquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL,
    registration_code VARCHAR(30),
    category VARCHAR(80) NOT NULL,
    subject VARCHAR(250) NOT NULL,
    message TEXT NOT NULL,
    consent_accepted BOOLEAN NOT NULL DEFAULT true,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN', -- 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'
    admin_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    actor_role VARCHAR(50),
    action VARCHAR(120) NOT NULL,
    entity_type VARCHAR(80) NOT NULL,
    entity_id VARCHAR(120),
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    ip_address VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 7. ROW LEVEL SECURITY POLICIES
-- ------------------------------------------------------------------------------

ALTER TABLE public.thezar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_passes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_enquiries ENABLE ROW LEVEL SECURITY;

-- Public read access for published events, categories, schedules, announcements, gallery
CREATE POLICY "Public read events" ON public.thezar_events FOR SELECT USING (true);
CREATE POLICY "Public read published categories" ON public.event_categories FOR SELECT USING (is_published = true);
CREATE POLICY "Public read schedules" ON public.event_schedules FOR SELECT USING (true);
CREATE POLICY "Public read published announcements" ON public.event_announcements FOR SELECT USING (status = 'PUBLISHED');
CREATE POLICY "Public read published gallery" ON public.gallery_images FOR SELECT USING (is_published = true);

-- Participants can only read/write their own registrations, orders, payments, passes
CREATE POLICY "Users read own registrations" ON public.event_registrations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own registrations" ON public.event_registrations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own draft registrations" ON public.event_registrations FOR UPDATE USING (auth.uid() = user_id AND status IN ('DRAFT', 'PENDING_PAYMENT'));
CREATE POLICY "Users read own payment orders" ON public.payment_orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users read own payments" ON public.payments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users read own passes" ON public.event_passes FOR SELECT USING (auth.uid() = user_id);

-- Anyone can submit an enquiry
CREATE POLICY "Public insert enquiries" ON public.contact_enquiries FOR INSERT WITH CHECK (true);
