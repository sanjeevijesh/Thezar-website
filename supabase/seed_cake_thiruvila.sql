-- ==============================================================================
-- THEZAR EVENTS PLATFORM - SEED DATA: CAKE THIRUVILA (கேக் திருவிழா)
-- ==============================================================================

INSERT INTO public.thezar_events (
    slug,
    code,
    name,
    tamil_name,
    tagline,
    description,
    cover_image_url,
    event_date,
    timezone,
    venue_name,
    registration_fee_paise,
    currency,
    status,
    is_featured,
    announcement_bar_text,
    eligibility_summary,
    highlights
) VALUES (
    'cake-thiruvila',
    'CT',
    'Cake Thiruvila',
    'கேக் திருவிழா',
    'Where Every Slice Tells a Story.',
    'Step into a world of sweetness, creativity and celebration. THEZAR proudly presents Cake Thiruvila — a festival dedicated to the art of baking, bringing together passionate bakers, creative minds and cake enthusiasts.',
    '/images/cake-thiruvila/hero-cake.jpg',
    NULL, -- Official date To Be Announced (configurable in Admin)
    'Asia/Kolkata',
    'Kovilpatti, Tamil Nadu',
    10000, -- ₹100.00 in paise
    'INR',
    'REGISTRATION_OPEN',
    true,
    'Cake Thiruvila – Kovilpatti | Celebrate the Art of Baking with THEZAR | Register for ₹100',
    'Open to passionate bakers, home bakers, culinary students and cake artists. Subject to officially approved event eligibility guidelines.',
    '[
      {"title": "Cake Competition", "description": "Showcase your baking talent and signature creations."},
      {"title": "Creative Cake Art", "description": "Celebrate imagination through extraordinary edible designs."},
      {"title": "Cake Showcase", "description": "Discover inspiring creations and delightful flavours."},
      {"title": "Talent Recognition", "description": "Celebrate the passion and craftsmanship behind every creation."}
    ]'::jsonb
) ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    tamil_name = EXCLUDED.tamil_name,
    is_featured = EXCLUDED.is_featured;

-- Seed 4 Competition Categories (marked as draft/configurable for company approval)
WITH ct_event AS (
    SELECT id FROM public.thezar_events WHERE slug = 'cake-thiruvila' LIMIT 1
)
INSERT INTO public.event_categories (
    event_id, slug, name, tamil_name, description, image_url, eligibility,
    participation_instructions, preparation_requirements, judging_criteria, rules,
    is_published, is_draft, registration_open, display_order
)
SELECT
    ct_event.id,
    cat.slug,
    cat.name,
    cat.tamil_name,
    cat.description,
    cat.image_url,
    cat.eligibility,
    cat.participation_instructions,
    cat.preparation_requirements,
    cat.judging_criteria,
    cat.rules,
    true,
    true,
    true,
    cat.display_order
FROM ct_event,
(VALUES
    (
        'classic-cake-baking',
        'Classic Cake Baking',
        'பாரம்பரிய கேக் பேக்கிங்',
        'Celebrate timeless flavours, perfect textures and the fundamentals of exceptional baking.',
        '/images/cake-thiruvila/cake-showcase.jpg',
        'Open to home bakers, enthusiasts and aspiring pastry cooks (Draft — subject to final company approval).',
        'Prepare and present a classic sponge, butter, fruit, or chocolate cake showcasing clean crumb and balanced flavour.',
        'Participants must bring their finished creation ready for display and tasting along with an ingredient & allergen card.',
        '["Flavour & Balance", "Crumb & Texture", "Baking Technique", "Hygiene & Presentation"]'::jsonb,
        'All ingredients must be food-grade and freshly prepared. Full ingredient disclosure is mandatory.',
        1
    ),
    (
        'creative-theme-cakes',
        'Creative Theme Cakes',
        'கருப்பொருள் கேக் கலை',
        'Transform your imagination into edible art through unique concepts, themes and extraordinary designs.',
        '/images/cake-thiruvila/hero-cake.jpg',
        'Open to creative bakers and theme cake designers (Draft — subject to final company approval).',
        'Design an original themed cake telling a visual story through structure, colour harmony and edible elements.',
        'All decorative elements should be edible unless structurally required (non-edible supports must be clearly declared).',
        '["Originality & Theme", "Visual Impact", "Craftsmanship", "Flavour & Taste"]'::jsonb,
        'Pre-approved theme concepts must remain family-friendly and culturally respectful.',
        2
    ),
    (
        'cake-decoration-artistry',
        'Cake Decoration & Artistry',
        'கேக் அலங்காரக் கலை',
        'Showcase precision, artistic expression and decorative craftsmanship.',
        '/images/cake-thiruvila/sugar-artistry.jpg',
        'Open to cake decorators, sugar artists and piping specialists (Draft — subject to final company approval).',
        'Demonstrate mastery in buttercream piping, fondant work, sugar flowers, palette knife artistry or royal icing.',
        'Present a decorated showpiece cake with clean finishing, proportion and refined colour balance.',
        '["Precision & Technique", "Artistic Expression", "Finishing & Neatness", "Colour & Composition"]'::jsonb,
        'Handmade decorative details are strongly encouraged; commercial toppers should be minimized.',
        3
    ),
    (
        'innovative-specialty-cakes',
        'Innovative & Specialty Cakes',
        'புதுமை மற்றும் சிறப்பு கேக்குகள்',
        'Explore distinctive ingredients, alternative recipes and innovative approaches to cake making.',
        '/images/cake-thiruvila/artisan-decorating.jpg',
        'Open to culinary innovators, millet/heritage bakers and specialty diet bakers (Draft — subject to final company approval).',
        'Present a unique cake featuring regional flavours, millets, eggless mastery, or innovative patisserie techniques.',
        'Include a clear recipe concept note highlighting the specialty ingredients and nutritional or flavour innovation.',
        '["Innovation & Concept", "Ingredient Harmony", "Taste & Texture", "Presentation"]'::jsonb,
        'Clearly label any allergen-free, vegan, millet-based or eggless claims.',
        4
    )
) AS cat(slug, name, tamil_name, description, image_url, eligibility, participation_instructions, preparation_requirements, judging_criteria, rules, display_order)
ON CONFLICT (event_id, slug) DO NOTHING;

-- Seed Proposed Event Schedule (No fake timings)
WITH ct_event AS (
    SELECT id FROM public.thezar_events WHERE slug = 'cake-thiruvila' LIMIT 1
)
INSERT INTO public.event_schedules (event_id, activity_name, start_time, end_time, location, description, status, display_order)
SELECT ct_event.id, s.activity_name, s.start_time, s.end_time, s.location, s.description, 'PROPOSED', s.display_order
FROM ct_event,
(VALUES
    ('Participant Check-In', 'To Be Announced', NULL, 'Registration Desk', 'Verify your Digital QR Event Pass and receive your participant badge.', 1),
    ('Inauguration', 'To Be Announced', NULL, 'Main Stage', 'Official opening ceremony of Cake Thiruvila by THEZAR.', 2),
    ('Participant Briefing', 'To Be Announced', NULL, 'Exhibition Arena', 'Orientation on display stations, allergen cards and judging flow.', 3),
    ('Cake Competition & Showcase', 'To Be Announced', NULL, 'Exhibition Arena', 'Public showcase and presentation of creations across approved categories.', 4),
    ('Evaluation', 'To Be Announced', NULL, 'Judging Zone', 'Assessment of creations based on published judging criteria.', 5),
    ('Celebration & Closing Ceremony', 'To Be Announced', NULL, 'Main Stage', 'Community celebration, recognition and closing remarks.', 6)
) AS s(activity_name, start_time, end_time, location, description, display_order)
ON CONFLICT DO NOTHING;

-- Seed Initial Published Announcement
WITH ct_event AS (
    SELECT id FROM public.thezar_events WHERE slug = 'cake-thiruvila' LIMIT 1
)
INSERT INTO public.event_announcements (event_id, title, message, status, is_pinned, published_at)
SELECT
    ct_event.id,
    'Registrations Open for Cake Thiruvila',
    'Online registrations for Cake Thiruvila (கேக் திருவிழா) are now open! Complete your registration for ₹100 and receive your Digital Event Pass.',
    'PUBLISHED',
    true,
    NOW()
FROM ct_event;
