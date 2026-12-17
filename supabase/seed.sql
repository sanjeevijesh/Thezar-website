-- ==============================================================================
-- THEZAR COMPETITION PLATFORM - SEED DATA
-- All 38 Tamil Nadu Districts, Core Roles, Categories & Pilot Competition
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. SYSTEM ROLES
-- ------------------------------------------------------------------------------
INSERT INTO public.roles (code, name, description) VALUES
('SUPER_ADMIN', 'Super Administrator', 'Full platform access and system governance'),
('CENTRAL_ADMIN', 'Central Administrator', 'Central competition and operational management across all districts'),
('COMPETITION_MGR', 'Competition Manager', 'Configures rounds, criteria, qualification rules and reviews provisional scores'),
('RESULT_APPROVER', 'Result Approver', 'Exclusive authority to lock and approve official published results'),
('DISTRICT_COORD', 'District Coordinator', 'Scoped to assigned district applications, verification and local management'),
('ASST_COORD', 'Assistant Coordinator', 'Assists district coordinator with candidate verification'),
('EVENT_MGR', 'Event Manager', 'Controls on-ground event execution, scheduling and live control room'),
('CHECKIN_STAFF', 'Check-in Staff', 'Performs QR pass scanning and marks contestant attendance'),
('JUDGE', 'Judge', 'Evaluates assigned contestants and submits digital scorecards'),
('CONTENT_MGR', 'Content Manager', 'Curates landing pages, promotional media and sponsor placements'),
('SUPPORT_STAFF', 'Support Staff', 'Resolves contestant support inquiries and grievance tickets'),
('CONTESTANT', 'Contestant', 'Registered participant with access to digital pass and progress timeline')
ON CONFLICT (code) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 2. ALL 38 TAMIL NADU DISTRICTS MASTER DATA
-- ------------------------------------------------------------------------------
INSERT INTO public.districts (code, name, slug, zone, headquarters) VALUES
('ARI', 'Ariyalur', 'ariyalur', 'Central', 'Ariyalur'),
('CGL', 'Chengalpattu', 'chengalpattu', 'North', 'Chengalpattu'),
('CHE', 'Chennai', 'chennai', 'North', 'Chennai'),
('CBE', 'Coimbatore', 'coimbatore', 'West', 'Coimbatore'),
('CUD', 'Cuddalore', 'cuddalore', 'Central', 'Cuddalore'),
('DPI', 'Dharmapuri', 'dharmapuri', 'West', 'Dharmapuri'),
('DGL', 'Dindigul', 'dindigul', 'South', 'Dindigul'),
('ERD', 'Erode', 'erode', 'West', 'Erode'),
('KLK', 'Kallakurichi', 'kallakurichi', 'Central', 'Kallakurichi'),
('KAP', 'Kanchipuram', 'kanchipuram', 'North', 'Kanchipuram'),
('KKI', 'Kanyakumari', 'kanyakumari', 'South', 'Nagercoil'),
('KAR', 'Karur', 'karur', 'Central', 'Karur'),
('KGI', 'Krishnagiri', 'krishnagiri', 'West', 'Krishnagiri'),
('MDU', 'Madurai', 'madurai', 'South', 'Madurai'),
('MYD', 'Mayiladuthurai', 'mayiladuthurai', 'Central', 'Mayiladuthurai'),
('NGP', 'Nagapattinam', 'nagapattinam', 'Central', 'Nagapattinam'),
('NMK', 'Namakkal', 'namakkal', 'West', 'Namakkal'),
('NLG', 'Nilgiris', 'nilgiris', 'West', 'Udhagamandalam'),
('PER', 'Perambalur', 'perambalur', 'Central', 'Perambalur'),
('PDK', 'Pudukkottai', 'pudukkottai', 'Central', 'Pudukkottai'),
('RMD', 'Ramanathapuram', 'ramanathapuram', 'South', 'Ramanathapuram'),
('RNP', 'Ranipet', 'ranipet', 'North', 'Ranipet'),
('SLM', 'Salem', 'salem', 'West', 'Salem'),
('SVG', 'Sivaganga', 'sivaganga', 'South', 'Sivaganga'),
('TKS', 'Tenkasi', 'tenkasi', 'South', 'Tenkasi'),
('TNJ', 'Thanjavur', 'thanjavur', 'Central', 'Thanjavur'),
('THN', 'Theni', 'theni', 'South', 'Theni'),
('TUT', 'Thoothukudi', 'thoothukudi', 'South', 'Thoothukudi'),
('TRY', 'Tiruchirappalli', 'tiruchirappalli', 'Central', 'Tiruchirappalli'),
('TVL', 'Tirunelveli', 'tirunelveli', 'South', 'Tirunelveli'),
('TPR', 'Tirupathur', 'tirupathur', 'North', 'Tirupathur'),
('TPU', 'Tiruppur', 'tiruppur', 'West', 'Tiruppur'),
('TLR', 'Tiruvallur', 'tiruvallur', 'North', 'Tiruvallur'),
('TVM', 'Tiruvannamalai', 'tiruvannamalai', 'North', 'Tiruvannamalai'),
('TVR', 'Tiruvarur', 'tiruvarur', 'Central', 'Tiruvarur'),
('VEL', 'Vellore', 'vellore', 'North', 'Vellore'),
('VLP', 'Viluppuram', 'viluppuram', 'North', 'Viluppuram'),
('VNR', 'Virudhunagar', 'virudhunagar', 'South', 'Virudhunagar')
ON CONFLICT (code) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 3. TALENT CATEGORIES
-- ------------------------------------------------------------------------------
INSERT INTO public.categories (code, name, slug, description, icon, min_age, max_age, allow_teams) VALUES
('COOKING', 'Culinary Arts & Cooking', 'cooking', 'Traditional Tamil culinary excellence, innovative gastronomy, and authentic district recipes.', 'ChefHat', 14, 75, false),
('DANCING', 'Dance & Choreography', 'dancing', 'Solo and group classical Bharatanatyam, Tamil folk (Karakattam, Oyilattam), and modern styles.', 'Activity', 8, 45, true),
('SINGING', 'Vocal Music & Singing', 'singing', 'Carnatic classical, Tamil film melody, and traditional folk music vocal competition.', 'Mic', 10, 60, false),
('SPECIAL', 'Special Talents & Variety', 'special-talents', 'Martial arts (Silambam), instrumental music, mimicry, juggling, and exceptional cultural skills.', 'Award', 8, 80, true)
ON CONFLICT (code) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 4. SAMPLE SEASON: THEZAR 2026
-- ------------------------------------------------------------------------------
INSERT INTO public.seasons (slug, name, year, status, start_date, end_date) VALUES
('thezar-2026', 'Thezar Season 2026', 2026, 'ACTIVE', '2026-01-01', '2026-12-31')
ON CONFLICT (slug) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 5. PILOT COMPETITION: TIRUNELVELI COOKING PILOT
-- ------------------------------------------------------------------------------
DO $$
DECLARE
    v_season_id UUID;
    v_cooking_id UUID;
    v_comp_id UUID;
    v_tvl_id UUID;
    v_round1_id UUID;
    v_round2_id UUID;
    v_round3_id UUID;
    v_round_final_id UUID;
    v_venue_id UUID;
BEGIN
    SELECT id INTO v_season_id FROM public.seasons WHERE slug = 'thezar-2026';
    SELECT id INTO v_cooking_id FROM public.categories WHERE code = 'COOKING';
    SELECT id INTO v_tvl_id FROM public.districts WHERE code = 'TVL';

    -- Insert Competition
    INSERT INTO public.competitions (
        season_id, category_id, title, description,
        registration_start, registration_end, fee_amount,
        requires_guardian_consent, residency_proof_required, status
    ) VALUES (
        v_season_id, v_cooking_id, 'Thezar Culinary Championship 2026 - Tamil Nadu',
        'State-wide culinary championship starting with the Tirunelveli District pilot.',
        NOW() - INTERVAL '10 days', NOW() + INTERVAL '60 days', 0.00,
        false, true, 'OPEN'
    )
    ON CONFLICT (season_id, category_id) DO UPDATE SET status = 'OPEN'
    RETURNING id INTO v_comp_id;

    -- Link Tirunelveli District
    INSERT INTO public.competition_districts (competition_id, district_id, status)
    VALUES (v_comp_id, v_tvl_id, 'ACTIVE')
    ON CONFLICT (competition_id, district_id) DO NOTHING;

    -- Configure Rounds
    -- Round 1: Preliminary Audition
    INSERT INTO public.rounds (
        competition_id, round_number, name, slug, description,
        advancement_rule, qualifiers_count, min_qualifying_score, status
    ) VALUES (
        v_comp_id, 1, 'Preliminary Audition (Tirunelveli)', 'audition-tvl',
        'Initial 15-minute signature dish audition before expert culinary judges.',
        'TOP_N', 30, 60.00, 'SCHEDULED'
    )
    ON CONFLICT (competition_id, round_number) DO UPDATE SET name = EXCLUDED.name
    RETURNING id INTO v_round1_id;

    -- Round 2: District Semi-Final
    INSERT INTO public.rounds (
        competition_id, round_number, name, slug, description,
        advancement_rule, qualifiers_count, min_qualifying_score, status
    ) VALUES (
        v_comp_id, 2, 'District Semi-Final (Mystery Box)', 'semi-final-tvl',
        'Mystery ingredient cooking challenge assessing speed, creativity, and taste.',
        'TOP_N', 10, 70.00, 'SCHEDULED'
    )
    ON CONFLICT (competition_id, round_number) DO NOTHING
    RETURNING id INTO v_round2_id;

    -- Round 3: District Final
    INSERT INTO public.rounds (
        competition_id, round_number, name, slug, description,
        advancement_rule, qualifiers_count, min_qualifying_score, status
    ) VALUES (
        v_comp_id, 3, 'District Final (Tirunelveli)', 'district-final-tvl',
        'Live 3-course traditional feast demonstration to determine Tirunelveli District Champion.',
        'TOP_N', 1, 80.00, 'SCHEDULED'
    )
    ON CONFLICT (competition_id, round_number) DO NOTHING
    RETURNING id INTO v_round3_id;

    -- Round 4: Grand Finale (Chennai)
    INSERT INTO public.rounds (
        competition_id, round_number, name, slug, description,
        advancement_rule, qualifiers_count, min_qualifying_score, status
    ) VALUES (
        v_comp_id, 4, 'Grand Finale (Chennai)', 'grand-finale-chennai',
        '38 District champions compete for the Mega Trophy and Grand House Prize in Chennai.',
        'TOP_N', 1, 85.00, 'SCHEDULED'
    )
    ON CONFLICT (competition_id, round_number) DO NOTHING
    RETURNING id INTO v_round_final_id;

    -- Configure Evaluation Criteria for Round 1
    IF v_round1_id IS NOT NULL THEN
        INSERT INTO public.evaluation_criteria (round_id, name, description, max_score, display_order, weight_percentage) VALUES
        (v_round1_id, 'Taste & Flavor Harmony', 'Authenticity, seasoning, aroma, and overall deliciousness', 30.00, 1, 30.00),
        (v_round1_id, 'Presentation & Plating', 'Visual appeal, color balance, and artistic plate arrangement', 20.00, 2, 20.00),
        (v_round1_id, 'Creativity & Originality', 'Unique recipe adaptation, innovative technique, or regional twist', 20.00, 3, 20.00),
        (v_round1_id, 'Hygiene & Food Safety', 'Kitchen sanitation, clean station management, and safe food handling', 15.00, 4, 15.00),
        (v_round1_id, 'Time Management & Efficiency', 'Completion within allotted window and systematic workstation handling', 15.00, 5, 15.00)
        ON CONFLICT DO NOTHING;
    END IF;

    -- Venue Seed for Tirunelveli
    INSERT INTO public.venues (
        district_id, name, address, landmark, capacity, contact_person, contact_phone
    ) VALUES (
        v_tvl_id, 'Nellai Grand Convention Center & Culinary Hall',
        'South Bypass Road, Vannarpettai, Tirunelveli, Tamil Nadu 627003',
        'Near VOC Ground', 300, 'K. Ramasamy', '+919443322110'
    )
    RETURNING id INTO v_venue_id;

    -- Seed Event for Round 1
    IF v_round1_id IS NOT NULL AND v_venue_id IS NOT NULL THEN
        INSERT INTO public.events (
            round_id, district_id, venue_id, title, description, start_time, end_time, status
        ) VALUES (
            v_round1_id, v_tvl_id, v_venue_id,
            'Tirunelveli Culinary Audition - Batch A',
            'First session of preliminary cooking auditions for registered participants in Tirunelveli.',
            NOW() + INTERVAL '14 days', NOW() + INTERVAL '14 days 6 hours', 'SCHEDULED'
        )
        ON CONFLICT DO NOTHING;
    END IF;

    -- Seed Grand Prize Record
    INSERT INTO public.prizes (
        competition_id, title, description, rank_target, reward_value, terms_conditions
    ) VALUES (
        v_comp_id, 'Grand Finale House Prize',
        'A luxury residential home awarded to the statewide Grand Champion of Thezar.',
        1, 'Residential Home',
        'Subject to official eligibility rules, prize terms, and regulatory approvals.'
    )
    ON CONFLICT DO NOTHING;
END $$;

-- ------------------------------------------------------------------------------
-- 6. SYSTEM SETTINGS
-- ------------------------------------------------------------------------------
INSERT INTO public.system_settings (key, value, description) VALUES
('allow_multi_category', 'false'::jsonb, 'Allow a single contestant to register for multiple talent categories'),
('enable_sms_notifications', 'true'::jsonb, 'Toggle SMS delivery for OTP and alerts'),
('enable_whatsapp_notifications', 'true'::jsonb, 'Toggle WhatsApp delivery for updates'),
('pilot_district_code', '"TVL"'::jsonb, 'Primary pilot district code'),
('support_email', '"support@thezarevents.com"'::jsonb, 'Central support email')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

