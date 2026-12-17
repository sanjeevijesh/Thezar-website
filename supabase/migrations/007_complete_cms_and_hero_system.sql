-- ==============================================================================
-- THEZAR EVENTS PLATFORM - MIGRATION 007: COMPLETE DYNAMIC CMS, HERO BANNERS,
-- GALLERY ALBUMS, EXTENDED MEDIA LIBRARY & ENQUIRY WORKFLOW
-- Safe, additive migration preserving all existing data and tables.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. HERO BANNERS & CAROUSEL SETTINGS
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.hero_banners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(200) NOT NULL,
  subtitle VARCHAR(250),
  tamil_subtitle VARCHAR(250),
  description TEXT,
  banner_type VARCHAR(40) NOT NULL DEFAULT 'FEATURED_EVENT', -- 'FEATURED_EVENT', 'PROMOTIONAL', 'BRAND', 'ANNOUNCEMENT', 'UPCOMING_EVENT', 'SPONSORED'
  desktop_image_url TEXT NOT NULL,
  mobile_image_url TEXT,
  focal_point VARCHAR(40) NOT NULL DEFAULT 'center',
  cta_label VARCHAR(100) NOT NULL DEFAULT 'Explore Event',
  cta_href VARCHAR(300) NOT NULL DEFAULT '/events',
  secondary_cta_label VARCHAR(100),
  secondary_cta_href VARCHAR(300),
  event_id UUID REFERENCES public.thezar_events(id) ON DELETE SET NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT true,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  status VARCHAR(20) NOT NULL DEFAULT 'PUBLISHED', -- 'DRAFT', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED'
  start_at TIMESTAMPTZ,
  end_at TIMESTAMPTZ,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.hero_settings (
  id VARCHAR(40) PRIMARY KEY DEFAULT 'default',
  autoplay_enabled BOOLEAN NOT NULL DEFAULT true,
  autoplay_interval_ms INTEGER NOT NULL DEFAULT 3000 CHECK (autoplay_interval_ms BETWEEN 1500 AND 15000),
  transition_duration_ms INTEGER NOT NULL DEFAULT 650 CHECK (transition_duration_ms BETWEEN 200 AND 2000),
  infinite_loop BOOLEAN NOT NULL DEFAULT true,
  show_arrows BOOLEAN NOT NULL DEFAULT true,
  show_pagination BOOLEAN NOT NULL DEFAULT true,
  pause_on_hover BOOLEAN NOT NULL DEFAULT true,
  coverflow_intensity INTEGER NOT NULL DEFAULT 1 CHECK (coverflow_intensity BETWEEN 0 AND 3),
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.hero_settings (id)
VALUES ('default')
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 2. GALLERY ALBUMS & EXTENDED GALLERY / MEDIA METADATA
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.gallery_albums (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug VARCHAR(150) UNIQUE NOT NULL,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  cover_image_url TEXT,
  event_id UUID REFERENCES public.thezar_events(id) ON DELETE SET NULL,
  district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL,
  album_date DATE,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT true,
  is_archived BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.gallery_images
  ADD COLUMN IF NOT EXISTS album_id UUID REFERENCES public.gallery_albums(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS alt_text TEXT,
  ADD COLUMN IF NOT EXISTS focal_point VARCHAR(40) NOT NULL DEFAULT 'center',
  ADD COLUMN IF NOT EXISTS media_asset_id UUID REFERENCES public.media_assets(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE public.media_assets
  ADD COLUMN IF NOT EXISTS title VARCHAR(200),
  ADD COLUMN IF NOT EXISTS caption TEXT,
  ADD COLUMN IF NOT EXISTS focal_point VARCHAR(40) NOT NULL DEFAULT 'center',
  ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- ------------------------------------------------------------------------------
-- 3. EXTEND CMS PAGES, ANNOUNCEMENTS & CONTACT ENQUIRIES
-- ------------------------------------------------------------------------------

ALTER TABLE public.cms_pages
  ADD COLUMN IF NOT EXISTS is_noindex BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS canonical_url VARCHAR(300),
  ADD COLUMN IF NOT EXISTS og_title VARCHAR(200),
  ADD COLUMN IF NOT EXISTS og_description TEXT,
  ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ;

ALTER TABLE public.event_announcements
  ADD COLUMN IF NOT EXISTS cta_label VARCHAR(100),
  ADD COLUMN IF NOT EXISTS cta_href VARCHAR(300),
  ADD COLUMN IF NOT EXISTS start_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS end_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS display_order INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS background_variant VARCHAR(30) NOT NULL DEFAULT 'graphite';

ALTER TABLE public.contact_enquiries
  ADD COLUMN IF NOT EXISTS assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS admin_notes TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Seed missing system CMS pages idempotently
INSERT INTO public.cms_pages (slug, title, tamil_title, page_type, seo_title, seo_description, status)
VALUES
  ('gallery', 'Gallery', 'நினைவுத் தொகுப்பு', 'SYSTEM', 'Gallery — Moments & Memories | THEZAR Events', 'Explore the THEZAR Memory Collection through our diagonal infinite photo wall and curated event photo archive.', 'PUBLISHED'),
  ('privacy-policy', 'Privacy Policy', 'தனியுரிமைக் கொள்கை', 'SYSTEM', 'Privacy Policy | THEZAR Events', 'Privacy and data protection practices for THEZAR Events & Experiences.', 'PUBLISHED'),
  ('terms-and-conditions', 'Terms & Conditions', 'விதிமுறைகள் மற்றும் நிபந்தனைகள்', 'SYSTEM', 'Terms & Conditions | THEZAR Events', 'Terms governing participation, registration, and ticketing with THEZAR Events.', 'PUBLISHED'),
  ('refund-policy', 'Refund & Cancellation Policy', 'திருப்பிச் செலுத்தும் கொள்கை', 'SYSTEM', 'Refund Policy | THEZAR Events', 'Ticket refund and cancellation terms for THEZAR Events.', 'PUBLISHED')
ON CONFLICT (slug) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 4. PERFORMANCE INDEXES
-- ------------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_hero_banners_active ON public.hero_banners(status, is_visible, display_order);
CREATE INDEX IF NOT EXISTS idx_gallery_albums_pub ON public.gallery_albums(is_published, is_archived, display_order);
CREATE INDEX IF NOT EXISTS idx_gallery_images_album ON public.gallery_images(album_id, is_published, is_archived, display_order);
CREATE INDEX IF NOT EXISTS idx_media_assets_archived ON public.media_assets(is_archived, category, folder);
