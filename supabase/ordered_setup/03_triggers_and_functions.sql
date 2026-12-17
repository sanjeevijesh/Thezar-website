-- ==============================================================================
-- THEZAR COMPETITION PLATFORM - MIGRATION 003: TRIGGERS & STORED PROCEDURES
-- Concurrency-safe ID generation, automatic user profiling, and audit logging
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. CONCURRENT CONTESTANT CODE GENERATION TABLE & FUNCTION
-- Format: THZ-{YEAR}-{DISTRICT_CODE}-{SEQUENCE:05d} (e.g. THZ-2026-TVL-00001)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.contestant_code_counters (
    year INT NOT NULL,
    district_code VARCHAR(10) NOT NULL,
    current_counter INT NOT NULL DEFAULT 0,
    PRIMARY KEY (year, district_code)
);

CREATE OR REPLACE FUNCTION public.fn_generate_contestant_code(
    p_district_id UUID,
    p_competition_id UUID
)
RETURNS VARCHAR(30) AS $$
DECLARE
    v_year INT;
    v_district_code VARCHAR(10);
    v_counter INT;
    v_code VARCHAR(30);
BEGIN
    -- Retrieve season year
    SELECT s.year INTO v_year
    FROM public.competitions c
    JOIN public.seasons s ON c.season_id = s.id
    WHERE c.id = p_competition_id;

    IF v_year IS NULL THEN
        v_year := EXTRACT(YEAR FROM CURRENT_DATE)::INT;
    END IF;

    -- Retrieve district code
    SELECT code INTO v_district_code
    FROM public.districts
    WHERE id = p_district_id;

    IF v_district_code IS NULL THEN
        RAISE EXCEPTION 'Invalid district ID % provided', p_district_id;
    END IF;

    -- Upsert and increment counter atomically with row lock
    INSERT INTO public.contestant_code_counters (year, district_code, current_counter)
    VALUES (v_year, v_district_code, 1)
    ON CONFLICT (year, district_code)
    DO UPDATE SET current_counter = public.contestant_code_counters.current_counter + 1
    RETURNING current_counter INTO v_counter;

    -- Format final code
    v_code := 'THZ-' || v_year::TEXT || '-' || UPPER(v_district_code) || '-' || LPAD(v_counter::TEXT, 5, '0');
    RETURN v_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ------------------------------------------------------------------------------
-- 2. AUTOMATIC PROFILE CREATION TRIGGER FOR NEW AUTH USERS
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.fn_handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, phone, email, avatar_url)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', 'Contestant User'),
        COALESCE(NEW.phone, NEW.raw_user_meta_data->>'phone', 'TEMP-' || NEW.id),
        NEW.email,
        NEW.raw_user_meta_data->>'avatar_url'
    )
    ON CONFLICT (id) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        email = EXCLUDED.email,
        updated_at = NOW();

    -- Assign default CONTESTANT role if not already assigned
    INSERT INTO public.user_roles (user_id, role_id)
    SELECT NEW.id, r.id FROM public.roles r WHERE r.code = 'CONTESTANT'
    ON CONFLICT DO NOTHING;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_on_auth_user_created ON auth.users;
CREATE TRIGGER tr_on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.fn_handle_new_user();

-- ------------------------------------------------------------------------------
-- 3. AUTOMATIC CONTESTANT CODE POPULATION TRIGGER
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.fn_assign_contestant_code()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.contestant_code IS NULL OR TRIM(NEW.contestant_code) = '' THEN
        NEW.contestant_code := public.fn_generate_contestant_code(NEW.district_id, NEW.competition_id);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_assign_contestant_code ON public.registrations;
CREATE TRIGGER tr_assign_contestant_code
BEFORE INSERT ON public.registrations
FOR EACH ROW EXECUTE FUNCTION public.fn_assign_contestant_code();

-- ------------------------------------------------------------------------------
-- 4. AUTOMATIC UPDATED_AT TRIGGER
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.fn_update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_profiles_updated_at ON public.profiles;
CREATE TRIGGER tr_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();

DROP TRIGGER IF EXISTS tr_competitions_updated_at ON public.competitions;
CREATE TRIGGER tr_competitions_updated_at BEFORE UPDATE ON public.competitions FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();

DROP TRIGGER IF EXISTS tr_registrations_updated_at ON public.registrations;
CREATE TRIGGER tr_registrations_updated_at BEFORE UPDATE ON public.registrations FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();

DROP TRIGGER IF EXISTS tr_results_updated_at ON public.results;
CREATE TRIGGER tr_results_updated_at BEFORE UPDATE ON public.results FOR EACH ROW EXECUTE FUNCTION public.fn_update_updated_at();

