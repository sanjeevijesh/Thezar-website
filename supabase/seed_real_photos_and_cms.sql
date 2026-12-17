-- ==============================================================================
-- THEZAR EVENTS: REAL EVENT PHOTOS, HERO BANNERS, EVENTS & CMS SEED
-- Safe & idempotent: run anytime in Supabase SQL Editor after migrations 001..008.
-- ==============================================================================

-- 1. Update Platform Event Categories with Real Event Photos
UPDATE public.platform_event_categories SET image_url = '/images/cake-thiruvila/hero-cake.jpg' WHERE slug = 'food-festivals';
UPDATE public.platform_event_categories SET image_url = '/images/events/wib-2026/wib-meetup-2026-banner.jpg' WHERE slug = 'womens-events';
UPDATE public.platform_event_categories SET image_url = '/images/categories/cultural-events.jpg' WHERE slug = 'cultural-events';
UPDATE public.platform_event_categories SET image_url = '/images/events/wib-2026/founders-table-discussion.jpg' WHERE slug = 'business-events';
UPDATE public.platform_event_categories SET image_url = '/images/events/wib-2026/interactive-forum-session.jpg' WHERE slug = 'workshops';
UPDATE public.platform_event_categories SET image_url = '/images/events/wib-2026/awards-table-display.jpg' WHERE slug = 'exhibitions';
UPDATE public.platform_event_categories SET image_url = '/images/events/wib-2026/welcome-briefing-stage.jpg' WHERE slug = 'educational-events';
UPDATE public.platform_event_categories SET image_url = '/images/events/wib-2026/dual-achievers-stage.jpg' WHERE slug = 'talent-competitions';
UPDATE public.platform_event_categories SET image_url = '/images/events/wib-2026/community-cake-celebration.jpg' WHERE slug = 'community-gatherings';
UPDATE public.platform_event_categories SET image_url = '/images/events/wib-2026/engaged-audience-session.jpg' WHERE slug = 'conferences';

-- 2. Upsert All 6 Featured & Upcoming Events with Real Event Photos
INSERT INTO public.thezar_events (
  slug, code, name, tamil_name, tagline, short_description, description, event_type,
  organizer_name, cover_image_url, desktop_banner_url, mobile_banner_url, thumbnail_url, og_image_url,
  venue_name, registration_fee_paise, currency, date_tba, is_free, is_featured, registration_enabled,
  status, lifecycle_status, registration_availability, visibility, district_id, platform_category_id, published_at
) VALUES (
  'cake-thiruvila', 'CT', 'Cake Thiruvila', 'கேக் திருவிழா', 'Where Every Slice Tells a Story.', 'A celebration of sweetness, skill & imagination in Kovilpatti.', 'Step into a world of sweetness, creativity and celebration. THEZAR proudly presents Cake Thiruvila, a festival dedicated to the art of baking, bringing together passionate bakers, creative minds and cake enthusiasts.', 'Food Festival & Competition',
  'THEZAR', '/images/cake-thiruvila/hero-cake.jpg', '/images/cake-thiruvila/hero-cake.jpg', '/images/cake-thiruvila/hero-cake.jpg', '/images/cake-thiruvila/cake-showcase.jpg', '/images/cake-thiruvila/hero-cake.jpg',
  'Kovilpatti, Tamil Nadu', 10000, 'INR', true, false, true, true,
  'REGISTRATION_OPEN', 'PUBLISHED', 'OPEN', 'PUBLIC',
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.platform_event_categories WHERE slug = 'food-festivals' LIMIT 1),
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  tamil_name = EXCLUDED.tamil_name,
  tagline = EXCLUDED.tagline,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  cover_image_url = EXCLUDED.cover_image_url,
  desktop_banner_url = EXCLUDED.desktop_banner_url,
  mobile_banner_url = EXCLUDED.mobile_banner_url,
  thumbnail_url = EXCLUDED.thumbnail_url,
  og_image_url = EXCLUDED.og_image_url,
  venue_name = EXCLUDED.venue_name,
  is_featured = EXCLUDED.is_featured,
  lifecycle_status = EXCLUDED.lifecycle_status,
  visibility = EXCLUDED.visibility,
  district_id = COALESCE(EXCLUDED.district_id, public.thezar_events.district_id),
  platform_category_id = COALESCE(EXCLUDED.platform_category_id, public.thezar_events.platform_category_id);

INSERT INTO public.thezar_events (
  slug, code, name, tamil_name, tagline, short_description, description, event_type,
  organizer_name, cover_image_url, desktop_banner_url, mobile_banner_url, thumbnail_url, og_image_url,
  venue_name, registration_fee_paise, currency, date_tba, is_free, is_featured, registration_enabled,
  status, lifecycle_status, registration_availability, visibility, district_id, platform_category_id, published_at
) VALUES (
  'tamil-nadu-culinary-championship-archive', 'CC', 'Tamil Nadu Culinary Championship (Archive)', 'தமிழ்நாடு சமையல் பெருவிழா', 'Celebrating Regional Culinary Heritage.', 'Historical THEZAR multi-district culinary championship archive.', 'Historical THEZAR multi-district culinary championship celebrating traditional recipes across Tamil Nadu. Preserved in the THEZAR archive.', 'Competition Archive',
  'THEZAR', '/cooking-hero-stage.jpg', '/cooking-hero-stage.jpg', '/cooking-hero-stage.jpg', '/cooking-hero-stage.jpg', '/cooking-hero-stage.jpg',
  'Tirunelveli & Chennai Archive', 0, 'INR', true, true, false, false,
  'COMPLETED', 'COMPLETED', 'CLOSED', 'PUBLIC',
  NULL,
  (SELECT id FROM public.platform_event_categories WHERE slug = 'talent-competitions' LIMIT 1),
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  tamil_name = EXCLUDED.tamil_name,
  tagline = EXCLUDED.tagline,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  cover_image_url = EXCLUDED.cover_image_url,
  desktop_banner_url = EXCLUDED.desktop_banner_url,
  mobile_banner_url = EXCLUDED.mobile_banner_url,
  thumbnail_url = EXCLUDED.thumbnail_url,
  og_image_url = EXCLUDED.og_image_url,
  venue_name = EXCLUDED.venue_name,
  is_featured = EXCLUDED.is_featured,
  lifecycle_status = EXCLUDED.lifecycle_status,
  visibility = EXCLUDED.visibility,
  district_id = COALESCE(EXCLUDED.district_id, public.thezar_events.district_id),
  platform_category_id = COALESCE(EXCLUDED.platform_category_id, public.thezar_events.platform_category_id);

INSERT INTO public.thezar_events (
  slug, code, name, tamil_name, tagline, short_description, description, event_type,
  organizer_name, cover_image_url, desktop_banner_url, mobile_banner_url, thumbnail_url, og_image_url,
  venue_name, registration_fee_paise, currency, date_tba, is_free, is_featured, registration_enabled,
  status, lifecycle_status, registration_availability, visibility, district_id, platform_category_id, published_at
) VALUES (
  'womens-leadership-meetup-tirunelveli', 'WLM', 'Women in Business Meetup 2026', 'வணிக மகளிர் சந்திப்பு 2026', 'Leadership, Enterprise & Community Celebration in Kovilpatti.', 'Bringing together women entrepreneurs, home bakers, and founders for inspiring keynotes, awards, and meaningful networking.', 'Hosted by THEZAR Events at Oscar Institute of Science & Management, Kovilpatti, the Women in Business Meetup celebrates women entrepreneurs across Southern Tamil Nadu with keynote dialogues, appreciation awards, community cake celebrations, and peer networking.', 'Community Meetup',
  'THEZAR', '/images/events/wib-2026/wib-meetup-2026-banner.jpg', '/images/events/wib-2026/dual-achievers-stage.jpg', '/images/events/wib-2026/keynote-speaker-stage.jpg', '/images/events/wib-2026/wib-meetup-2026-banner.jpg', '/images/events/wib-2026/wib-meetup-2026-banner.jpg',
  'Oscar Institute of Science & Management, Kovilpatti', 25000, 'INR', false, false, false, true,
  'REGISTRATION_OPEN', 'PUBLISHED', 'OPEN', 'PUBLIC',
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.platform_event_categories WHERE slug = 'womens-events' LIMIT 1),
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  tamil_name = EXCLUDED.tamil_name,
  tagline = EXCLUDED.tagline,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  cover_image_url = EXCLUDED.cover_image_url,
  desktop_banner_url = EXCLUDED.desktop_banner_url,
  mobile_banner_url = EXCLUDED.mobile_banner_url,
  thumbnail_url = EXCLUDED.thumbnail_url,
  og_image_url = EXCLUDED.og_image_url,
  venue_name = EXCLUDED.venue_name,
  is_featured = EXCLUDED.is_featured,
  lifecycle_status = EXCLUDED.lifecycle_status,
  visibility = EXCLUDED.visibility,
  district_id = COALESCE(EXCLUDED.district_id, public.thezar_events.district_id),
  platform_category_id = COALESCE(EXCLUDED.platform_category_id, public.thezar_events.platform_category_id);

INSERT INTO public.thezar_events (
  slug, code, name, tamil_name, tagline, short_description, description, event_type,
  organizer_name, cover_image_url, desktop_banner_url, mobile_banner_url, thumbnail_url, og_image_url,
  venue_name, registration_fee_paise, currency, date_tba, is_free, is_featured, registration_enabled,
  status, lifecycle_status, registration_availability, visibility, district_id, platform_category_id, published_at
) VALUES (
  'sangamam-cultural-night-chennai', 'SCN', 'Sangamam Cultural Night', 'சங்கமம் கலை இரவு', 'Heritage, Rhythm & Living Tradition.', 'Classical dance, folk percussion, and regional performing arts under one stage.', 'An evening celebrating classical Bharatanatyam, regional music ensembles, and curated cultural showcases bringing together artists and audiences across Chennai.', 'Cultural Showcase',
  'THEZAR', '/images/categories/cultural-events.jpg?v=2', '/images/categories/cultural-events.jpg?v=2', '/images/categories/cultural-events.jpg?v=2', '/images/categories/cultural-events.jpg?v=2', '/images/categories/cultural-events.jpg?v=2',
  'Chennai, Tamil Nadu', 0, 'INR', true, true, false, true,
  'REGISTRATION_OPEN', 'PUBLISHED', 'OPEN', 'PUBLIC',
  (SELECT id FROM public.districts WHERE code = 'CHE' LIMIT 1),
  (SELECT id FROM public.platform_event_categories WHERE slug = 'cultural-events' LIMIT 1),
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  tamil_name = EXCLUDED.tamil_name,
  tagline = EXCLUDED.tagline,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  cover_image_url = EXCLUDED.cover_image_url,
  desktop_banner_url = EXCLUDED.desktop_banner_url,
  mobile_banner_url = EXCLUDED.mobile_banner_url,
  thumbnail_url = EXCLUDED.thumbnail_url,
  og_image_url = EXCLUDED.og_image_url,
  venue_name = EXCLUDED.venue_name,
  is_featured = EXCLUDED.is_featured,
  lifecycle_status = EXCLUDED.lifecycle_status,
  visibility = EXCLUDED.visibility,
  district_id = COALESCE(EXCLUDED.district_id, public.thezar_events.district_id),
  platform_category_id = COALESCE(EXCLUDED.platform_category_id, public.thezar_events.platform_category_id);

INSERT INTO public.thezar_events (
  slug, code, name, tamil_name, tagline, short_description, description, event_type,
  organizer_name, cover_image_url, desktop_banner_url, mobile_banner_url, thumbnail_url, og_image_url,
  venue_name, registration_fee_paise, currency, date_tba, is_free, is_featured, registration_enabled,
  status, lifecycle_status, registration_availability, visibility, district_id, platform_category_id, published_at
) VALUES (
  'founders-and-creators-forum-coimbatore', 'FCF', 'Founders & Creators Forum', 'நிறுவனர்கள் மற்றும் படைப்பாளர்கள் மாநாடு', 'Ideas That Build Regional Momentum.', 'Curated conversations and networking for local founders, makers, and brand builders.', 'Join regional entrepreneurs, designers, and independent studio founders in Coimbatore for structured networking sessions and candid growth stories.', 'Business & Networking',
  'THEZAR', '/images/events/wib-2026/founders-table-discussion.jpg', '/images/events/wib-2026/networking-circle-candid.jpg', '/images/events/wib-2026/stage-leadership-address.jpg', '/images/events/wib-2026/founders-table-discussion.jpg', '/images/events/wib-2026/founders-table-discussion.jpg',
  'Coimbatore, Tamil Nadu', 30000, 'INR', true, false, false, true,
  'REGISTRATION_OPEN', 'PUBLISHED', 'OPEN', 'PUBLIC',
  (SELECT id FROM public.districts WHERE code = 'CBE' LIMIT 1),
  (SELECT id FROM public.platform_event_categories WHERE slug = 'business-events' LIMIT 1),
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  tamil_name = EXCLUDED.tamil_name,
  tagline = EXCLUDED.tagline,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  cover_image_url = EXCLUDED.cover_image_url,
  desktop_banner_url = EXCLUDED.desktop_banner_url,
  mobile_banner_url = EXCLUDED.mobile_banner_url,
  thumbnail_url = EXCLUDED.thumbnail_url,
  og_image_url = EXCLUDED.og_image_url,
  venue_name = EXCLUDED.venue_name,
  is_featured = EXCLUDED.is_featured,
  lifecycle_status = EXCLUDED.lifecycle_status,
  visibility = EXCLUDED.visibility,
  district_id = COALESCE(EXCLUDED.district_id, public.thezar_events.district_id),
  platform_category_id = COALESCE(EXCLUDED.platform_category_id, public.thezar_events.platform_category_id);

INSERT INTO public.thezar_events (
  slug, code, name, tamil_name, tagline, short_description, description, event_type,
  organizer_name, cover_image_url, desktop_banner_url, mobile_banner_url, thumbnail_url, og_image_url,
  venue_name, registration_fee_paise, currency, date_tba, is_free, is_featured, registration_enabled,
  status, lifecycle_status, registration_availability, visibility, district_id, platform_category_id, published_at
) VALUES (
  'artisan-craft-workshop-madurai', 'ACW', 'Artisan Craft Workshop', 'கைவினைப் பயிற்சிப் பட்டறை', 'Learn by Making Together.', 'Hands-on studio workshop guided by master craftspeople and educators.', 'An intimate, practical studio workshop in Madurai celebrating artisanal skills, tactile craft, and collaborative learning.', 'Hands-On Workshop',
  'THEZAR', '/images/events/wib-2026/interactive-forum-session.jpg', '/images/events/wib-2026/smiling-community-trio.jpg', '/images/events/wib-2026/women-entrepreneurs-trio.jpg', '/images/events/wib-2026/interactive-forum-session.jpg', '/images/events/wib-2026/interactive-forum-session.jpg',
  'Madurai, Tamil Nadu', 15000, 'INR', true, false, false, true,
  'REGISTRATION_OPEN', 'PUBLISHED', 'OPEN', 'PUBLIC',
  (SELECT id FROM public.districts WHERE code = 'MDU' LIMIT 1),
  (SELECT id FROM public.platform_event_categories WHERE slug = 'workshops' LIMIT 1),
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  tamil_name = EXCLUDED.tamil_name,
  tagline = EXCLUDED.tagline,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  cover_image_url = EXCLUDED.cover_image_url,
  desktop_banner_url = EXCLUDED.desktop_banner_url,
  mobile_banner_url = EXCLUDED.mobile_banner_url,
  thumbnail_url = EXCLUDED.thumbnail_url,
  og_image_url = EXCLUDED.og_image_url,
  venue_name = EXCLUDED.venue_name,
  is_featured = EXCLUDED.is_featured,
  lifecycle_status = EXCLUDED.lifecycle_status,
  visibility = EXCLUDED.visibility,
  district_id = COALESCE(EXCLUDED.district_id, public.thezar_events.district_id),
  platform_category_id = COALESCE(EXCLUDED.platform_category_id, public.thezar_events.platform_category_id);

-- 3. Seed Hero Banners & Carousel Settings
INSERT INTO public.hero_settings (id, autoplay_enabled, autoplay_interval_ms, transition_duration_ms, infinite_loop, show_arrows, show_pagination, pause_on_hover, coverflow_intensity)
VALUES ('default', true, 3000, 650, true, true, true, true, 1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.hero_banners (title, subtitle, description, banner_type, desktop_image_url, mobile_image_url, focal_point, cta_label, cta_href, event_id, display_order, is_featured, is_visible, status)
SELECT 'Cake Thiruvila', 'கேக் திருவிழா • Kovilpatti', 'A celebration of sweetness, skill & imagination curated by THEZAR Events.', 'FEATURED_EVENT', '/images/cake-thiruvila/hero-cake.jpg', '/images/cake-thiruvila/hero-cake.jpg', 'center', 'Register Now', '/events/cake-thiruvila',
  (SELECT id FROM public.thezar_events WHERE slug = 'cake-thiruvila' LIMIT 1), 1, true, true, 'PUBLISHED'
WHERE NOT EXISTS (SELECT 1 FROM public.hero_banners WHERE title = 'Cake Thiruvila');
INSERT INTO public.hero_banners (title, subtitle, description, banner_type, desktop_image_url, mobile_image_url, focal_point, cta_label, cta_href, event_id, display_order, is_featured, is_visible, status)
SELECT 'Women in Business Meetup 2026', 'Kovilpatti, Thoothukudi', 'Celebrating women founders, entrepreneurs, and community leaders across Tamil Nadu.', 'UPCOMING_EVENT', '/images/events/wib-2026/wib-meetup-2026-banner.jpg', '/images/events/wib-2026/keynote-speaker-stage.jpg', 'center', 'Explore Meetup', '/events/womens-leadership-meetup-tirunelveli',
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1), 2, false, true, 'PUBLISHED'
WHERE NOT EXISTS (SELECT 1 FROM public.hero_banners WHERE title = 'Women in Business Meetup 2026');
INSERT INTO public.hero_banners (title, subtitle, description, banner_type, desktop_image_url, mobile_image_url, focal_point, cta_label, cta_href, event_id, display_order, is_featured, is_visible, status)
SELECT 'THEZAR Memory Archive', 'Moments Worth Remembering', 'Relive vibrant celebrations, stage honors, and candid connections from every gathering.', 'BRAND', '/images/events/wib-2026/community-cake-celebration.jpg', '/images/events/wib-2026/community-cake-celebration.jpg', 'center', 'Open Gallery', '/gallery',
  NULL, 3, false, true, 'PUBLISHED'
WHERE NOT EXISTS (SELECT 1 FROM public.hero_banners WHERE title = 'THEZAR Memory Archive');

-- 4. Seed Gallery Albums
INSERT INTO public.gallery_albums (slug, name, description, cover_image_url, event_id, district_id, display_order, is_featured, is_published, is_archived)
VALUES ('cake-thiruvila', 'Cake Thiruvila Showcase', 'Curated celebration cakes, sugar florals, and championship moments.', '/images/cake-thiruvila/hero-cake.jpg',
  (SELECT id FROM public.thezar_events WHERE slug = 'cake-thiruvila' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1), 1, true, true, false)
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, cover_image_url = EXCLUDED.cover_image_url;
INSERT INTO public.gallery_albums (slug, name, description, cover_image_url, event_id, district_id, display_order, is_featured, is_published, is_archived)
VALUES ('women-in-business-2026', 'Women in Business Meetup 2026', 'Keynotes, mementos, networking circles, and community celebration in Kovilpatti.', '/images/events/wib-2026/wib-meetup-2026-banner.jpg',
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1), 2, true, true, false)
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, cover_image_url = EXCLUDED.cover_image_url;

-- 5. Seed All 32 Real Event Gallery Photographs
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'cake-thiruvila' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'cake-thiruvila' LIMIT 1),
  'Three-Tiered Ivory & Burgundy Celebration Cake', 'Delicate buttercream, edible gold leaf, and crimson florals curated for Cake Thiruvila.', 'Three-Tiered Ivory & Burgundy Celebration Cake', 'Cake Creations', '/images/cake-thiruvila/hero-cake.jpg',
  true, true, true, false, 1
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/cake-thiruvila/hero-cake.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Women in Business Meetup 2026, Kovilpatti', 'Organizers welcoming guests beside the signature THEZAR Events stage display at Oscar Institute, Kovilpatti.', 'Women in Business Meetup 2026, Kovilpatti', 'Event Highlights', '/images/events/wib-2026/wib-meetup-2026-banner.jpg',
  true, true, true, false, 2
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/wib-meetup-2026-banner.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Honoring Women Entrepreneurs on Stage', 'Celebrating resilient founders with THEZAR Events appreciation awards in Kovilpatti.', 'Honoring Women Entrepreneurs on Stage', 'Awards & Recognition', '/images/events/wib-2026/dual-achievers-stage.jpg',
  true, true, true, false, 3
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/dual-achievers-stage.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'The Grand Cake Competition Winner Trophy', 'Commemorative THEZAR Events trophy honoring the champion of The Grand Cake Competition.', 'The Grand Cake Competition Winner Trophy', 'Awards & Recognition', '/images/events/wib-2026/grand-cake-winner-trophy.jpg',
  true, true, true, false, 4
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/grand-cake-winner-trophy.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Community Cake Cutting Celebration', 'Entrepreneurs, hosts, and attendees gathered together around the celebration cake.', 'Community Cake Cutting Celebration', 'Celebration Moments', '/images/events/wib-2026/community-cake-celebration.jpg',
  false, true, true, false, 5
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/community-cake-celebration.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Keynote Inspiration from the Stage', 'Sharing entrepreneurial stories, local growth strategies, and real-world insights.', 'Keynote Inspiration from the Stage', 'Keynote & Stage', '/images/events/wib-2026/keynote-speaker-stage.jpg',
  false, true, true, false, 6
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/keynote-speaker-stage.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'cake-thiruvila' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'cake-thiruvila' LIMIT 1),
  'Artisan Piping & Gold Leaf Craftsmanship', 'Precision hand-piped buttercream and gold detailing in live showcase preparation.', 'Artisan Piping & Gold Leaf Craftsmanship', 'Baking Moments', '/images/cake-thiruvila/artisan-decorating.jpg',
  true, true, true, false, 7
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/cake-thiruvila/artisan-decorating.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Vibrant Networking Circle', 'Post-session conversations connecting founders, makers, and community mentors.', 'Vibrant Networking Circle', 'Networking & Community', '/images/events/wib-2026/networking-circle-candid.jpg',
  false, true, true, false, 8
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/networking-circle-candid.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'THEZAR Commemorative Crest Shield', 'Engraved golden memento crafted exclusively for Women in Business Meetup 2026 honorees.', 'THEZAR Commemorative Crest Shield', 'Awards & Recognition', '/images/events/wib-2026/thezar-wib-shield-closeup.jpg',
  false, true, true, false, 9
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/thezar-wib-shield-closeup.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'cake-thiruvila' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'cake-thiruvila' LIMIT 1),
  'Curated Cake Exhibition Display', 'Assorted signature cakes prepared and styled for judging and public showcase.', 'Curated Cake Exhibition Display', 'Event Highlights', '/images/cake-thiruvila/cake-showcase.jpg',
  true, true, true, false, 10
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/cake-thiruvila/cake-showcase.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Awards & Mementos Showcase Table', 'Row of wooden plaques and golden awards prepared prior to the recognition ceremony.', 'Awards & Mementos Showcase Table', 'Awards & Recognition', '/images/events/wib-2026/awards-table-display.jpg',
  false, true, true, false, 11
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/awards-table-display.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Candid Smiles & Shared Momentum', 'Three business leaders sharing ideas in natural daylight between summit sessions.', 'Candid Smiles & Shared Momentum', 'Networking & Community', '/images/events/wib-2026/smiling-community-trio.jpg',
  false, true, true, false, 12
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/smiling-community-trio.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'cake-thiruvila' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'cake-thiruvila' LIMIT 1),
  'Handcrafted Sugar Flowers & Chocolate Curls', 'Macro artistry in tempered chocolate and sculpted sugar botanicals.', 'Handcrafted Sugar Flowers & Chocolate Curls', 'Cake Art', '/images/cake-thiruvila/sugar-artistry.jpg',
  true, true, true, false, 13
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/cake-thiruvila/sugar-artistry.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Excellence & Leadership Recognition Plaque', 'Crimson and gold THEZAR plaque celebrating inspiring entrepreneurship.', 'Excellence & Leadership Recognition Plaque', 'Awards & Recognition', '/images/events/wib-2026/thezar-excellence-plaque.jpg',
  false, true, true, false, 14
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/thezar-excellence-plaque.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Engaged Summit Audience', 'Local founders and aspiring women creators listening attentively during the morning session.', 'Engaged Summit Audience', 'Event Highlights', '/images/events/wib-2026/engaged-audience-session.jpg',
  false, true, true, false, 15
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/engaged-audience-session.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Stage Memento Presentation Ceremony', 'Honoring remarkable women entrepreneurs under golden stage drapes.', 'Stage Memento Presentation Ceremony', 'Awards & Recognition', '/images/events/wib-2026/memento-presentation-01.jpg',
  false, true, true, false, 16
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/memento-presentation-01.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Three Founders Together at THEZAR', 'Smiling portrait of participants celebrating milestones together at the meetup.', 'Three Founders Together at THEZAR', 'Networking & Community', '/images/events/wib-2026/women-entrepreneurs-trio.jpg',
  false, true, true, false, 17
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/women-entrepreneurs-trio.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Evening Signature Celebration Cake', 'Chocolate truffle celebration cake crafted for the Kovilpatti milestone gathering.', 'Evening Signature Celebration Cake', 'Celebration Moments', '/images/events/wib-2026/celebration-cake-vertical.jpg',
  false, true, true, false, 18
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/celebration-cake-vertical.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Interactive Speaker & Audience Dialogue', 'Open Q&A session sparking practical conversations on building regional brands.', 'Interactive Speaker & Audience Dialogue', 'Keynote & Stage', '/images/events/wib-2026/interactive-forum-session.jpg',
  false, true, true, false, 19
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/interactive-forum-session.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Co-Hosts Opening the Ceremony', 'Organizers introducing featured entrepreneurs and community partners on stage.', 'Co-Hosts Opening the Ceremony', 'Keynote & Stage', '/images/events/wib-2026/cohosts-on-stage.jpg',
  false, true, true, false, 20
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/cohosts-on-stage.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Community Portrait Before Golden Drapes', 'Participants, organizers, and speakers gathered for a warm milestone portrait.', 'Community Portrait Before Golden Drapes', 'Celebration Moments', '/images/events/wib-2026/group-portrait-stage.jpg',
  false, true, true, false, 21
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/group-portrait-stage.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Appreciation Plaque Presentation', 'Presenting framed recognition awards to standout district contributors.', 'Appreciation Plaque Presentation', 'Awards & Recognition', '/images/events/wib-2026/memento-presentation-03.jpg',
  false, true, true, false, 22
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/memento-presentation-03.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Leadership Voice on Stage', 'Addressing the hall with reflections on creative independence and mentorship.', 'Leadership Voice on Stage', 'Keynote & Stage', '/images/events/wib-2026/stage-leadership-address.jpg',
  false, true, true, false, 23
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/stage-leadership-address.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Founders Roundtable Dialogue', 'Meaningful cross-table exchange on scaling independent local ventures.', 'Founders Roundtable Dialogue', 'Networking & Community', '/images/events/wib-2026/founders-table-discussion.jpg',
  false, true, true, false, 24
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/founders-table-discussion.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Warm Welcome & Guest Facilitation', 'Honoring special guests on the Kovilpatti stage with heartfelt appreciation.', 'Warm Welcome & Guest Facilitation', 'Event Highlights', '/images/events/wib-2026/honoring-guest-orange-saree.jpg',
  false, true, true, false, 25
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/honoring-guest-orange-saree.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Candid Front-Row Moments', 'Guests sharing smiles and reflections during the afternoon showcase.', 'Candid Front-Row Moments', 'Networking & Community', '/images/events/wib-2026/audience-candid-portraits.jpg',
  false, true, true, false, 26
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/audience-candid-portraits.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Recognizing Emerging Talent', 'Honorees accepting THEZAR appreciation shields amid warm applause.', 'Recognizing Emerging Talent', 'Awards & Recognition', '/images/events/wib-2026/memento-portrait-stage.jpg',
  false, true, true, false, 27
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/memento-portrait-stage.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Achievers Trio on Stage', 'Celebrating shared accomplishments at Women in Business Meetup 2026.', 'Achievers Trio on Stage', 'Awards & Recognition', '/images/events/wib-2026/achievers-trio-stage.jpg',
  false, true, true, false, 28
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/achievers-trio-stage.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Pre-Session Briefing & Stage Coordination', 'Hosts coordinating speaker schedules and ceremony run-of-show.', 'Pre-Session Briefing & Stage Coordination', 'Event Highlights', '/images/events/wib-2026/welcome-briefing-stage.jpg',
  false, true, true, false, 29
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/welcome-briefing-stage.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Mentor Preparation & Stage Strategy', 'Behind-the-scenes mentoring conversation shaping the summit workshop.', 'Mentor Preparation & Stage Strategy', 'Networking & Community', '/images/events/wib-2026/stage-dialogue-setup.jpg',
  false, true, true, false, 30
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/stage-dialogue-setup.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Proud Memento Recognition Moment', 'Celebrating dedication and community entrepreneurship under stage spotlights.', 'Proud Memento Recognition Moment', 'Awards & Recognition', '/images/events/wib-2026/memento-presentation-04.jpg',
  false, true, true, false, 31
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/memento-presentation-04.jpg');
INSERT INTO public.gallery_images (event_id, district_id, album_id, title, caption, alt_text, category, image_url, is_promotional, is_featured, is_published, is_archived, display_order)
SELECT
  (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1),
  (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
  (SELECT id FROM public.gallery_albums WHERE slug = 'women-in-business-2026' LIMIT 1),
  'Joyful Recognition & Community Applause', 'Capturing genuine pride as honorees hold their THEZAR mementos.', 'Joyful Recognition & Community Applause', 'Awards & Recognition', '/images/events/wib-2026/memento-presentation-05.jpg',
  false, true, true, false, 32
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_images WHERE image_url = '/images/events/wib-2026/memento-presentation-05.jpg');

-- 6. Seed All Media Library Assets
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'hero-cake.jpg', 'Cake Thiruvila three-tiered celebration cake', 'thezar-public-media', '/images/cake-thiruvila/hero-cake.jpg', '/images/cake-thiruvila/hero-cake.jpg',
  'image/jpeg', 240000, 'EVENT_POSTER', 'cake-thiruvila',
  'Cake Thiruvila three-tiered celebration cake', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'cake-thiruvila' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/cake-thiruvila/hero-cake.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'cake-showcase.jpg', 'Curated cake exhibition display', 'thezar-public-media', '/images/cake-thiruvila/cake-showcase.jpg', '/images/cake-thiruvila/cake-showcase.jpg',
  'image/jpeg', 210000, 'GALLERY', 'cake-thiruvila',
  'Curated cake exhibition display', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'cake-thiruvila' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/cake-thiruvila/cake-showcase.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'artisan-decorating.jpg', 'Artisan baker decorating cake', 'thezar-public-media', '/images/cake-thiruvila/artisan-decorating.jpg', '/images/cake-thiruvila/artisan-decorating.jpg',
  'image/jpeg', 195000, 'GALLERY', 'cake-thiruvila',
  'Artisan baker decorating cake', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'cake-thiruvila' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/cake-thiruvila/artisan-decorating.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'sugar-artistry.jpg', 'Sugar flowers and chocolate artistry', 'thezar-public-media', '/images/cake-thiruvila/sugar-artistry.jpg', '/images/cake-thiruvila/sugar-artistry.jpg',
  'image/jpeg', 185000, 'GALLERY', 'cake-thiruvila',
  'Sugar flowers and chocolate artistry', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'cake-thiruvila' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/cake-thiruvila/sugar-artistry.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'hero-stage.jpg', 'THEZAR Events main stage', 'thezar-public-media', '/hero-stage.jpg', '/hero-stage.jpg',
  'image/jpeg', 280000, 'HERO_BANNER', 'platform',
  'THEZAR Events main stage', false, false, NULL
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/hero-stage.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'wib-meetup-2026-banner.jpg', 'Women in Business Meetup 2026, Kovilpatti', 'thezar-public-media', '/images/events/wib-2026/wib-meetup-2026-banner.jpg', '/images/events/wib-2026/wib-meetup-2026-banner.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Women in Business Meetup 2026, Kovilpatti', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/wib-meetup-2026-banner.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'dual-achievers-stage.jpg', 'Honoring Women Entrepreneurs on Stage', 'thezar-public-media', '/images/events/wib-2026/dual-achievers-stage.jpg', '/images/events/wib-2026/dual-achievers-stage.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Honoring Women Entrepreneurs on Stage', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/dual-achievers-stage.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'grand-cake-winner-trophy.jpg', 'The Grand Cake Competition Winner Trophy', 'thezar-public-media', '/images/events/wib-2026/grand-cake-winner-trophy.jpg', '/images/events/wib-2026/grand-cake-winner-trophy.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'The Grand Cake Competition Winner Trophy', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'cake-thiruvila' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/grand-cake-winner-trophy.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'community-cake-celebration.jpg', 'Community Cake Cutting Celebration', 'thezar-public-media', '/images/events/wib-2026/community-cake-celebration.jpg', '/images/events/wib-2026/community-cake-celebration.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Community Cake Cutting Celebration', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/community-cake-celebration.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'keynote-speaker-stage.jpg', 'Keynote Inspiration from the Stage', 'thezar-public-media', '/images/events/wib-2026/keynote-speaker-stage.jpg', '/images/events/wib-2026/keynote-speaker-stage.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Keynote Inspiration from the Stage', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/keynote-speaker-stage.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'networking-circle-candid.jpg', 'Vibrant Networking Circle', 'thezar-public-media', '/images/events/wib-2026/networking-circle-candid.jpg', '/images/events/wib-2026/networking-circle-candid.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Vibrant Networking Circle', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/networking-circle-candid.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'thezar-wib-shield-closeup.jpg', 'THEZAR Commemorative Crest Shield', 'thezar-public-media', '/images/events/wib-2026/thezar-wib-shield-closeup.jpg', '/images/events/wib-2026/thezar-wib-shield-closeup.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'THEZAR Commemorative Crest Shield', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/thezar-wib-shield-closeup.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'awards-table-display.jpg', 'Awards & Mementos Showcase Table', 'thezar-public-media', '/images/events/wib-2026/awards-table-display.jpg', '/images/events/wib-2026/awards-table-display.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Awards & Mementos Showcase Table', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/awards-table-display.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'smiling-community-trio.jpg', 'Candid Smiles & Shared Momentum', 'thezar-public-media', '/images/events/wib-2026/smiling-community-trio.jpg', '/images/events/wib-2026/smiling-community-trio.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Candid Smiles & Shared Momentum', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/smiling-community-trio.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'thezar-excellence-plaque.jpg', 'Excellence & Leadership Recognition Plaque', 'thezar-public-media', '/images/events/wib-2026/thezar-excellence-plaque.jpg', '/images/events/wib-2026/thezar-excellence-plaque.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Excellence & Leadership Recognition Plaque', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/thezar-excellence-plaque.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'engaged-audience-session.jpg', 'Engaged Summit Audience', 'thezar-public-media', '/images/events/wib-2026/engaged-audience-session.jpg', '/images/events/wib-2026/engaged-audience-session.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Engaged Summit Audience', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/engaged-audience-session.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'memento-presentation-01.jpg', 'Stage Memento Presentation Ceremony', 'thezar-public-media', '/images/events/wib-2026/memento-presentation-01.jpg', '/images/events/wib-2026/memento-presentation-01.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Stage Memento Presentation Ceremony', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/memento-presentation-01.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'women-entrepreneurs-trio.jpg', 'Three Founders Together at THEZAR', 'thezar-public-media', '/images/events/wib-2026/women-entrepreneurs-trio.jpg', '/images/events/wib-2026/women-entrepreneurs-trio.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Three Founders Together at THEZAR', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/women-entrepreneurs-trio.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'celebration-cake-vertical.jpg', 'Evening Signature Celebration Cake', 'thezar-public-media', '/images/events/wib-2026/celebration-cake-vertical.jpg', '/images/events/wib-2026/celebration-cake-vertical.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Evening Signature Celebration Cake', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/celebration-cake-vertical.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'interactive-forum-session.jpg', 'Interactive Speaker & Audience Dialogue', 'thezar-public-media', '/images/events/wib-2026/interactive-forum-session.jpg', '/images/events/wib-2026/interactive-forum-session.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Interactive Speaker & Audience Dialogue', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/interactive-forum-session.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'cohosts-on-stage.jpg', 'Co-Hosts Opening the Ceremony', 'thezar-public-media', '/images/events/wib-2026/cohosts-on-stage.jpg', '/images/events/wib-2026/cohosts-on-stage.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Co-Hosts Opening the Ceremony', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/cohosts-on-stage.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'group-portrait-stage.jpg', 'Community Portrait Before Golden Drapes', 'thezar-public-media', '/images/events/wib-2026/group-portrait-stage.jpg', '/images/events/wib-2026/group-portrait-stage.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Community Portrait Before Golden Drapes', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/group-portrait-stage.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'memento-presentation-03.jpg', 'Appreciation Plaque Presentation', 'thezar-public-media', '/images/events/wib-2026/memento-presentation-03.jpg', '/images/events/wib-2026/memento-presentation-03.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Appreciation Plaque Presentation', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/memento-presentation-03.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'stage-leadership-address.jpg', 'Leadership Voice on Stage', 'thezar-public-media', '/images/events/wib-2026/stage-leadership-address.jpg', '/images/events/wib-2026/stage-leadership-address.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Leadership Voice on Stage', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/stage-leadership-address.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'founders-table-discussion.jpg', 'Founders Roundtable Dialogue', 'thezar-public-media', '/images/events/wib-2026/founders-table-discussion.jpg', '/images/events/wib-2026/founders-table-discussion.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Founders Roundtable Dialogue', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'cake-thiruvila' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/founders-table-discussion.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'honoring-guest-orange-saree.jpg', 'Warm Welcome & Guest Facilitation', 'thezar-public-media', '/images/events/wib-2026/honoring-guest-orange-saree.jpg', '/images/events/wib-2026/honoring-guest-orange-saree.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Warm Welcome & Guest Facilitation', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/honoring-guest-orange-saree.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'audience-candid-portraits.jpg', 'Candid Front-Row Moments', 'thezar-public-media', '/images/events/wib-2026/audience-candid-portraits.jpg', '/images/events/wib-2026/audience-candid-portraits.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Candid Front-Row Moments', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/audience-candid-portraits.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'memento-portrait-stage.jpg', 'Recognizing Emerging Talent', 'thezar-public-media', '/images/events/wib-2026/memento-portrait-stage.jpg', '/images/events/wib-2026/memento-portrait-stage.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Recognizing Emerging Talent', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/memento-portrait-stage.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'achievers-trio-stage.jpg', 'Achievers Trio on Stage', 'thezar-public-media', '/images/events/wib-2026/achievers-trio-stage.jpg', '/images/events/wib-2026/achievers-trio-stage.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Achievers Trio on Stage', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/achievers-trio-stage.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'welcome-briefing-stage.jpg', 'Pre-Session Briefing & Stage Coordination', 'thezar-public-media', '/images/events/wib-2026/welcome-briefing-stage.jpg', '/images/events/wib-2026/welcome-briefing-stage.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Pre-Session Briefing & Stage Coordination', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/welcome-briefing-stage.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'stage-dialogue-setup.jpg', 'Mentor Preparation & Stage Strategy', 'thezar-public-media', '/images/events/wib-2026/stage-dialogue-setup.jpg', '/images/events/wib-2026/stage-dialogue-setup.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Mentor Preparation & Stage Strategy', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'cake-thiruvila' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/stage-dialogue-setup.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'memento-presentation-04.jpg', 'Proud Memento Recognition Moment', 'thezar-public-media', '/images/events/wib-2026/memento-presentation-04.jpg', '/images/events/wib-2026/memento-presentation-04.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Proud Memento Recognition Moment', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/memento-presentation-04.jpg');
INSERT INTO public.media_assets (file_name, title, storage_bucket, storage_path, public_url, mime_type, file_size_bytes, category, folder, alt_text, is_private, is_archived, event_id)
SELECT 'memento-presentation-05.jpg', 'Joyful Recognition & Community Applause', 'thezar-public-media', '/images/events/wib-2026/memento-presentation-05.jpg', '/images/events/wib-2026/memento-presentation-05.jpg',
  'image/jpeg', 175000, 'GALLERY', 'wib-2026',
  'Joyful Recognition & Community Applause', false, false, (SELECT id FROM public.thezar_events WHERE slug = 'womens-leadership-meetup-tirunelveli' LIMIT 1)
WHERE NOT EXISTS (SELECT 1 FROM public.media_assets WHERE public_url = '/images/events/wib-2026/memento-presentation-05.jpg');

-- 7. Update Homepage Hero Image & OG Defaults
UPDATE public.cms_sections SET
  desktop_image_url = '/images/events/wib-2026/community-cake-celebration.jpg',
  mobile_image_url = '/images/events/wib-2026/keynote-speaker-stage.jpg'
WHERE internal_name = 'homepage_hero';

UPDATE public.cms_pages SET og_image_url = '/images/events/wib-2026/wib-meetup-2026-banner.jpg' WHERE slug IN ('home', 'about', 'gallery');

-- 8. Clean any existing em-dash characters from previously seeded CMS/event rows
UPDATE public.cms_pages
SET seo_title = REPLACE(REPLACE(seo_title, ' ' || chr(8212) || ' ', ': '), chr(8212), ',')
WHERE seo_title LIKE '%' || chr(8212) || '%';

UPDATE public.cms_sections
SET
  heading = REPLACE(REPLACE(heading, ' ' || chr(8212) || ' ', ', '), chr(8212), ','),
  description = REPLACE(REPLACE(description, ' ' || chr(8212) || ' ', ', '), chr(8212), ',')
WHERE heading LIKE '%' || chr(8212) || '%' OR description LIKE '%' || chr(8212) || '%';

UPDATE public.thezar_events
SET
  description = REPLACE(REPLACE(description, ' ' || chr(8212) || ' ', ', '), chr(8212), ','),
  tamil_description = REPLACE(REPLACE(tamil_description, ' ' || chr(8212) || ' ', ': '), chr(8212), ':')
WHERE description LIKE '%' || chr(8212) || '%' OR tamil_description LIKE '%' || chr(8212) || '%';

UPDATE public.gallery_images
SET
  title = REPLACE(REPLACE(title, ' ' || chr(8212) || ' ', ', '), chr(8212), ','),
  caption = REPLACE(REPLACE(caption, ' ' || chr(8212) || ' ', ', '), chr(8212), ',')
WHERE title LIKE '%' || chr(8212) || '%' OR caption LIKE '%' || chr(8212) || '%';

UPDATE public.media_assets
SET
  title = REPLACE(REPLACE(title, ' ' || chr(8212) || ' ', ', '), chr(8212), ','),
  alt_text = REPLACE(REPLACE(alt_text, ' ' || chr(8212) || ' ', ', '), chr(8212), ',')
WHERE title LIKE '%' || chr(8212) || '%' OR alt_text LIKE '%' || chr(8212) || '%';
