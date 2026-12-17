-- ==============================================================================
-- THEZAR EVENTS PLATFORM - MIGRATION 006: ROW LEVEL SECURITY FOR MULTI-EVENT
-- Enforces strict isolation for SUPER_ADMIN, DISTRICT_ADMIN, and PARTICIPANT.
-- ==============================================================================

-- Helper functions for 3-role RBAC
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'SUPER_ADMIN' AND p.is_active = true
  ) OR EXISTS (
    SELECT 1 FROM public.user_roles ur
    JOIN public.roles r ON ur.role_id = r.id
    WHERE ur.user_id = auth.uid() AND r.code = 'SUPER_ADMIN'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_district_admin_for_district(p_district_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  IF public.is_super_admin() THEN
    RETURN true;
  END IF;

  RETURN EXISTS (
    SELECT 1
    FROM public.profiles p
    JOIN public.district_assignments da ON da.user_id = p.id
    WHERE p.id = auth.uid()
      AND p.role = 'DISTRICT_ADMIN'
      AND p.is_active = true
      AND da.district_id = p_district_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_authorized_for_event(p_event_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  IF public.is_super_admin() THEN
    RETURN true;
  END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.admin_event_assignments aea
    JOIN public.profiles p ON p.id = aea.user_id
    WHERE aea.user_id = auth.uid()
      AND aea.event_id = p_event_id
      AND p.role = 'DISTRICT_ADMIN'
      AND p.is_active = true
  ) OR EXISTS (
    SELECT 1 FROM public.thezar_events e
    WHERE e.id = p_event_id
      AND e.district_id IS NOT NULL
      AND public.is_district_admin_for_district(e.district_id)
  ) OR EXISTS (
    SELECT 1 FROM public.event_districts ed
    WHERE ed.event_id = p_event_id
      AND public.is_district_admin_for_district(ed.district_id)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enable RLS on all new tables
ALTER TABLE public.admin_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_event_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.otp_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_event_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_editions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_speakers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_prizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_slug_redirects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_form_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discount_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.waitlist_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discount_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.advertisement_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communication_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favourites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policy_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_consents ENABLE ROW LEVEL SECURITY;

-- Replace permissive public read on thezar_events so drafts are never exposed via anon key
DROP POLICY IF EXISTS "Public read events" ON public.thezar_events;
CREATE POLICY "Public read published events"
ON public.thezar_events FOR SELECT
USING (
  (lifecycle_status IN ('PUBLISHED', 'COMPLETED', 'POSTPONED') AND visibility = 'PUBLIC' AND deleted_at IS NULL)
  OR public.is_authorized_for_event(id)
);

-- Public metadata policies
CREATE POLICY "Public read active platform categories" ON public.platform_event_categories FOR SELECT USING (is_active = true OR public.is_super_admin());
CREATE POLICY "Public read published cms pages" ON public.cms_pages FOR SELECT USING (status = 'PUBLISHED' OR public.is_super_admin());
CREATE POLICY "Public read published cms sections" ON public.cms_sections FOR SELECT USING (
  (status = 'PUBLISHED' AND is_visible = true) OR public.is_super_admin()
);
CREATE POLICY "Public read visible navigation" ON public.navigation_items FOR SELECT USING (is_visible = true OR public.is_super_admin());
CREATE POLICY "Public read site settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Public read active policies" ON public.policy_versions FOR SELECT USING (is_active = true OR public.is_super_admin());
CREATE POLICY "Public read event sub-resources" ON public.event_sections FOR SELECT USING (is_visible = true OR public.is_authorized_for_event(event_id));
CREATE POLICY "Public read event rules" ON public.event_rules FOR SELECT USING (is_published = true OR public.is_authorized_for_event(event_id));
CREATE POLICY "Public read event faqs" ON public.event_faqs FOR SELECT USING (is_published = true OR public.is_super_admin());
CREATE POLICY "Public read event speakers" ON public.event_speakers FOR SELECT USING (true);
CREATE POLICY "Public read event prizes" ON public.event_prizes FOR SELECT USING (true);
CREATE POLICY "Public read active sponsors" ON public.event_sponsors FOR SELECT USING (is_active = true OR public.is_super_admin());
CREATE POLICY "Public read event districts" ON public.event_districts FOR SELECT USING (true);
CREATE POLICY "Public read event editions" ON public.event_editions FOR SELECT USING (true);
CREATE POLICY "Public read slug redirects" ON public.event_slug_redirects FOR SELECT USING (true);
CREATE POLICY "Public read active tickets types" ON public.ticket_types FOR SELECT USING (is_active = true OR public.is_authorized_for_event(event_id));
CREATE POLICY "Public read published testimonials" ON public.testimonials FOR SELECT USING (is_published = true OR public.is_super_admin());
CREATE POLICY "Public read active campaigns" ON public.advertisement_campaigns FOR SELECT USING (is_active = true OR public.is_super_admin());
CREATE POLICY "Public insert campaign analytics" ON public.campaign_analytics FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read public media" ON public.media_assets FOR SELECT USING (is_private = false OR public.is_super_admin());

-- Registration form schemas readable by authenticated or public for open events
CREATE POLICY "Public read registration forms" ON public.registration_forms FOR SELECT USING (true);
CREATE POLICY "Public read published form versions" ON public.registration_form_versions FOR SELECT USING (status = 'PUBLISHED' OR public.is_super_admin());
CREATE POLICY "Public read registration fields" ON public.registration_fields FOR SELECT USING (true);

-- Participant-scoped policies
CREATE POLICY "Users manage own favourites" ON public.favourites FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users read own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id OR public.is_super_admin());
CREATE POLICY "Users update own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users manage own comm prefs" ON public.communication_preferences FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users read own ticket orders" ON public.ticket_orders FOR SELECT USING (auth.uid() = user_id OR public.is_authorized_for_event(event_id));
CREATE POLICY "Users read own ticket order items" ON public.ticket_order_items FOR SELECT USING (
  ticket_order_id IN (SELECT id FROM public.ticket_orders WHERE user_id = auth.uid()) OR public.is_super_admin()
);
CREATE POLICY "Users read own tickets" ON public.tickets FOR SELECT USING (auth.uid() = user_id OR public.is_authorized_for_event(event_id));
CREATE POLICY "Users read own certificates" ON public.event_certificates FOR SELECT USING (auth.uid() = user_id OR public.is_authorized_for_event(event_id));
CREATE POLICY "Users manage own feedback" ON public.event_feedback FOR ALL USING (auth.uid() = user_id OR public.is_authorized_for_event(event_id));
CREATE POLICY "Users read own answers" ON public.registration_answers FOR SELECT USING (
  registration_id IN (SELECT id FROM public.event_registrations WHERE user_id = auth.uid())
);
CREATE POLICY "Users read own team members" ON public.registration_team_members FOR SELECT USING (
  registration_id IN (SELECT id FROM public.event_registrations WHERE user_id = auth.uid())
);
CREATE POLICY "Users read own waitlist" ON public.waitlist_entries FOR SELECT USING (auth.uid() = user_id OR public.is_authorized_for_event(event_id));

-- Admin-scoped policies (Super Admin full, District Admin scoped)
CREATE POLICY "Super admin full admin_permissions" ON public.admin_permissions FOR ALL USING (public.is_super_admin() OR user_id = auth.uid());
CREATE POLICY "Super admin full admin_event_assignments" ON public.admin_event_assignments FOR ALL USING (public.is_super_admin() OR user_id = auth.uid());
CREATE POLICY "Super admin manage invitations" ON public.admin_invitations FOR ALL USING (public.is_super_admin());
CREATE POLICY "Users read own admin sessions" ON public.admin_sessions FOR SELECT USING (user_id = auth.uid() OR public.is_super_admin());
CREATE POLICY "Admins read audit logs" ON public.admin_audit_logs FOR SELECT USING (
  public.is_super_admin()
  OR (district_id IS NOT NULL AND public.is_district_admin_for_district(district_id))
);
CREATE POLICY "Authorized staff read attendance" ON public.event_attendance FOR SELECT USING (
  public.is_authorized_for_event(event_id)
);
CREATE POLICY "Authorized staff manage refunds" ON public.refunds FOR SELECT USING (
  public.is_super_admin()
  OR registration_id IN (SELECT id FROM public.event_registrations WHERE public.is_authorized_for_event(event_id))
);
