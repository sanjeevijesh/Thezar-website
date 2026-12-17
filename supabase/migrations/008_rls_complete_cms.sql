-- ==============================================================================
-- THEZAR EVENTS PLATFORM - MIGRATION 008: STRICT RLS FOR COMPLETE CMS, HERO
-- BANNERS, ALBUMS, GALLERY, MEDIA & STORAGE BUCKETS
-- ==============================================================================

ALTER TABLE public.hero_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hero_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_albums ENABLE ROW LEVEL SECURITY;

-- Public read policies (strictly published & visible within active schedule window)
DROP POLICY IF EXISTS "Public read active hero banners" ON public.hero_banners;
CREATE POLICY "Public read active hero banners"
ON public.hero_banners FOR SELECT
USING (
  (
    status = 'PUBLISHED'
    AND is_visible = true
    AND (start_at IS NULL OR start_at <= NOW())
    AND (end_at IS NULL OR end_at > NOW())
  )
  OR public.is_super_admin()
);

DROP POLICY IF EXISTS "Super admin manage hero banners" ON public.hero_banners;
CREATE POLICY "Super admin manage hero banners"
ON public.hero_banners FOR ALL
USING (public.is_super_admin())
WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Public read hero settings" ON public.hero_settings;
CREATE POLICY "Public read hero settings"
ON public.hero_settings FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Super admin manage hero settings" ON public.hero_settings;
CREATE POLICY "Super admin manage hero settings"
ON public.hero_settings FOR ALL
USING (public.is_super_admin())
WITH CHECK (public.is_super_admin());

-- Gallery Albums & Images: Public reads published/non-archived; District Admin scoped to assigned district/event
DROP POLICY IF EXISTS "Public read published gallery albums" ON public.gallery_albums;
CREATE POLICY "Public read published gallery albums"
ON public.gallery_albums FOR SELECT
USING (
  (is_published = true AND is_archived = false)
  OR public.is_super_admin()
  OR (district_id IS NOT NULL AND public.is_district_admin_for_district(district_id))
  OR (event_id IS NOT NULL AND public.is_authorized_for_event(event_id))
);

DROP POLICY IF EXISTS "Authorized admins manage gallery albums" ON public.gallery_albums;
CREATE POLICY "Authorized admins manage gallery albums"
ON public.gallery_albums FOR ALL
USING (
  public.is_super_admin()
  OR (district_id IS NOT NULL AND public.is_district_admin_for_district(district_id))
  OR (event_id IS NOT NULL AND public.is_authorized_for_event(event_id))
)
WITH CHECK (
  public.is_super_admin()
  OR (district_id IS NOT NULL AND public.is_district_admin_for_district(district_id))
  OR (event_id IS NOT NULL AND public.is_authorized_for_event(event_id))
);

DROP POLICY IF EXISTS "Authorized admins manage gallery images" ON public.gallery_images;
CREATE POLICY "Authorized admins manage gallery images"
ON public.gallery_images FOR ALL
USING (
  public.is_super_admin()
  OR (district_id IS NOT NULL AND public.is_district_admin_for_district(district_id))
  OR (event_id IS NOT NULL AND public.is_authorized_for_event(event_id))
)
WITH CHECK (
  public.is_super_admin()
  OR (district_id IS NOT NULL AND public.is_district_admin_for_district(district_id))
  OR (event_id IS NOT NULL AND public.is_authorized_for_event(event_id))
);

-- Super Admin & scoped District Admin policies on CMS / Media / Enquiries
DROP POLICY IF EXISTS "Super admin manage cms pages" ON public.cms_pages;
CREATE POLICY "Super admin manage cms pages"
ON public.cms_pages FOR ALL
USING (public.is_super_admin())
WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Super admin manage cms sections" ON public.cms_sections;
CREATE POLICY "Super admin manage cms sections"
ON public.cms_sections FOR ALL
USING (public.is_super_admin())
WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Super admin manage cms versions" ON public.cms_versions;
CREATE POLICY "Super admin manage cms versions"
ON public.cms_versions FOR ALL
USING (public.is_super_admin())
WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Super admin manage navigation items" ON public.navigation_items;
CREATE POLICY "Super admin manage navigation items"
ON public.navigation_items FOR ALL
USING (public.is_super_admin())
WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Super admin manage site settings" ON public.site_settings;
CREATE POLICY "Super admin manage site settings"
ON public.site_settings FOR ALL
USING (public.is_super_admin())
WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Authorized admins manage media assets" ON public.media_assets;
CREATE POLICY "Authorized admins manage media assets"
ON public.media_assets FOR ALL
USING (
  public.is_super_admin()
  OR (district_id IS NOT NULL AND public.is_district_admin_for_district(district_id))
  OR (event_id IS NOT NULL AND public.is_authorized_for_event(event_id))
)
WITH CHECK (
  public.is_super_admin()
  OR (district_id IS NOT NULL AND public.is_district_admin_for_district(district_id))
  OR (event_id IS NOT NULL AND public.is_authorized_for_event(event_id))
);

-- Storage bucket policies (safe no-op if storage schema unavailable locally)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'storage' AND table_name = 'objects') THEN
    DROP POLICY IF EXISTS "Public read thezar public media" ON storage.objects;
    CREATE POLICY "Public read thezar public media"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'thezar-public-media');

    DROP POLICY IF EXISTS "Authorized admins upload public media" ON storage.objects;
    CREATE POLICY "Authorized admins upload public media"
    ON storage.objects FOR INSERT
    WITH CHECK (
      bucket_id = 'thezar-public-media'
      AND EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid()
          AND p.role IN ('SUPER_ADMIN', 'DISTRICT_ADMIN')
          AND p.is_active = true
      )
    );

    DROP POLICY IF EXISTS "Super admin manage private docs" ON storage.objects;
    CREATE POLICY "Super admin manage private docs"
    ON storage.objects FOR ALL
    USING (
      bucket_id = 'thezar-private-docs'
      AND public.is_super_admin()
    )
    WITH CHECK (
      bucket_id = 'thezar-private-docs'
      AND public.is_super_admin()
    );
  END IF;
END $$;
