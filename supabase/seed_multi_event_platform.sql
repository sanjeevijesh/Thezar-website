-- ==============================================================================
-- THEZAR EVENTS PLATFORM - MASTER SEED & CAKE THIRUVILA MIGRATION
-- Preserves Cake Thiruvila (₹100, Kovilpatti/Thoothukudi, 4 categories, schedule,
-- gallery, announcements) while elevating THEZAR Events to the parent platform.
-- ==============================================================================

-- 1. Enrich Tamil Nadu Districts with Tamil names, banner photos & display order
UPDATE public.districts SET tamil_name = 'தூத்துக்குடி', description = 'Coastal pearl city and home to Kovilpatti, hosting flagship cultural & community festivals.', banner_url = '/images/districts/thoothukudi.jpg', display_order = 1 WHERE code = 'TUT';
UPDATE public.districts SET tamil_name = 'திருநெல்வேலி', description = 'Home to THEZAR Secretariat Office and regional heritage events.', banner_url = '/images/districts/tirunelveli.jpg', display_order = 2 WHERE code = 'TVL';
UPDATE public.districts SET tamil_name = 'அரியலூர்', banner_url = '/images/districts/ariyalur.jpg', display_order = 3 WHERE slug = 'ariyalur';
UPDATE public.districts SET tamil_name = 'செங்கல்பட்டு', banner_url = '/images/districts/chengalpattu.jpg', display_order = 4 WHERE slug = 'chengalpattu';
UPDATE public.districts SET tamil_name = 'சென்னை', description = 'Metropolitan hub for conferences, exhibitions, creative workshops, and summits.', banner_url = '/images/districts/chennai.jpg', display_order = 5 WHERE code = 'CHE';
UPDATE public.districts SET tamil_name = 'கோயம்புத்தூர்', description = 'Industrial and educational hub for business networking, workshops, and youth events.', banner_url = '/images/districts/coimbatore.jpg', display_order = 6 WHERE code = 'CBE';
UPDATE public.districts SET tamil_name = 'கடலூர்', banner_url = '/images/districts/cuddalore.jpg', display_order = 7 WHERE slug = 'cuddalore';
UPDATE public.districts SET tamil_name = 'தர்மபுரி', banner_url = '/images/districts/dharmapuri.jpg', display_order = 8 WHERE slug = 'dharmapuri';
UPDATE public.districts SET tamil_name = 'மதுரை', description = 'Cultural capital hosting culinary festivals, talent showcases, and community gatherings.', display_order = 9 WHERE code = 'MDU';
UPDATE public.districts SET tamil_name = 'திருச்சிராப்பள்ளி', description = 'Central Tamil Nadu gateway for educational, cultural, and community programs.', display_order = 10 WHERE code = 'TRY';
UPDATE public.districts SET tamil_name = 'சேலம்', description = 'Western regional center for exhibitions, culinary fairs, and artisan showcases.', display_order = 11 WHERE code = 'SLM';
UPDATE public.districts SET tamil_name = 'தென்காசி', description = 'Southern green foothills district celebrating local talent and community events.', display_order = 12 WHERE code = 'TKS';
UPDATE public.districts SET tamil_name = 'கன்னியாகுமரி', description = 'Southernmost coastal district hosting cultural gatherings and creative showcases.', display_order = 13 WHERE code = 'KKI';
UPDATE public.districts SET tamil_name = 'விருதுநகர்', description = 'Southern commercial center supporting entrepreneurship and culinary events.', display_order = 14 WHERE code = 'VNR';

-- 2. Seed Platform Event Categories (Multi-Event Types)
INSERT INTO public.platform_event_categories (slug, name, tamil_name, description, icon, image_url, display_order)
VALUES
  ('food-festivals', 'Food Festivals', 'உணவுத் திருவிழாக்கள்', 'Culinary celebrations, baking festivals, and regional food showcases.', 'Utensils', '/images/categories/food-festivals.jpg', 1),
  ('womens-events', 'Women''s Events', 'மகளிர் நிகழ்வுகள்', 'Women''s meetups, leadership circles, and community empowerment gatherings.', 'Users', '/images/categories/womens-events.jpg', 2),
  ('cultural-events', 'Cultural Events', 'கலாச்சார நிகழ்வுகள்', 'Festivals celebrating music, heritage, art, and regional traditions.', 'Music', '/images/categories/cultural-events.jpg', 3),
  ('business-events', 'Business & Networking', 'வணிக மற்றும் தொடர்பு நிகழ்வுகள்', 'Entrepreneur meetups, founder mixers, and industry networking forums.', 'Briefcase', '/images/categories/business-events.jpg', 4),
  ('workshops', 'Workshops', 'பயிற்சிப் பட்டறைகள்', 'Hands-on masterclasses and skill-building workshops led by practitioners.', 'Lightbulb', '/images/categories/workshops.jpg', 5),
  ('exhibitions', 'Exhibitions', 'கண்காட்சிகள்', 'Curated exhibitions for artisans, creators, startups, and local brands.', 'Image', '/images/categories/exhibitions.jpg', 6),
  ('educational-events', 'Educational Events', 'கல்வி நிகழ்வுகள்', 'Seminars, academic summits, and youth mentorship programs.', 'GraduationCap', '/images/categories/educational-events.jpg', 7),
  ('talent-competitions', 'Talent Competitions', 'திறன் போட்டிகள்', 'Structured stage and creative competitions recognizing emerging talent.', 'Trophy', '/images/categories/talent-competitions.jpg', 8),
  ('community-gatherings', 'Community Gatherings', 'சமூக ஒன்றுகூடல்கள்', 'Meaningful neighbourhood and regional community celebrations.', 'UsersRound', '/images/categories/community-gatherings.jpg', 9),
  ('conferences', 'Conferences', 'மாநாடுகள்', 'Multi-session conferences, panels, and keynote summits.', 'Mic', '/images/categories/conferences.jpg', 10)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  tamil_name = EXCLUDED.tamil_name,
  description = EXCLUDED.description,
  icon = EXCLUDED.icon,
  image_url = EXCLUDED.image_url;

-- 3. Migrate Cake Thiruvila into Multi-Event Architecture (preserving ₹100, Kovilpatti, TUT district)
WITH tut AS (SELECT id FROM public.districts WHERE code = 'TUT' LIMIT 1),
     food_cat AS (SELECT id FROM public.platform_event_categories WHERE slug = 'food-festivals' LIMIT 1)
UPDATE public.thezar_events
SET
  platform_category_id = (SELECT id FROM food_cat),
  event_type = 'Food Festival & Competition',
  short_description = 'A celebration of sweetness, skill & imagination in Kovilpatti.',
  tamil_description = 'பேக்கிங் கலை, படைப்பாற்றல் மற்றும் திறமையைக் கொண்டாடும் இனிமையான திருவிழா.',
  organizer_name = 'THEZAR',
  organizer_phone = '+91 99447 04699',
  organizer_email = 'thezarevents@gmail.com',
  district_id = (SELECT id FROM tut),
  desktop_banner_url = '/images/cake-thiruvila/hero-cake.jpg',
  mobile_banner_url = '/images/cake-thiruvila/hero-cake.jpg',
  thumbnail_url = '/images/cake-thiruvila/cake-showcase.jpg',
  og_image_url = '/images/cake-thiruvila/hero-cake.jpg',
  date_tba = true,
  registration_enabled = true,
  is_free = false,
  visibility = 'PUBLIC',
  lifecycle_status = 'PUBLISHED',
  registration_availability = 'OPEN',
  published_at = COALESCE(published_at, NOW()),
  seo_title = 'Cake Thiruvila (கேக் திருவிழா) | THEZAR Events',
  seo_description = 'Join Cake Thiruvila by THEZAR in Kovilpatti. Explore categories, guidelines, and register online for ₹100.'
WHERE slug = 'cake-thiruvila';

-- Link Cake Thiruvila to Thoothukudi district in event_districts
INSERT INTO public.event_districts (event_id, district_id, venue_name, is_primary)
SELECT e.id, d.id, COALESCE(e.venue_name, 'Kovilpatti, Tamil Nadu'), true
FROM public.thezar_events e, public.districts d
WHERE e.slug = 'cake-thiruvila' AND d.code = 'TUT'
ON CONFLICT (event_id, district_id) DO NOTHING;

-- Create default ₹100.00 Ticket Type for Cake Thiruvila if not exists
INSERT INTO public.ticket_types (
  event_id, name, tamil_name, description, price_paise, currency,
  total_quantity, min_per_order, max_per_order, is_refundable, is_active, display_order
)
SELECT
  e.id,
  'Participant Entry Pass',
  'பங்கேற்பாளர் நுழைவுச் சீட்டு',
  'Official Cake Thiruvila participant registration & Digital QR Event Pass.',
  10000,
  'INR',
  1000,
  1,
  1,
  false,
  true,
  1
FROM public.thezar_events e
WHERE e.slug = 'cake-thiruvila'
  AND NOT EXISTS (SELECT 1 FROM public.ticket_types t WHERE t.event_id = e.id);

-- Backfill district_id on existing Cake Thiruvila registrations
UPDATE public.event_registrations r
SET district_id = d.id
FROM public.districts d
WHERE r.district_id IS NULL
  AND LOWER(r.district) = LOWER(d.name);

-- 4. Seed Default Site Settings & Legal Policy Versions
INSERT INTO public.site_settings (key, value)
VALUES
  ('brand_identity', '{
    "organizationName": "THEZAR",
    "platformName": "THEZAR Events",
    "tagline": "Where Experiences Become Memories.",
    "logo": "/logo.png",
    "phone": "+91 99447 04699",
    "email": "thezarevents@gmail.com",
    "address": "Tirunelveli 627001, Tamil Nadu",
    "officeLabel": "THEZAR Secretariat Office",
    "techPartner": "Powered by Kaira Technologies",
    "maintenanceMode": false
  }'::jsonb),
  ('seo_defaults', '{
    "siteTitle": "THEZAR Events | Where Experiences Become Memories",
    "metaDescription": "Discover extraordinary events, celebrate talent, connect with communities and be part of unforgettable experiences with THEZAR across Tamil Nadu.",
    "ogImage": "/logo.png"
  }'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- 5. Seed Dynamic Navigation Items
INSERT INTO public.navigation_items (location, label, tamil_label, href, display_order, is_visible)
SELECT * FROM (VALUES
  ('HEADER', 'Home', 'முகப்பு', '/', 1, true),
  ('HEADER', 'About Us', 'எங்களைப் பற்றி', '/about', 2, true),
  ('HEADER', 'Events', 'நிகழ்வுகள்', '/events', 3, true),
  ('HEADER', 'Districts', 'மாவட்டங்கள்', '/districts', 4, true),
  ('HEADER', 'Categories', 'பிரிவுகள்', '/categories', 5, true),
  ('HEADER', 'Gallery', 'புகைப்படத் தொகுப்பு', '/gallery', 6, true),
  ('HEADER', 'Contact', 'தொடர்பு', '/contact', 7, true),
  ('FOOTER_QUICK', 'Home', 'முகப்பு', '/', 1, true),
  ('FOOTER_QUICK', 'About Us', 'எங்களைப் பற்றி', '/about', 2, true),
  ('FOOTER_QUICK', 'Events', 'நிகழ்வுகள்', '/events', 3, true),
  ('FOOTER_QUICK', 'Districts', 'மாவட்டங்கள்', '/districts', 4, true),
  ('FOOTER_QUICK', 'Categories', 'பிரிவுகள்', '/categories', 5, true),
  ('FOOTER_QUICK', 'Contact Us', 'தொடர்பு கொள்ள', '/contact', 6, true),
  ('FOOTER_SUPPORT', 'Explore Events', 'நிகழ்வுகளைக் காண்க', '/events', 1, true),
  ('FOOTER_SUPPORT', 'Participant Login', 'பங்கேற்பாளர் உள்நுழைவு', '/login', 2, true),
  ('FOOTER_SUPPORT', 'My Dashboard', 'என் டாஷ்போர்டு', '/dashboard', 3, true),
  ('FOOTER_SUPPORT', 'Frequently Asked Questions', 'அடிக்கடி கேட்கப்படும் கேள்விகள்', '/faq', 4, true),
  ('FOOTER_SUPPORT', 'Event Guidelines', 'விதிமுறைகள்', '/rules', 5, true)
) AS v(location, label, tamil_label, href, display_order, is_visible)
WHERE NOT EXISTS (SELECT 1 FROM public.navigation_items LIMIT 1);

-- 6. Seed CMS Pages & Dynamic Homepage Sections
INSERT INTO public.cms_pages (slug, title, tamil_title, page_type, seo_title, seo_description, status)
VALUES
  ('home', 'Home', 'முகப்பு', 'SYSTEM', 'THEZAR Events | Where Experiences Become Memories', 'Discover extraordinary events, celebrate talent, connect with communities and be part of unforgettable experiences with THEZAR.', 'PUBLISHED'),
  ('about', 'About THEZAR', 'THEZAR பற்றி', 'SYSTEM', 'About Us | THEZAR Events', 'Learn about THEZAR, our mission to celebrate creativity, build communities, and host meaningful experiences across Tamil Nadu.', 'PUBLISHED'),
  ('events', 'All Events', 'அனைத்து நிகழ்வுகள்', 'SYSTEM', 'Events | THEZAR Events', 'Explore upcoming and featured events organized by THEZAR across districts.', 'PUBLISHED'),
  ('districts', 'Districts', 'மாவட்டங்கள்', 'SYSTEM', 'Districts | THEZAR Events', 'Discover THEZAR events and local chapters across Tamil Nadu districts.', 'PUBLISHED'),
  ('categories', 'Event Categories', 'நிகழ்வுப் பிரிவுகள்', 'SYSTEM', 'Event Categories | THEZAR Events', 'Browse event categories across culinary, cultural, business, women empowerment, and workshops.', 'PUBLISHED'),
  ('faq', 'Frequently Asked Questions', 'கேள்வி பதில்', 'SYSTEM', 'FAQ | THEZAR Events', 'Answers to common questions about registration, ticketing, QR passes, and event guidelines.', 'PUBLISHED'),
  ('contact', 'Contact Us', 'தொடர்பு கொள்ள', 'SYSTEM', 'Contact | THEZAR Events', 'Get in touch with the THEZAR Secretariat Office in Tirunelveli.', 'PUBLISHED')
ON CONFLICT (slug) DO NOTHING;

WITH home_page AS (SELECT id FROM public.cms_pages WHERE slug = 'home' LIMIT 1)
INSERT INTO public.cms_sections (
  page_id, internal_name, block_type, heading, tamil_heading, subheading, tamil_subheading,
  description, tamil_description, desktop_image_url, mobile_image_url, button_text, tamil_button_text,
  button_href, secondary_button_text, secondary_button_href, background_theme, display_order, is_visible, status
)
SELECT home_page.id, v.*
FROM home_page,
(VALUES
  ('homepage_hero', 'HERO', 'Where Experiences Become Memories.', 'அனுபவங்கள் நினைவுகளாகும் தளம்.', 'THEZAR EVENTS • MULTI-DISTRICT PLATFORM', 'THEZAR நிகழ்வுகள்', 'Discover extraordinary events, celebrate talent, connect with communities and be part of unforgettable experiences with THEZAR.', 'அர்த்தமுள்ள நிகழ்வுகள், திறன் கொண்டாட்டங்கள் மற்றும் சமூக ஒன்றுகூடல்களின் முதன்மைத் தளம்.', '/hero-stage.jpg', '/hero-stage.jpg', 'Explore Events', 'நிகழ்வுகளைக் காண்க', '/events', 'Discover THEZAR', '/about', 'burgundy', 1, true, 'PUBLISHED'),
  ('homepage_featured_events', 'FEATURED_EVENTS', 'Upcoming Events', 'வரவிருக்கும் நிகழ்வுகள்', 'CURATED BY THEZAR', 'THEZAR வழங்கும் நிகழ்வுகள்', 'Explore active festivals, meetups, workshops, and community gatherings across districts.', 'தமிழகம் முழுவதும் நடைபெறும் முக்கிய நிகழ்வுகளைக் கண்டறியுங்கள்.', NULL, NULL, 'View all events', 'அனைத்தையும் காண்க', '/events', NULL, NULL, 'ivory', 2, true, 'PUBLISHED'),
  ('homepage_districts', 'DISTRICT_EXPLORER', 'Explore Events by District', 'மாவட்ட வாரியான நிகழ்வுகள்', 'MULTI-DISTRICT PRESENCE', 'மாவட்ட அளவிலான நிகழ்வுகள்', 'Discover events happening across Tamil Nadu districts — curated with local organizers and dedicated district chapters.', 'உங்கள் மாவட்டத்தில் நடைபெறும் நிகழ்வுகளை எளிதாகத் தேடுங்கள்.', NULL, NULL, 'Explore All Districts', 'அனைத்து மாவட்டங்கள்', '/districts', NULL, NULL, 'white', 3, true, 'PUBLISHED'),
  ('homepage_categories', 'CATEGORY_EXPLORER', 'Experiences Across Every Interest', 'பன்முக நிகழ்வுப் பிரிவுகள்', 'EVENT CATEGORIES', 'நிகழ்வுப் பிரிவுகள்', 'Discover exciting events, competitions, cultural celebrations and creative experiences across different interests.', 'உணவுத் திருவிழாக்கள் முதல் தொழில்முனைவோர் சந்திப்புகள் வரை.', NULL, NULL, 'Browse Categories', 'பிரிவுகளைக் காண்க', '/categories', NULL, NULL, 'ivory', 4, true, 'PUBLISHED'),
  ('homepage_why_thezar', 'ICON_CARDS', 'More Than Events. Moments That Matter.', 'நிகழ்வுகளைத் தாண்டிய நினைவுகள்', 'THE THEZAR DIFFERENCE', 'THEZAR தனித்துவம்', 'We believe the best experiences bring people together, celebrate extraordinary talent and create memories that last beyond the event.', 'மக்களை இணைத்து, திறமைகளைக் கொண்டாடும் மறக்க முடியாத அனுபவங்கள்.', NULL, NULL, 'Explore Experiences', 'அனுபவங்களைக் காண்க', '/events', NULL, NULL, 'white', 5, true, 'PUBLISHED'),
  ('homepage_how_it_works', 'TIMELINE', 'From Your First Click to Your Next Great Memory.', 'உங்கள் பயணம் இங்கே தொடங்குகிறது', 'YOUR JOURNEY BEGINS HERE', 'நான்கு எளிய படிகள்', 'Discover something you love, reserve your place and get ready for an extraordinary experience. We''ll make the journey simple.', 'உங்கள் மொபைல் எண்ணுடன் எளிதாகப் பதிவு செய்து டிஜிட்டல் நுழைவுச்சீட்டைப் பெறுங்கள்.', NULL, NULL, 'Find Your Next Experience', 'அடுத்த அனுபவத்தைக் காண்க', '/events', NULL, NULL, 'burgundy', 6, true, 'PUBLISHED'),
  ('homepage_gallery', 'GALLERY', 'Moments & Visual Showcase', 'நிகழ்வுகளின் காட்சிகள்', 'GALLERY', 'புகைப்படத் தொகுப்பு', 'Visual highlights and promotional moments from THEZAR events.', 'THEZAR நிகழ்வுகளின் சிறப்பம்சங்கள்.', NULL, NULL, 'View Full Gallery', 'முழு தொகுப்பைக் காண்க', '/gallery', NULL, NULL, 'ivory', 7, true, 'PUBLISHED'),
  ('homepage_faq', 'FAQ', 'Frequently Asked Questions', 'அடிக்கடி கேட்கப்படும் கேள்விகள்', 'SUPPORT & CLARITY', 'தகவல் மற்றும் உதவி', 'Everything you need to know about registering, digital QR passes, and attending THEZAR events.', 'பதிவு, கட்டணம் மற்றும் QR நுழைவுச்சீட்டு குறித்த விவரங்கள்.', NULL, NULL, 'All FAQs', 'மேலும் கேள்விகள்', '/faq', NULL, NULL, 'white', 8, true, 'PUBLISHED'),
  ('homepage_cta', 'CTA_BANNER', 'Ready to Be Part of the Next Experience?', 'அடுத்த நிகழ்வில் இணையத் தயாரா?', 'JOIN THEZAR EVENTS', 'THEZAR உடன் இணையுங்கள்', 'Explore upcoming events across your district or contact our Secretariat Office for partnerships and enquiries.', 'உங்கள் மாவட்ட நிகழ்வுகளில் பங்கேற்க அல்லது எங்களைத் தொடர்பு கொள்ள.', NULL, NULL, 'Explore Events', 'நிகழ்வுகளைக் காண்க', '/events', 'Contact Us', '/contact', 'burgundy', 9, true, 'PUBLISHED')
) AS v(internal_name, block_type, heading, tamil_heading, subheading, tamil_subheading, description, tamil_description, desktop_image_url, mobile_image_url, button_text, tamil_button_text, button_href, secondary_button_text, secondary_button_href, background_theme, display_order, is_visible, status)
WHERE NOT EXISTS (SELECT 1 FROM public.cms_sections WHERE page_id = home_page.id);
