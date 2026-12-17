-- ==============================================================================
-- THEZAR COMPETITION PLATFORM - MIGRATION 002: ROW LEVEL SECURITY POLICIES
-- Enterprise-grade isolation preventing unauthorized or cross-district data leakage
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.district_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competition_districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluation_criteria ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contestants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.judge_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.score_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qualifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- HELPER FUNCTIONS FOR ROLE & DISTRICT VERIFICATION IN RLS
-- ------------------------------------------------------------------------------

-- Check if current authenticated user has a specific role code
CREATE OR REPLACE FUNCTION public.has_role(role_code TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1
        FROM public.user_roles ur
        JOIN public.roles r ON ur.role_id = r.id
        WHERE ur.user_id = auth.uid()
          AND r.code = role_code
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if current authenticated user has ANY administrative role
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1
        FROM public.user_roles ur
        JOIN public.roles r ON ur.role_id = r.id
        WHERE ur.user_id = auth.uid()
          AND r.code IN ('SUPER_ADMIN', 'CENTRAL_ADMIN', 'COMPETITION_MGR')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if current authenticated user is assigned to a specific district
CREATE OR REPLACE FUNCTION public.is_assigned_to_district(district_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    IF public.is_admin() THEN
        RETURN true;
    END IF;

    RETURN EXISTS (
        SELECT 1
        FROM public.district_assignments da
        WHERE da.user_id = auth.uid()
          AND da.district_id = district_id
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ------------------------------------------------------------------------------
-- POLICIES: PROFILES & ROLES
-- ------------------------------------------------------------------------------

CREATE POLICY "Public profiles are viewable by authenticated users"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (id = auth.uid());

CREATE POLICY "Roles are readable by authenticated users"
ON public.roles FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "User roles viewable by self or admins"
ON public.user_roles FOR SELECT
TO authenticated
USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "User roles manageable only by super admin"
ON public.user_roles FOR ALL
TO authenticated
USING (public.has_role('SUPER_ADMIN'));

-- ------------------------------------------------------------------------------
-- POLICIES: PUBLIC METADATA (Districts, Categories, Seasons, Competitions, Sponsors)
-- ------------------------------------------------------------------------------

CREATE POLICY "Public read access for active districts"
ON public.districts FOR SELECT
TO public
USING (is_active = true);

CREATE POLICY "Admins can manage districts"
ON public.districts FOR ALL
TO authenticated
USING (public.is_admin());

CREATE POLICY "District assignments viewable by self or admin"
ON public.district_assignments FOR SELECT
TO authenticated
USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Public read access for seasons"
ON public.seasons FOR SELECT
TO public
USING (status IN ('UPCOMING', 'ACTIVE', 'COMPLETED'));

CREATE POLICY "Public read access for categories"
ON public.categories FOR SELECT
TO public
USING (is_active = true);

CREATE POLICY "Public read access for competitions"
ON public.competitions FOR SELECT
TO public
USING (status IN ('OPEN', 'PAUSED', 'CLOSED', 'COMPLETED'));

CREATE POLICY "Public read access for competition districts"
ON public.competition_districts FOR SELECT
TO public
USING (true);

CREATE POLICY "Public read access for rounds"
ON public.rounds FOR SELECT
TO public
USING (true);

CREATE POLICY "Public read access for evaluation criteria"
ON public.evaluation_criteria FOR SELECT
TO public
USING (true);

CREATE POLICY "Public read access for sponsors"
ON public.sponsors FOR SELECT
TO public
USING (is_active = true);

CREATE POLICY "Public read access for prizes"
ON public.prizes FOR SELECT
TO public
USING (true);

-- ------------------------------------------------------------------------------
-- POLICIES: CONTESTANTS & REGISTRATIONS
-- ------------------------------------------------------------------------------

CREATE POLICY "Contestants can view and manage own contestant profile"
ON public.contestants FOR ALL
TO authenticated
USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "District coordinators can view contestants in their district"
ON public.contestants FOR SELECT
TO authenticated
USING (public.is_assigned_to_district(district_id));

CREATE POLICY "Contestants can view own registrations"
ON public.registrations FOR SELECT
TO authenticated
USING (
    contestant_id IN (SELECT id FROM public.contestants WHERE user_id = auth.uid())
    OR public.is_assigned_to_district(district_id)
);

CREATE POLICY "Contestants can insert own registrations"
ON public.registrations FOR INSERT
TO authenticated
WITH CHECK (
    contestant_id IN (SELECT id FROM public.contestants WHERE user_id = auth.uid())
);

CREATE POLICY "District coordinators and admins can update registration status"
ON public.registrations FOR UPDATE
TO authenticated
USING (public.is_assigned_to_district(district_id))
WITH CHECK (public.is_assigned_to_district(district_id));

CREATE POLICY "Contestants and reviewers can view registration documents"
ON public.registration_documents FOR SELECT
TO authenticated
USING (
    registration_id IN (
        SELECT r.id FROM public.registrations r
        WHERE r.contestant_id IN (SELECT id FROM public.contestants WHERE user_id = auth.uid())
           OR public.is_assigned_to_district(r.district_id)
    )
);

CREATE POLICY "Contestants can upload registration documents"
ON public.registration_documents FOR INSERT
TO authenticated
WITH CHECK (
    registration_id IN (
        SELECT id FROM public.registrations
        WHERE contestant_id IN (SELECT id FROM public.contestants WHERE user_id = auth.uid())
    )
);

-- ------------------------------------------------------------------------------
-- POLICIES: EVENTS, ATTENDANCE & CONTROL ROOM
-- ------------------------------------------------------------------------------

CREATE POLICY "Venues viewable by public"
ON public.venues FOR SELECT
TO public
USING (is_active = true);

CREATE POLICY "Published events viewable by public"
ON public.events FOR SELECT
TO public
USING (status IN ('SCHEDULED', 'READY', 'IN_PROGRESS', 'COMPLETED'));

CREATE POLICY "Attendance viewable by contestant (own) or assigned staff"
ON public.attendance FOR SELECT
TO authenticated
USING (
    registration_id IN (
        SELECT id FROM public.registrations
        WHERE contestant_id IN (SELECT id FROM public.contestants WHERE user_id = auth.uid())
    )
    OR public.is_admin()
    OR EXISTS (
        SELECT 1 FROM public.events e
        WHERE e.id = attendance.event_id AND public.is_assigned_to_district(e.district_id)
    )
);

CREATE POLICY "Staff can mark attendance"
ON public.attendance FOR ALL
TO authenticated
USING (
    public.is_admin()
    OR public.has_role('CHECKIN_STAFF')
    OR public.has_role('EVENT_MGR')
    OR EXISTS (
        SELECT 1 FROM public.events e
        WHERE e.id = attendance.event_id AND public.is_assigned_to_district(e.district_id)
    )
);

-- ------------------------------------------------------------------------------
-- POLICIES: JUDGES & SCORECARDS
-- ------------------------------------------------------------------------------

CREATE POLICY "Judges can view their own assignments"
ON public.judge_assignments FOR SELECT
TO authenticated
USING (judge_id = auth.uid() OR public.is_admin());

CREATE POLICY "Judges can view and submit their own evaluations"
ON public.evaluations FOR ALL
TO authenticated
USING (judge_id = auth.uid() OR public.is_admin())
WITH CHECK (judge_id = auth.uid() OR public.is_admin());

CREATE POLICY "Score items access linked to evaluations"
ON public.score_items FOR ALL
TO authenticated
USING (
    evaluation_id IN (
        SELECT id FROM public.evaluations WHERE judge_id = auth.uid() OR public.is_admin()
    )
);

-- ------------------------------------------------------------------------------
-- POLICIES: RESULTS, LEADERBOARD & CERTIFICATES
-- ------------------------------------------------------------------------------

CREATE POLICY "Public leaderboard viewable only when published and finalized"
ON public.results FOR SELECT
TO public
USING (is_published = true AND is_provisional = false);

CREATE POLICY "Admins and managers can view provisional results"
ON public.results FOR ALL
TO authenticated
USING (public.is_admin() OR public.has_role('RESULT_APPROVER'));

CREATE POLICY "Certificates viewable by owner or public verification"
ON public.certificates FOR SELECT
TO public
USING (true);

-- ------------------------------------------------------------------------------
-- POLICIES: SUPPORT & SYSTEM
-- ------------------------------------------------------------------------------

CREATE POLICY "Support tickets viewable by creator or staff"
ON public.support_tickets FOR ALL
TO authenticated
USING (user_id = auth.uid() OR public.has_role('SUPPORT_STAFF') OR public.is_admin());

CREATE POLICY "Support messages viewable by ticket participants"
ON public.support_messages FOR ALL
TO authenticated
USING (
    ticket_id IN (
        SELECT id FROM public.support_tickets
        WHERE user_id = auth.uid() OR public.has_role('SUPPORT_STAFF') OR public.is_admin()
    )
);

CREATE POLICY "Audit logs only accessible by super admins"
ON public.audit_logs FOR SELECT
TO authenticated
USING (public.has_role('SUPER_ADMIN'));

