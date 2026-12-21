import crypto from 'crypto';
import type {
  AdminPermissions,
  AdvertisementCampaign,
  Announcement,
  AuditLog,
  CampaignAnalyticsEvent,
  CmsPage,
  CmsSection,
  CmsVersion,
  ContactEnquiry,
  District,
  EventCategory,
  EventFaq,
  EventPrize,
  EventRule,
  EventSectionConfig,
  EventSpeaker,
  EventSponsor,
  GalleryImage,
  MediaAsset,
  NavigationItem,
  NotificationRecord,
  NotificationTemplate,
  PlatformCategory,
  ScheduleItem,
  SiteSettings,
  Testimonial,
  ThezarEvent,
  UserAccount,
} from '../types';
import { DEFAULT_DISTRICT_ADMIN_PERMISSIONS, SUPER_ADMIN_PERMISSIONS } from '../types';
import {
  assertDatabaseReady,
  appendDevAuditLog,
  getDevStore,
  isSupabaseConfigured,
  updateDevStore,
} from './store';
import {
  getSupabaseAdminClient,
  loadUserAccountFromSupabase,
  mapAdCampaignRow,
  mapCmsSectionRow,
  mapDistrictRow,
  mapEventRow,
} from './supabase-db';
import { hashPassword, hashToken, verifyPassword } from './crypto';

/** Build a URL-safe lowercase slug from an explicit slug or fallback name. */
export function normalizeSlug(slug?: string | null, fallbackName?: string | null): string {
  const source = typeof slug === 'string' && slug.trim()
    ? slug
    : typeof fallbackName === 'string'
      ? fallbackName
      : '';
  const cleaned = source
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || `item-${crypto.randomUUID().slice(0, 8)}`;
}

export const db = {
  // ---------------------------------------------------------------------------
  // RATE LIMITING & OTP CHALLENGES
  // ---------------------------------------------------------------------------
  async checkRateLimit(key: string, maxHits: number, windowMs: number): Promise<boolean> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      let allowed = true;
      updateDevStore((d) => {
        const now = Date.now();
        const rec = d.rateLimits[key];
        if (!rec || now - rec.windowStart > windowMs) {
          d.rateLimits[key] = { hits: 1, windowStart: now };
          allowed = true;
        } else if (rec.hits >= maxHits) {
          allowed = false;
        } else {
          rec.hits += 1;
          allowed = true;
        }
      });
      return allowed;
    }

    const client = getSupabaseAdminClient();
    const { data: existing } = await client
      .from('rate_limits')
      .select('*')
      .eq('rate_key', key)
      .maybeSingle();

    const now = new Date();
    if (!existing || now.getTime() - new Date(existing.window_start).getTime() > windowMs) {
      await client.from('rate_limits').upsert({
        rate_key: key,
        hits: 1,
        window_start: now.toISOString(),
      });
      return true;
    }

    if (existing.hits >= maxHits) {
      return false;
    }

    await client
      .from('rate_limits')
      .update({ hits: existing.hits + 1 })
      .eq('rate_key', key);
    return true;
  },

  async getOtpChallenge(phone: string) {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return getDevStore().otpChallenges[phone] || null;
    }
    const client = getSupabaseAdminClient();
    const { data } = await client.from('otp_challenges').select('*').eq('phone', phone).maybeSingle();
    if (!data) return null;
    return {
      phone: data.phone,
      otpHash: data.otp_hash,
      expiresAt: new Date(data.expires_at).getTime(),
      attempts: data.attempts,
      lastSentAt: new Date(data.last_sent_at).getTime(),
      fullName: data.full_name,
      email: data.email,
    };
  },

  async saveOtpChallenge(record: {
    phone: string;
    otpHash: string;
    expiresAt: number;
    attempts: number;
    lastSentAt: number;
    fullName?: string;
    email?: string;
  }) {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      updateDevStore((d) => {
        d.otpChallenges[record.phone] = record;
      });
      return;
    }
    const client = getSupabaseAdminClient();
    await client.from('otp_challenges').upsert({
      phone: record.phone,
      otp_hash: record.otpHash,
      expires_at: new Date(record.expiresAt).toISOString(),
      attempts: record.attempts,
      last_sent_at: new Date(record.lastSentAt).toISOString(),
      full_name: record.fullName || null,
      email: record.email || null,
    });
  },

  async incrementOtpAttempts(phone: string) {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      updateDevStore((d) => {
        if (d.otpChallenges[phone]) d.otpChallenges[phone].attempts += 1;
      });
      return;
    }
    const client = getSupabaseAdminClient();
    const existing = await this.getOtpChallenge(phone);
    if (existing) {
      await client
        .from('otp_challenges')
        .update({ attempts: existing.attempts + 1 })
        .eq('phone', phone);
    }
  },

  async deleteOtpChallenge(phone: string) {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      updateDevStore((d) => {
        delete d.otpChallenges[phone];
      });
      return;
    }
    const client = getSupabaseAdminClient();
    await client.from('otp_challenges').delete().eq('phone', phone);
  },

  // ---------------------------------------------------------------------------
  // USERS, ROLES, SESSIONS & DISTRICT ADMIN GOVERNANCE
  // ---------------------------------------------------------------------------
  async getUserById(userId: string): Promise<UserAccount | null> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return getDevStore().users.find((u) => u.id === userId) || null;
    }
    const client = getSupabaseAdminClient();
    const { data } = await client.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (!data) return null;
    return loadUserAccountFromSupabase(data);
  },

  async getUserByEmail(email: string): Promise<UserAccount | null> {
    assertDatabaseReady();
    const clean = email.trim().toLowerCase();
    if (!isSupabaseConfigured()) {
      return getDevStore().users.find((u) => u.email.toLowerCase() === clean) || null;
    }
    const client = getSupabaseAdminClient();
    const { data } = await client
      .from('profiles')
      .select('*')
      .ilike('email', clean)
      .maybeSingle();
    if (!data) return null;
    return loadUserAccountFromSupabase(data);
  },

  async upsertParticipantByPhone(input: {
    phone: string;
    fullName?: string;
    email?: string;
  }): Promise<UserAccount> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      let account!: UserAccount;
      updateDevStore((d) => {
        let existing = d.users.find((u) => u.phone === input.phone);
        const now = new Date().toISOString();
        if (!existing) {
          existing = {
            id: crypto.randomUUID(),
            fullName: input.fullName || 'THEZAR Participant',
            phone: input.phone,
            email: input.email || '',
            role: 'PARTICIPANT',
            phoneVerified: true,
            isActive: true,
            tokenVersion: 1,
            preferredLanguage: 'en',
            lastLoginAt: now,
            createdAt: now,
          };
          d.users.push(existing);
        } else {
          existing.phoneVerified = true;
          existing.lastLoginAt = now;
          if (input.fullName) existing.fullName = input.fullName;
          if (input.email) existing.email = input.email;
        }
        account = existing;
      });
      return account;
    }

    const client = getSupabaseAdminClient();
    const { data: existing } = await client
      .from('profiles')
      .select('*')
      .eq('phone', input.phone)
      .maybeSingle();

    const now = new Date().toISOString();
    if (existing) {
      const { data: updated } = await client
        .from('profiles')
        .update({
          phone_verified: true,
          last_login_at: now,
          full_name: input.fullName || existing.full_name,
          email: input.email || existing.email,
        })
        .eq('id', existing.id)
        .select('*')
        .single();
      return loadUserAccountFromSupabase(updated || existing);
    }

    const newId = crypto.randomUUID();
    const { data: created, error } = await client
      .from('profiles')
      .insert({
        id: newId,
        full_name: input.fullName || 'THEZAR Participant',
        phone: input.phone,
        email: input.email || null,
        role: 'PARTICIPANT',
        phone_verified: true,
        is_active: true,
        token_version: 1,
        last_login_at: now,
      })
      .select('*')
      .single();

    if (error || !created) {
      throw new Error(`Failed to create participant profile: ${error?.message}`);
    }
    return loadUserAccountFromSupabase(created);
  },

  async createOrBootstrapAdmin(input: {
    email: string;
    fullName: string;
    phone?: string;
    password: string;
    role: 'SUPER_ADMIN' | 'DISTRICT_ADMIN';
    districtIds?: string[];
    eventIds?: string[];
    permissions?: Partial<AdminPermissions>;
    createdBy?: string;
  }): Promise<UserAccount> {
    assertDatabaseReady();
    const cleanEmail = input.email.trim().toLowerCase();
    const passwordHash = hashPassword(input.password);
    const now = new Date().toISOString();
    const perms: AdminPermissions =
      input.role === 'SUPER_ADMIN'
        ? { ...SUPER_ADMIN_PERMISSIONS }
        : { ...DEFAULT_DISTRICT_ADMIN_PERMISSIONS, ...(input.permissions || {}) };

    if (!isSupabaseConfigured()) {
      let created!: UserAccount;
      updateDevStore((d) => {
        const dup = d.users.find((u) => u.email.toLowerCase() === cleanEmail);
        if (dup) {
          throw new Error('An account with this email already exists.');
        }
        created = {
          id: crypto.randomUUID(),
          fullName: input.fullName,
          phone: input.phone || '',
          email: cleanEmail,
          role: input.role,
          phoneVerified: false,
          isActive: true,
          passwordHash,
          mfaEnabled: false,
          tokenVersion: 1,
          districtIds: input.districtIds || [],
          eventIds: input.eventIds || [],
          permissions: perms,
          createdAt: now,
          updatedAt: now,
        };
        d.users.push(created);
      });
      return created;
    }

    const client = getSupabaseAdminClient();
    const newId = crypto.randomUUID();
    const { data: profile, error } = await client
      .from('profiles')
      .insert({
        id: newId,
        full_name: input.fullName,
        phone: input.phone || null,
        email: cleanEmail,
        role: input.role,
        password_hash: passwordHash,
        is_active: true,
        token_version: 1,
      })
      .select('*')
      .single();

    if (error || !profile) {
      throw new Error(error?.message || 'Failed to create admin account');
    }

    if (input.role === 'DISTRICT_ADMIN') {
      await client.from('admin_permissions').upsert({
        user_id: newId,
        can_create_events: perms.canCreateEvents,
        can_edit_events: perms.canEditEvents,
        can_publish_directly: perms.canPublishDirectly,
        can_modify_ticket_prices: perms.canModifyTicketPrices,
        can_approve_registrations: perms.canApproveRegistrations,
        can_cancel_events: perms.canCancelEvents,
        can_send_bulk_notifications: perms.canSendBulkNotifications,
        can_export_participants: perms.canExportParticipants,
        can_manage_ads: perms.canManageAds,
        can_manage_media: perms.canManageMedia,
        can_scan_tickets: perms.canScanTickets,
        can_submit_refunds: perms.canSubmitRefunds,
        can_view_reports: perms.canViewReports,
        updated_by: input.createdBy || null,
      });

      if (input.districtIds?.length) {
        await client.from('district_assignments').insert(
          input.districtIds.map((districtId) => ({
            user_id: newId,
            district_id: districtId,
            assigned_by: input.createdBy || null,
          }))
        );
      }
      if (input.eventIds?.length) {
        await client.from('admin_event_assignments').insert(
          input.eventIds.map((eventId) => ({
            user_id: newId,
            event_id: eventId,
            assigned_by: input.createdBy || null,
          }))
        );
      }
    }

    return loadUserAccountFromSupabase(profile);
  },

  async listAdmins(): Promise<UserAccount[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return getDevStore()
        .users.filter((u) => u.role === 'SUPER_ADMIN' || u.role === 'DISTRICT_ADMIN')
        .map(({ passwordHash: _p, mfaSecret: _m, ...safe }) => safe as UserAccount);
    }
    const client = getSupabaseAdminClient();
    const { data } = await client
      .from('profiles')
      .select('*')
      .in('role', ['SUPER_ADMIN', 'DISTRICT_ADMIN'])
      .order('created_at', { ascending: false });
    const rows = data || [];
    return Promise.all(rows.map(loadUserAccountFromSupabase));
  },

  async updateAdminGovernance(
    targetUserId: string,
    updates: {
      isActive?: boolean;
      districtIds?: string[];
      eventIds?: string[];
      permissions?: Partial<AdminPermissions>;
      revokeSessions?: boolean;
      mfaEnabled?: boolean;
      mfaSecret?: string | null;
      password?: string;
    },
    actorId: string
  ): Promise<UserAccount | null> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      let updated: UserAccount | null = null;
      updateDevStore((d) => {
        const u = d.users.find((x) => x.id === targetUserId);
        if (!u) return;
        if (updates.isActive !== undefined) u.isActive = updates.isActive;
        if (updates.districtIds !== undefined) u.districtIds = updates.districtIds;
        if (updates.eventIds !== undefined) u.eventIds = updates.eventIds;
        if (updates.permissions) {
          u.permissions = {
            ...(u.permissions || DEFAULT_DISTRICT_ADMIN_PERMISSIONS),
            ...updates.permissions,
          };
        }
        if (updates.revokeSessions) u.tokenVersion = (u.tokenVersion || 1) + 1;
        if (updates.mfaEnabled !== undefined) u.mfaEnabled = updates.mfaEnabled;
        if (updates.mfaSecret !== undefined) u.mfaSecret = updates.mfaSecret;
        if (updates.password) u.passwordHash = hashPassword(updates.password);
        u.updatedAt = new Date().toISOString();
        updated = u;
      });
      return updated;
    }

    const client = getSupabaseAdminClient();
    const existing = await this.getUserById(targetUserId);
    if (!existing) return null;

    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (updates.isActive !== undefined) patch.is_active = updates.isActive;
    if (updates.revokeSessions) patch.token_version = (existing.tokenVersion || 1) + 1;
    if (updates.mfaEnabled !== undefined) patch.mfa_enabled = updates.mfaEnabled;
    if (updates.mfaSecret !== undefined) patch.mfa_secret = updates.mfaSecret;
    if (updates.password) patch.password_hash = hashPassword(updates.password);

    await client.from('profiles').update(patch).eq('id', targetUserId);

    if (updates.districtIds !== undefined) {
      await client.from('district_assignments').delete().eq('user_id', targetUserId);
      if (updates.districtIds.length > 0) {
        await client.from('district_assignments').insert(
          updates.districtIds.map((districtId) => ({
            user_id: targetUserId,
            district_id: districtId,
            assigned_by: actorId,
          }))
        );
      }
    }

    if (updates.eventIds !== undefined) {
      await client.from('admin_event_assignments').delete().eq('user_id', targetUserId);
      if (updates.eventIds.length > 0) {
        await client.from('admin_event_assignments').insert(
          updates.eventIds.map((eventId) => ({
            user_id: targetUserId,
            event_id: eventId,
            assigned_by: actorId,
          }))
        );
      }
    }

    if (updates.permissions) {
      const merged = { ...(existing.permissions || DEFAULT_DISTRICT_ADMIN_PERMISSIONS), ...updates.permissions };
      await client.from('admin_permissions').upsert({
        user_id: targetUserId,
        can_create_events: merged.canCreateEvents,
        can_edit_events: merged.canEditEvents,
        can_publish_directly: merged.canPublishDirectly,
        can_modify_ticket_prices: merged.canModifyTicketPrices,
        can_approve_registrations: merged.canApproveRegistrations,
        can_cancel_events: merged.canCancelEvents,
        can_send_bulk_notifications: merged.canSendBulkNotifications,
        can_export_participants: merged.canExportParticipants,
        can_manage_ads: merged.canManageAds,
        can_manage_media: merged.canManageMedia,
        can_scan_tickets: merged.canScanTickets,
        can_submit_refunds: merged.canSubmitRefunds,
        can_view_reports: merged.canViewReports,
        updated_by: actorId,
      });
    }

    return this.getUserById(targetUserId);
  },

  async saveAdminSession(userId: string, jti: string, expUnix: number, ip?: string, ua?: string) {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) return;
    const client = getSupabaseAdminClient();
    await client.from('admin_sessions').insert({
      user_id: userId,
      token_jti: jti,
      ip_address: ip || null,
      user_agent: ua || null,
      expires_at: new Date(expUnix * 1000).toISOString(),
    });
  },

  async revokeSessionJti(jti: string) {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      updateDevStore((d) => {
        if (!d.revokedJtis.includes(jti)) d.revokedJtis.push(jti);
      });
      return;
    }
    const client = getSupabaseAdminClient();
    await client
      .from('admin_sessions')
      .update({ revoked_at: new Date().toISOString() })
      .eq('token_jti', jti);
  },

  async isSessionRevoked(jti: string): Promise<boolean> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return getDevStore().revokedJtis.includes(jti);
    }
    const client = getSupabaseAdminClient();
    const { data } = await client
      .from('admin_sessions')
      .select('revoked_at')
      .eq('token_jti', jti)
      .maybeSingle();
    return Boolean(data?.revoked_at);
  },

  async updateUserProfile(
    userId: string,
    patch: { fullName?: string; email?: string; city?: string; districtId?: string; preferredLanguage?: 'en' | 'ta' }
  ): Promise<UserAccount | null> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      let updated: UserAccount | null = null;
      updateDevStore((d) => {
        const u = d.users.find((x) => x.id === userId);
        if (!u) return;
        if (patch.fullName) u.fullName = patch.fullName;
        if (patch.email !== undefined) u.email = patch.email;
        if (patch.city !== undefined) u.city = patch.city;
        if (patch.districtId !== undefined) u.districtId = patch.districtId;
        if (patch.preferredLanguage) u.preferredLanguage = patch.preferredLanguage;
        u.updatedAt = new Date().toISOString();
        updated = u;
      });
      return updated;
    }
    const client = getSupabaseAdminClient();
    const dbPatch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.fullName) dbPatch.full_name = patch.fullName;
    if (patch.email !== undefined) dbPatch.email = patch.email;
    if (patch.city !== undefined) dbPatch.city = patch.city;
    if (patch.districtId !== undefined) dbPatch.district_id = patch.districtId;
    if (patch.preferredLanguage) dbPatch.preferred_language = patch.preferredLanguage;

    await client.from('profiles').update(dbPatch).eq('id', userId);
    return this.getUserById(userId);
  },

  async hasAnySuperAdmin(): Promise<boolean> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return getDevStore().users.some((u) => u.role === 'SUPER_ADMIN' && u.isActive);
    }
    const client = getSupabaseAdminClient();
    const { count } = await client
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'SUPER_ADMIN')
      .eq('is_active', true);
    return (count || 0) > 0;
  },

  async getAdminByUsername(username: string): Promise<UserAccount | null> {
    assertDatabaseReady();
    const clean = username.trim().toLowerCase();
    if (!clean) return null;
    if (!isSupabaseConfigured()) {
      const matches = getDevStore().users.filter(
        (u) =>
          (u.role === 'SUPER_ADMIN' || u.role === 'DISTRICT_ADMIN') &&
          u.fullName.trim().toLowerCase() === clean
      );
      return matches.length === 1 ? matches[0] : null;
    }
    const client = getSupabaseAdminClient();
    const { data } = await client
      .from('profiles')
      .select('*')
      .in('role', ['SUPER_ADMIN', 'DISTRICT_ADMIN'])
      .ilike('full_name', clean);
    if (!data || data.length !== 1) return null;
    return loadUserAccountFromSupabase(data[0]);
  },

  async verifyAdminCredentials(identifier: string, password: string): Promise<UserAccount | null> {
    const clean = identifier.trim();
    let user = await this.getUserByEmail(clean);
    if (!user && !clean.includes('@')) {
      user = await this.getAdminByUsername(clean);
    }
    if (!user || !user.isActive) return null;
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'DISTRICT_ADMIN') return null;
    if (!verifyPassword(password, user.passwordHash)) return null;
    return user;
  },

  async createInvitation(input: {
    email: string;
    fullName: string;
    phone?: string;
    districtIds: string[];
    permissions: AdminPermissions;
    invitedBy: string;
  }): Promise<{ rawToken: string; expiresAt: string }> {
    assertDatabaseReady();
    const rawToken = crypto.randomBytes(24).toString('hex');
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    if (!isSupabaseConfigured()) {
      // Dev store: immediately create pending invitation or return token
      updateDevStore((d) => {
        d.auditLogs.unshift({
          id: crypto.randomUUID(),
          actorId: input.invitedBy,
          actorRole: 'SUPER_ADMIN',
          action: 'ADMIN_INVITED',
          entityType: 'USER',
          details: { email: input.email, tokenHash, districtIds: input.districtIds },
          createdAt: new Date().toISOString(),
        });
      });
      return { rawToken, expiresAt };
    }

    const client = getSupabaseAdminClient();
    await client.from('admin_invitations').insert({
      email: input.email.toLowerCase(),
      full_name: input.fullName,
      phone: input.phone || null,
      role: 'DISTRICT_ADMIN',
      token_hash: tokenHash,
      district_ids: input.districtIds,
      permissions: input.permissions,
      invited_by: input.invitedBy,
      expires_at: expiresAt,
    });

    return { rawToken, expiresAt };
  },

  // ---------------------------------------------------------------------------
  // DISTRICTS
  // ---------------------------------------------------------------------------
  async listDistricts(includeHidden = false): Promise<District[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      const list = getDevStore().districts;
      return (includeHidden ? list : list.filter((d) => d.isActive && d.isPublic)).sort(
        (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)
      );
    }
    const client = getSupabaseAdminClient();
    let q = client.from('districts').select('*');
    if (!includeHidden) {
      q = q.eq('is_active', true).eq('is_public', true);
    }
    const { data } = await q.order('display_order', { ascending: true }).order('name', { ascending: true });
    return (data || []).map(mapDistrictRow);
  },

  async getDistrictBySlug(slug: string): Promise<District | null> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return getDevStore().districts.find((d) => d.slug === slug) || null;
    }
    const client = getSupabaseAdminClient();
    const { data } = await client.from('districts').select('*').eq('slug', slug).maybeSingle();
    return data ? mapDistrictRow(data) : null;
  },

  async getDistrictById(id: string): Promise<District | null> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return getDevStore().districts.find((d) => d.id === id) || null;
    }
    const client = getSupabaseAdminClient();
    const { data } = await client.from('districts').select('*').eq('id', id).maybeSingle();
    return data ? mapDistrictRow(data) : null;
  },

  async upsertDistrict(input: Partial<District> & { name: string; code: string; slug: string; zone: string }): Promise<District> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    if (!isSupabaseConfigured()) {
      let saved!: District;
      updateDevStore((d) => {
        const existing = input.id ? d.districts.find((x) => x.id === input.id) : null;
        if (existing) {
          Object.assign(existing, input, { updatedAt: now });
          saved = existing;
        } else {
          saved = {
            id: crypto.randomUUID(),
            code: input.code.toUpperCase(),
            name: input.name,
            tamilName: input.tamilName || null,
            slug: input.slug.toLowerCase(),
            zone: input.zone,
            state: input.state || 'Tamil Nadu',
            headquarters: input.headquarters || input.name,
            description: input.description || null,
            tamilDescription: input.tamilDescription || null,
            bannerUrl: input.bannerUrl || null,
            contactName: input.contactName || null,
            contactPhone: input.contactPhone || null,
            contactEmail: input.contactEmail || null,
            isActive: input.isActive !== false,
            isPublic: input.isPublic !== false,
            displayOrder: input.displayOrder ?? d.districts.length + 1,
            createdAt: now,
            updatedAt: now,
          };
          d.districts.push(saved);
        }
      });
      return saved;
    }

    const client = getSupabaseAdminClient();
    const payload = {
      ...(input.id ? { id: input.id } : {}),
      code: input.code.toUpperCase(),
      name: input.name,
      tamil_name: input.tamilName || null,
      slug: input.slug.toLowerCase(),
      zone: input.zone,
      state: input.state || 'Tamil Nadu',
      headquarters: input.headquarters || input.name,
      description: input.description || null,
      tamil_description: input.tamilDescription || null,
      banner_url: input.bannerUrl || null,
      contact_name: input.contactName || null,
      contact_phone: input.contactPhone || null,
      contact_email: input.contactEmail || null,
      is_active: input.isActive !== false,
      is_public: input.isPublic !== false,
      display_order: input.displayOrder ?? 0,
      updated_at: now,
    };
    const { data, error } = await client.from('districts').upsert(payload).select('*').single();
    if (error || !data) throw new Error(error?.message || 'Failed to save district');
    return mapDistrictRow(data);
  },

  // ---------------------------------------------------------------------------
  // PLATFORM CATEGORIES & EVENTS
  // ---------------------------------------------------------------------------
  async listPlatformCategories(includeInactive = false): Promise<PlatformCategory[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      const list = getDevStore().platformCategories;
      return (includeInactive ? list : list.filter((c) => c.isActive)).sort(
        (a, b) => a.displayOrder - b.displayOrder
      );
    }
    const client = getSupabaseAdminClient();
    let q = client.from('platform_event_categories').select('*');
    if (!includeInactive) q = q.eq('is_active', true);
    const { data } = await q.order('display_order', { ascending: true });
    return (data || []).map((r: any) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      tamilName: r.tamil_name,
      description: r.description,
      tamilDescription: r.tamil_description,
      icon: r.icon,
      imageUrl: r.image_url,
      isActive: r.is_active,
      displayOrder: r.display_order,
    }));
  },

  async upsertPlatformCategory(input: Partial<PlatformCategory> & { name: string; slug?: string }): Promise<PlatformCategory> {
    assertDatabaseReady();
    const hasNameOrSlug =
      (typeof input.slug === 'string' && input.slug.trim().length > 0) ||
      (typeof input.name === 'string' && input.name.trim().length > 0);
    if (!hasNameOrSlug) {
      throw new Error('Category name or slug is required');
    }
    const resolvedSlug = normalizeSlug(input.slug, input.name);

    if (!isSupabaseConfigured()) {
      let saved!: PlatformCategory;
      updateDevStore((d) => {
        const existing = input.id ? d.platformCategories.find((x) => x.id === input.id) : null;
        if (existing) {
          Object.assign(existing, {
            ...input,
            slug: input.slug ? normalizeSlug(input.slug, existing.name) : existing.slug,
          });
          saved = existing;
        } else {
          saved = {
            id: crypto.randomUUID(),
            slug: resolvedSlug,
            name: input.name,
            tamilName: input.tamilName || null,
            description: input.description || null,
            tamilDescription: input.tamilDescription || null,
            icon: input.icon || 'Layers',
            imageUrl: input.imageUrl || null,
            isActive: input.isActive !== false,
            displayOrder: input.displayOrder ?? d.platformCategories.length + 1,
          };
          d.platformCategories.push(saved);
        }
      });
      return saved;
    }

    const client = getSupabaseAdminClient();
    const { data, error } = await client
      .from('platform_event_categories')
      .upsert({
        ...(input.id ? { id: input.id } : {}),
        slug: resolvedSlug,
        name: input.name,
        tamil_name: input.tamilName || null,
        description: input.description || null,
        tamil_description: input.tamilDescription || null,
        icon: input.icon || 'Layers',
        image_url: input.imageUrl || null,
        is_active: input.isActive !== false,
        display_order: input.displayOrder ?? 0,
        updated_at: new Date().toISOString(),
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Failed to save platform category');
    return {
      id: data.id,
      slug: data.slug,
      name: data.name,
      tamilName: data.tamil_name,
      description: data.description,
      tamilDescription: data.tamil_description,
      icon: data.icon,
      imageUrl: data.image_url,
      isActive: data.is_active,
      displayOrder: data.display_order,
    };
  },

  async listEvents(options?: { includeUnpublished?: boolean; districtId?: string; categoryId?: string }): Promise<ThezarEvent[]> {
    assertDatabaseReady();
    const nowIso = new Date().toISOString();
    if (!isSupabaseConfigured()) {
      let events = getDevStore().events.filter((e) => !e.isArchived);
      if (!options?.includeUnpublished) {
        events = events.filter(
          (e) =>
            e.visibility === 'PUBLIC' &&
            (e.lifecycleStatus === 'PUBLISHED' ||
              e.lifecycleStatus === 'COMPLETED' ||
              e.lifecycleStatus === 'POSTPONED' ||
              (e.lifecycleStatus === 'SCHEDULED' && e.scheduledPublishAt && e.scheduledPublishAt <= nowIso))
        );
      }
      if (options?.districtId) {
        events = events.filter(
          (e) => e.districtId === options.districtId || e.districtIds?.includes(options.districtId!)
        );
      }
      if (options?.categoryId) {
        events = events.filter((e) => e.platformCategoryId === options.categoryId);
      }
      return events;
    }

    const client = getSupabaseAdminClient();
    let q = client.from('thezar_events').select('*').is('deleted_at', null);
    if (!options?.includeUnpublished) {
      q = q.eq('visibility', 'PUBLIC').in('lifecycle_status', ['PUBLISHED', 'COMPLETED', 'POSTPONED']);
    }
    if (options?.districtId) {
      q = q.eq('district_id', options.districtId);
    }
    if (options?.categoryId) {
      q = q.eq('platform_category_id', options.categoryId);
    }
    const { data } = await q.order('is_featured', { ascending: false }).order('created_at', { ascending: false });
    return (data || []).map(mapEventRow);
  },

  async getEventBySlugOrRedirect(slug: string, includeUnpublished = false): Promise<{
    event: ThezarEvent | null;
    redirectToSlug?: string;
  }> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      const store = getDevStore();
      const evt = store.events.find((e) => e.slug === slug);
      if (evt) {
        const isPublic =
          evt.visibility === 'PUBLIC' &&
          ['PUBLISHED', 'COMPLETED', 'POSTPONED'].includes(evt.lifecycleStatus);
        if (!includeUnpublished && !isPublic) return { event: null };
        return { event: evt };
      }
      const redir = store.eventSlugRedirects.find((r) => r.oldSlug === slug);
      if (redir) {
        const target = store.events.find((e) => e.id === redir.eventId);
        if (target) return { event: target, redirectToSlug: target.slug };
      }
      return { event: null };
    }

    const client = getSupabaseAdminClient();
    const { data } = await client.from('thezar_events').select('*').eq('slug', slug).maybeSingle();
    if (data) {
      const evt = mapEventRow(data);
      const isPublic =
        evt.visibility === 'PUBLIC' &&
        ['PUBLISHED', 'COMPLETED', 'POSTPONED'].includes(evt.lifecycleStatus);
      if (!includeUnpublished && !isPublic) return { event: null };
      return { event: evt };
    }

    const { data: redir } = await client
      .from('event_slug_redirects')
      .select('event_id')
      .eq('old_slug', slug)
      .maybeSingle();
    if (redir?.event_id) {
      const target = await this.getEventById(redir.event_id);
      if (target) return { event: target, redirectToSlug: target.slug };
    }
    return { event: null };
  },

  async getEventById(id: string): Promise<ThezarEvent | null> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return getDevStore().events.find((e) => e.id === id) || null;
    }
    const client = getSupabaseAdminClient();
    const { data } = await client.from('thezar_events').select('*').eq('id', id).maybeSingle();
    return data ? mapEventRow(data) : null;
  },

  async upsertEvent(input: Partial<ThezarEvent> & { name: string; slug: string; code: string }): Promise<ThezarEvent> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    if (!isSupabaseConfigured()) {
      let saved!: ThezarEvent;
      updateDevStore((d) => {
        const existing = input.id ? d.events.find((e) => e.id === input.id) : null;
        if (existing) {
          if (input.slug && input.slug !== existing.slug) {
            d.eventSlugRedirects.push({ oldSlug: existing.slug, eventId: existing.id });
          }
          Object.assign(existing, input, { updatedAt: now });
          saved = existing;
        } else {
          const newId = crypto.randomUUID();
          saved = {
            id: newId,
            slug: input.slug.toLowerCase(),
            code: input.code.toUpperCase(),
            name: input.name,
            tamilName: input.tamilName || null,
            tagline: input.tagline || null,
            shortDescription: input.shortDescription || null,
            description: input.description || '',
            tamilDescription: input.tamilDescription || null,
            platformCategoryId: input.platformCategoryId || null,
            eventType: input.eventType || 'Community Event',
            organizerName: input.organizerName || 'THEZAR',
            organizerContactName: input.organizerContactName || null,
            organizerPhone: input.organizerPhone || null,
            organizerEmail: input.organizerEmail || null,
            districtId: input.districtId || null,
            districtIds: input.districtIds || (input.districtId ? [input.districtId] : []),
            coverImageUrl: input.coverImageUrl || input.desktopBannerUrl || '/hero-stage.jpg',
            desktopBannerUrl: input.desktopBannerUrl || input.coverImageUrl || '/hero-stage.jpg',
            mobileBannerUrl: input.mobileBannerUrl || input.desktopBannerUrl || '/hero-stage.jpg',
            thumbnailUrl: input.thumbnailUrl || input.coverImageUrl || '/hero-stage.jpg',
            promoVideoUrl: input.promoVideoUrl || null,
            ogImageUrl: input.ogImageUrl || input.coverImageUrl || '/hero-stage.jpg',
            brochureUrl: input.brochureUrl || null,
            accentColor: input.accentColor || '#D4A33D',
            secondaryColor: input.secondaryColor || '#B50918',
            eventDate: input.eventDate || null,
            eventEndDate: input.eventEndDate || null,
            eventStartTime: input.eventStartTime || null,
            eventEndTime: input.eventEndTime || null,
            dateTba: input.dateTba ?? !input.eventDate,
            timezone: input.timezone || 'Asia/Kolkata',
            venueName: input.venueName || null,
            venueAddress: input.venueAddress || null,
            googleMapsUrl: input.googleMapsUrl || null,
            registrationFeePaise: input.registrationFeePaise ?? 0,
            currency: input.currency || 'INR',
            registrationOpenAt: input.registrationOpenAt || null,
            registrationCloseAt: input.registrationCloseAt || null,
            ticketSalesOpenAt: input.ticketSalesOpenAt || null,
            ticketSalesCloseAt: input.ticketSalesCloseAt || null,
            maxCapacity: input.maxCapacity ?? null,
            allowIndividual: input.allowIndividual !== false,
            allowTeam: Boolean(input.allowTeam),
            waitlistEnabled: Boolean(input.waitlistEnabled),
            requiresApproval: Boolean(input.requiresApproval),
            registrationEnabled: input.registrationEnabled !== false,
            registrationConfirmationPolicy: input.registrationConfirmationPolicy || 'ON_PAYMENT',
            isFree: input.isFree ?? (input.registrationFeePaise ?? 0) === 0,
            status: input.status || 'UPCOMING',
            lifecycleStatus: input.lifecycleStatus || 'DRAFT',
            registrationAvailability: input.registrationAvailability || 'OPEN',
            visibility: input.visibility || 'PUBLIC',
            scheduledPublishAt: input.scheduledPublishAt || null,
            publishedAt: input.lifecycleStatus === 'PUBLISHED' ? now : null,
            createdBy: input.createdBy || null,
            isFeatured: Boolean(input.isFeatured),
            announcementBarText: input.announcementBarText || null,
            eligibilitySummary: input.eligibilitySummary || null,
            rulesSummary: input.rulesSummary || null,
            highlights: input.highlights || [],
            seoTitle: input.seoTitle || input.name,
            seoDescription: input.seoDescription || input.shortDescription || input.description || '',
            isArchived: false,
            createdAt: now,
            updatedAt: now,
          };
          d.events.unshift(saved);
          // Initialize default event sections
          d.eventSections.push(
            { id: crypto.randomUUID(), eventId: newId, sectionType: 'HERO', internalName: 'Hero', isVisible: true, displayOrder: 1, configJson: {} },
            { id: crypto.randomUUID(), eventId: newId, sectionType: 'ABOUT', internalName: 'About', isVisible: true, displayOrder: 2, configJson: {} },
            { id: crypto.randomUUID(), eventId: newId, sectionType: 'TICKETS', internalName: 'Tickets', isVisible: true, displayOrder: 3, configJson: {} },
            { id: crypto.randomUUID(), eventId: newId, sectionType: 'SCHEDULE', internalName: 'Schedule', isVisible: true, displayOrder: 4, configJson: {} },
            { id: crypto.randomUUID(), eventId: newId, sectionType: 'VENUE', internalName: 'Venue', isVisible: true, displayOrder: 5, configJson: {} }
          );
        }
      });
      return saved;
    }

    const client = getSupabaseAdminClient();
    const existing = input.id ? await this.getEventById(input.id) : null;
    if (existing && input.slug && input.slug !== existing.slug) {
      await client.from('event_slug_redirects').upsert({ old_slug: existing.slug, event_id: existing.id });
    }

    const row: Record<string, unknown> = {
      ...(input.id ? { id: input.id } : {}),
      slug: input.slug.toLowerCase(),
      code: input.code.toUpperCase(),
      name: input.name,
      tamil_name: input.tamilName ?? existing?.tamilName ?? null,
      tagline: input.tagline ?? existing?.tagline ?? null,
      short_description: input.shortDescription ?? existing?.shortDescription ?? null,
      description: input.description ?? existing?.description ?? '',
      tamil_description: input.tamilDescription ?? existing?.tamilDescription ?? null,
      platform_category_id: input.platformCategoryId ?? existing?.platformCategoryId ?? null,
      event_type: input.eventType ?? existing?.eventType ?? 'Community Event',
      organizer_name: input.organizerName ?? existing?.organizerName ?? 'THEZAR',
      organizer_contact_name: input.organizerContactName ?? existing?.organizerContactName ?? null,
      organizer_phone: input.organizerPhone ?? existing?.organizerPhone ?? null,
      organizer_email: input.organizerEmail ?? existing?.organizerEmail ?? null,
      district_id: input.districtId ?? existing?.districtId ?? null,
      cover_image_url: input.coverImageUrl ?? existing?.coverImageUrl ?? '/hero-stage.jpg',
      desktop_banner_url: input.desktopBannerUrl ?? existing?.desktopBannerUrl ?? '/hero-stage.jpg',
      mobile_banner_url: input.mobileBannerUrl ?? existing?.mobileBannerUrl ?? '/hero-stage.jpg',
      thumbnail_url: input.thumbnailUrl ?? existing?.thumbnailUrl ?? '/hero-stage.jpg',
      promo_video_url: input.promoVideoUrl ?? existing?.promoVideoUrl ?? null,
      og_image_url: input.ogImageUrl ?? existing?.ogImageUrl ?? '/hero-stage.jpg',
      brochure_url: input.brochureUrl ?? existing?.brochureUrl ?? null,
      accent_color: input.accentColor ?? existing?.accentColor ?? '#D4A33D',
      secondary_color: input.secondaryColor ?? existing?.secondaryColor ?? '#B50918',
      event_date: input.eventDate !== undefined ? input.eventDate : existing?.eventDate ?? null,
      event_end_date: input.eventEndDate !== undefined ? input.eventEndDate : existing?.eventEndDate ?? null,
      event_start_time: input.eventStartTime !== undefined ? input.eventStartTime : existing?.eventStartTime ?? null,
      event_end_time: input.eventEndTime !== undefined ? input.eventEndTime : existing?.eventEndTime ?? null,
      date_tba: input.dateTba ?? existing?.dateTba ?? false,
      timezone: input.timezone ?? existing?.timezone ?? 'Asia/Kolkata',
      venue_name: input.venueName !== undefined ? input.venueName : existing?.venueName ?? null,
      venue_address: input.venueAddress !== undefined ? input.venueAddress : existing?.venueAddress ?? null,
      google_maps_url: input.googleMapsUrl !== undefined ? input.googleMapsUrl : existing?.googleMapsUrl ?? null,
      registration_fee_paise: input.registrationFeePaise ?? existing?.registrationFeePaise ?? 0,
      currency: input.currency ?? existing?.currency ?? 'INR',
      max_capacity: input.maxCapacity !== undefined ? input.maxCapacity : existing?.maxCapacity ?? null,
      allow_individual: input.allowIndividual ?? existing?.allowIndividual ?? true,
      allow_team: input.allowTeam ?? existing?.allowTeam ?? false,
      waitlist_enabled: input.waitlistEnabled ?? existing?.waitlistEnabled ?? false,
      requires_approval: input.requiresApproval ?? existing?.requiresApproval ?? false,
      registration_enabled: input.registrationEnabled ?? existing?.registrationEnabled ?? true,
      is_free: input.isFree ?? existing?.isFree ?? false,
      status: input.status ?? existing?.status ?? 'REGISTRATION_OPEN',
      lifecycle_status: input.lifecycleStatus ?? existing?.lifecycleStatus ?? 'DRAFT',
      registration_availability: input.registrationAvailability ?? existing?.registrationAvailability ?? 'OPEN',
      visibility: input.visibility ?? existing?.visibility ?? 'PUBLIC',
      scheduled_publish_at: input.scheduledPublishAt ?? existing?.scheduledPublishAt ?? null,
      published_at:
        (input.lifecycleStatus === 'PUBLISHED' && !existing?.publishedAt) ? now : existing?.publishedAt ?? null,
      approved_by: input.approvedBy ?? existing?.approvedBy ?? null,
      approved_at: input.approvedAt ?? existing?.approvedAt ?? null,
      rejection_reason: input.rejectionReason ?? existing?.rejectionReason ?? null,
      created_by: input.createdBy ?? existing?.createdBy ?? null,
      is_featured: input.isFeatured ?? existing?.isFeatured ?? false,
      announcement_bar_text: input.announcementBarText ?? existing?.announcementBarText ?? null,
      eligibility_summary: input.eligibilitySummary ?? existing?.eligibilitySummary ?? null,
      rules_summary: input.rulesSummary ?? existing?.rulesSummary ?? null,
      highlights: input.highlights ?? existing?.highlights ?? [],
      seo_title: input.seoTitle ?? existing?.seoTitle ?? input.name,
      seo_description: input.seoDescription ?? existing?.seoDescription ?? null,
      updated_at: now,
    };

    const { data, error } = await client.from('thezar_events').upsert(row).select('*').single();
    if (error || !data) throw new Error(error?.message || 'Failed to save event');
    return mapEventRow(data);
  },

  async listEventCategories(eventId?: string, includeDraft = false): Promise<EventCategory[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      let cats = getDevStore().eventCategories;
      if (eventId) cats = cats.filter((c) => c.eventId === eventId);
      if (!includeDraft) cats = cats.filter((c) => c.isPublished);
      return cats.sort((a, b) => a.displayOrder - b.displayOrder);
    }
    const client = getSupabaseAdminClient();
    let q = client.from('event_categories').select('*');
    if (eventId) q = q.eq('event_id', eventId);
    if (!includeDraft) q = q.eq('is_published', true);
    const { data } = await q.order('display_order', { ascending: true });
    return (data || []).map((c: any) => ({
      id: c.id,
      eventId: c.event_id,
      slug: c.slug,
      name: c.name,
      tamilName: c.tamil_name,
      description: c.description,
      tamilDescription: c.tamil_description,
      imageUrl: c.image_url,
      eligibility: c.eligibility,
      participationInstructions: c.participation_instructions,
      preparationRequirements: c.preparation_requirements,
      judgingCriteria: Array.isArray(c.judging_criteria) ? c.judging_criteria : [],
      rules: c.rules,
      additionalFeePaise: c.additional_fee_paise ?? 0,
      maxCapacity: c.max_capacity,
      isPublished: c.is_published,
      isDraft: c.is_draft,
      registrationOpen: c.registration_open,
      displayOrder: c.display_order,
    }));
  },

  async listSchedules(eventId?: string): Promise<ScheduleItem[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      let list = getDevStore().schedules;
      if (eventId) list = list.filter((s) => s.eventId === eventId);
      return list.sort((a, b) => a.displayOrder - b.displayOrder);
    }
    const client = getSupabaseAdminClient();
    let q = client.from('event_schedules').select('*');
    if (eventId) q = q.eq('event_id', eventId);
    const { data } = await q.order('display_order', { ascending: true });
    return (data || []).map((s: any) => ({
      id: s.id,
      eventId: s.event_id,
      activityName: s.activity_name,
      activityDate: s.activity_date,
      startTime: s.start_time,
      endTime: s.end_time,
      location: s.location,
      description: s.description,
      status: s.status,
      displayOrder: s.display_order,
    }));
  },

  async listEventSubResources(eventId: string): Promise<{
    sections: EventSectionConfig[];
    rules: EventRule[];
    faqs: EventFaq[];
    speakers: EventSpeaker[];
    prizes: EventPrize[];
    sponsors: EventSponsor[];
  }> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      const store = getDevStore();
      return {
        sections: store.eventSections.filter((s) => s.eventId === eventId).sort((a, b) => a.displayOrder - b.displayOrder),
        rules: store.eventRules.filter((r) => r.eventId === eventId).sort((a, b) => a.displayOrder - b.displayOrder),
        faqs: store.eventFaqs.filter((f) => f.eventId === eventId).sort((a, b) => a.displayOrder - b.displayOrder),
        speakers: store.eventSpeakers.filter((sp) => sp.eventId === eventId).sort((a, b) => a.displayOrder - b.displayOrder),
        prizes: store.eventPrizes.filter((p) => p.eventId === eventId).sort((a, b) => a.displayOrder - b.displayOrder),
        sponsors: store.eventSponsors.filter((sp) => sp.eventId === eventId && sp.isActive).sort((a, b) => a.displayOrder - b.displayOrder),
      };
    }

    const client = getSupabaseAdminClient();
    const [sec, rul, faq, spk, prz, spn] = await Promise.all([
      client.from('event_sections').select('*').eq('event_id', eventId).order('display_order'),
      client.from('event_rules').select('*').eq('event_id', eventId).order('display_order'),
      client.from('event_faqs').select('*').eq('event_id', eventId).order('display_order'),
      client.from('event_speakers').select('*').eq('event_id', eventId).order('display_order'),
      client.from('event_prizes').select('*').eq('event_id', eventId).order('display_order'),
      client.from('event_sponsors').select('*').eq('event_id', eventId).eq('is_active', true).order('display_order'),
    ]);
    return {
      sections: (sec.data || []).map((x: any) => ({
        id: x.id,
        eventId: x.event_id,
        sectionType: x.section_type,
        internalName: x.internal_name,
        title: x.title,
        tamilTitle: x.tamil_title,
        subtitle: x.subtitle,
        tamilSubtitle: x.tamil_subtitle,
        content: x.content,
        tamilContent: x.tamil_content,
        configJson: x.config_json || {},
        isVisible: x.is_visible !== false,
        displayOrder: x.display_order,
      })),
      rules: (rul.data || []).map((x: any) => ({
        id: x.id,
        eventId: x.event_id,
        title: x.title,
        tamilTitle: x.tamil_title,
        content: x.content,
        tamilContent: x.tamil_content,
        category: x.category || 'General',
        displayOrder: x.display_order,
        isPublished: x.is_published,
      })),
      faqs: (faq.data || []).map((x: any) => ({
        id: x.id,
        eventId: x.event_id,
        question: x.question,
        tamilQuestion: x.tamil_question,
        answer: x.answer,
        tamilAnswer: x.tamil_answer,
        category: x.category || 'General',
        displayOrder: x.display_order,
        isPublished: x.is_published,
      })),
      speakers: (spk.data || []).map((x: any) => ({
        id: x.id,
        eventId: x.event_id,
        name: x.name,
        roleType: x.role_type,
        designation: x.designation,
        bio: x.bio,
        photoUrl: x.photo_url,
        displayOrder: x.display_order,
      })),
      prizes: (prz.data || []).map((x: any) => ({
        id: x.id,
        eventId: x.event_id,
        title: x.title,
        tamilTitle: x.tamil_title,
        description: x.description,
        rewardValue: x.reward_value,
        rankLabel: x.rank_label,
        displayOrder: x.display_order,
      })),
      sponsors: (spn.data || []).map((x: any) => ({
        id: x.id,
        eventId: x.event_id,
        name: x.name,
        tier: x.tier,
        logoUrl: x.logo_url,
        websiteUrl: x.website_url,
        description: x.description,
        displayOrder: x.display_order,
        isActive: x.is_active,
      })),
    };
  },

  // ---------------------------------------------------------------------------
  // CMS, SITE SETTINGS, NAVIGATION, MEDIA & ADVERTISEMENTS
  // ---------------------------------------------------------------------------
  async getSiteSettings(): Promise<SiteSettings> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return getDevStore().siteSettings;
    }
    const client = getSupabaseAdminClient();
    const { data } = await client.from('site_settings').select('*').in('key', ['brand_identity', 'seo_defaults']);
    const brand = data?.find((r: any) => r.key === 'brand_identity')?.value || {};
    const seo = data?.find((r: any) => r.key === 'seo_defaults')?.value || {};
    return {
      organizationName: brand.organizationName || 'THEZAR',
      platformName: brand.platformName || 'THEZAR Events',
      tagline: brand.tagline || 'Where Experiences Become Memories.',
      logo: brand.logo || '/logo.png',
      phone: brand.phone || '+91 99447 04699',
      email: brand.email || 'thezarevents@gmail.com',
      address: brand.address || 'Tirunelveli 627001, Tamil Nadu',
      officeLabel: brand.officeLabel || 'THEZAR Secretariat Office',
      techPartner: brand.techPartner || 'Powered by Kaira Technologies',
      maintenanceMode: Boolean(brand.maintenanceMode),
      seoTitle: seo.siteTitle || 'THEZAR Events | Where Experiences Become Memories',
      seoDescription: seo.metaDescription || '',
      ogImage: seo.ogImage || '/hero-stage.jpg',
    };
  },

  async updateSiteSettings(patch: Partial<SiteSettings>, actorId: string): Promise<SiteSettings> {
    assertDatabaseReady();
    const current = await this.getSiteSettings();
    const next = { ...current, ...patch };
    if (!isSupabaseConfigured()) {
      updateDevStore((d) => {
        d.siteSettings = next;
      });
      return next;
    }
    const client = getSupabaseAdminClient();
    await client.from('site_settings').upsert([
      {
        key: 'brand_identity',
        value: {
          organizationName: next.organizationName,
          platformName: next.platformName,
          tagline: next.tagline,
          logo: next.logo,
          phone: next.phone,
          email: next.email,
          address: next.address,
          officeLabel: next.officeLabel,
          techPartner: next.techPartner,
          maintenanceMode: next.maintenanceMode,
        },
        updated_by: actorId,
        updated_at: new Date().toISOString(),
      },
      {
        key: 'seo_defaults',
        value: {
          siteTitle: next.seoTitle,
          metaDescription: next.seoDescription,
          ogImage: next.ogImage,
        },
        updated_by: actorId,
        updated_at: new Date().toISOString(),
      },
    ]);
    return next;
  },

  async listNavigationItems(includeHidden = false): Promise<NavigationItem[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      const items = getDevStore().navigationItems;
      return (includeHidden ? items : items.filter((i) => i.isVisible)).sort(
        (a, b) => a.displayOrder - b.displayOrder
      );
    }
    const client = getSupabaseAdminClient();
    let q = client.from('navigation_items').select('*');
    if (!includeHidden) q = q.eq('is_visible', true);
    const { data } = await q.order('display_order', { ascending: true });
    return (data || []).map((r: any) => ({
      id: r.id,
      location: r.location,
      label: r.label,
      tamilLabel: r.tamil_label,
      href: r.href,
      displayOrder: r.display_order,
      isVisible: r.is_visible,
      openInNewTab: r.open_in_new_tab,
    }));
  },

  async saveNavigationItems(items: NavigationItem[]): Promise<NavigationItem[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      updateDevStore((d) => {
        d.navigationItems = items;
      });
      return items;
    }
    const client = getSupabaseAdminClient();
    await client.from('navigation_items').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    const { data } = await client
      .from('navigation_items')
      .insert(
        items.map((i, idx) => ({
          location: i.location,
          label: i.label,
          tamil_label: i.tamilLabel || null,
          href: i.href,
          display_order: i.displayOrder ?? idx + 1,
          is_visible: i.isVisible !== false,
          open_in_new_tab: Boolean(i.openInNewTab),
        }))
      )
      .select('*');
    return (data || []).map((r: any) => ({
      id: r.id,
      location: r.location,
      label: r.label,
      tamilLabel: r.tamil_label,
      href: r.href,
      displayOrder: r.display_order,
      isVisible: r.is_visible,
      openInNewTab: r.open_in_new_tab,
    }));
  },

  async listCmsPages(includeDrafts = false): Promise<CmsPage[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      const list = getDevStore().cmsPages;
      return includeDrafts ? list : list.filter((p) => p.status === 'PUBLISHED');
    }
    const client = getSupabaseAdminClient();
    let q = client.from('cms_pages').select('*');
    if (!includeDrafts) q = q.eq('status', 'PUBLISHED');
    const { data } = await q.order('created_at', { ascending: true });
    return (data || []).map((p: any) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      tamilTitle: p.tamil_title,
      pageType: p.page_type,
      seoTitle: p.seo_title,
      seoDescription: p.seo_description,
      ogImageUrl: p.og_image_url,
      status: p.status,
      scheduledPublishAt: p.scheduled_publish_at,
      publishedAt: p.published_at,
      updatedBy: p.updated_by,
      updatedAt: p.updated_at,
    }));
  },

  async getCmsPageWithSections(
    slug: string,
    includeDrafts = false
  ): Promise<{ page: CmsPage | null; sections: CmsSection[]; versions: CmsVersion[] }> {
    assertDatabaseReady();
    const now = new Date();
    if (!isSupabaseConfigured()) {
      const store = getDevStore();
      const page = store.cmsPages.find((p) => p.slug === slug) || null;
      if (!page || (!includeDrafts && page.status !== 'PUBLISHED')) {
        return { page: null, sections: [], versions: [] };
      }
      let sections = store.cmsSections.filter((s) => s.pageId === page.id);
      if (!includeDrafts) {
        sections = sections.filter((s) => {
          if (!s.isVisible || s.status !== 'PUBLISHED') return false;
          if (s.scheduledPublishAt && new Date(s.scheduledPublishAt) > now) return false;
          if (s.scheduledExpireAt && new Date(s.scheduledExpireAt) <= now) return false;
          return true;
        });
      }
      const versions = includeDrafts
        ? store.cmsVersions.filter((v) => v.pageId === page.id).sort((a, b) => b.versionNumber - a.versionNumber)
        : [];
      return { page, sections: sections.sort((a, b) => a.displayOrder - b.displayOrder), versions };
    }

    const client = getSupabaseAdminClient();
    const { data: pageRow } = await client.from('cms_pages').select('*').eq('slug', slug).maybeSingle();
    if (!pageRow || (!includeDrafts && pageRow.status !== 'PUBLISHED')) {
      return { page: null, sections: [], versions: [] };
    }
    const { data: secRows } = await client
      .from('cms_sections')
      .select('*')
      .eq('page_id', pageRow.id)
      .order('display_order', { ascending: true });

    let sections = (secRows || []).map(mapCmsSectionRow);
    if (!includeDrafts) {
      sections = sections.filter((s) => {
        if (!s.isVisible || s.status !== 'PUBLISHED') return false;
        if (s.scheduledPublishAt && new Date(s.scheduledPublishAt) > now) return false;
        if (s.scheduledExpireAt && new Date(s.scheduledExpireAt) <= now) return false;
        return true;
      });
    }

    let versions: CmsVersion[] = [];
    if (includeDrafts) {
      const { data: verRows } = await client
        .from('cms_versions')
        .select('*')
        .eq('page_id', pageRow.id)
        .order('version_number', { ascending: false })
        .limit(20);
      versions = (verRows || []).map((v: any) => ({
        id: v.id,
        pageId: v.page_id,
        versionNumber: v.version_number,
        snapshot: v.snapshot || [],
        changeSummary: v.change_summary,
        createdBy: v.created_by,
        createdAt: v.created_at,
      }));
    }

    return {
      page: {
        id: pageRow.id,
        slug: pageRow.slug,
        title: pageRow.title,
        tamilTitle: pageRow.tamil_title,
        pageType: pageRow.page_type,
        seoTitle: pageRow.seo_title,
        seoDescription: pageRow.seo_description,
        ogImageUrl: pageRow.og_image_url,
        status: pageRow.status,
        scheduledPublishAt: pageRow.scheduled_publish_at,
        publishedAt: pageRow.published_at,
        updatedBy: pageRow.updated_by,
        updatedAt: pageRow.updated_at,
      },
      sections,
      versions,
    };
  },

  async saveCmsPageSections(
    pageId: string,
    sections: CmsSection[],
    actorId: string,
    changeSummary = 'CMS update'
  ): Promise<CmsSection[]> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    if (!isSupabaseConfigured()) {
      updateDevStore((d) => {
        const prev = d.cmsSections.filter((s) => s.pageId === pageId);
        const existingVersions = d.cmsVersions.filter((v) => v.pageId === pageId);
        const nextVer = (existingVersions[0]?.versionNumber || 0) + 1;
        d.cmsVersions.unshift({
          id: crypto.randomUUID(),
          pageId,
          versionNumber: nextVer,
          snapshot: prev,
          changeSummary,
          createdBy: actorId,
          createdAt: now,
        });
        d.cmsSections = [
          ...d.cmsSections.filter((s) => s.pageId !== pageId),
          ...sections.map((s, idx) => ({
            ...s,
            pageId,
            displayOrder: idx + 1,
            modifiedBy: actorId,
            updatedAt: now,
          })),
        ];
        const page = d.cmsPages.find((p) => p.id === pageId);
        if (page) {
          page.updatedAt = now;
          page.updatedBy = actorId;
        }
      });
      return sections;
    }

    const client = getSupabaseAdminClient();
    const { data: prevRows } = await client.from('cms_sections').select('*').eq('page_id', pageId);
    const { data: latestVer } = await client
      .from('cms_versions')
      .select('version_number')
      .eq('page_id', pageId)
      .order('version_number', { ascending: false })
      .limit(1)
      .maybeSingle();

    await client.from('cms_versions').insert({
      page_id: pageId,
      version_number: (latestVer?.version_number || 0) + 1,
      snapshot: (prevRows || []).map(mapCmsSectionRow),
      change_summary: changeSummary,
      created_by: actorId,
    });

    await client.from('cms_sections').delete().eq('page_id', pageId);
    const rows = sections.map((s, idx) => ({
      ...(s.id && s.id.length === 36 ? { id: s.id } : {}),
      page_id: pageId,
      internal_name: s.internalName || `section_${idx + 1}`,
      block_type: s.blockType,
      heading: s.heading || null,
      tamil_heading: s.tamilHeading || null,
      subheading: s.subheading || null,
      tamil_subheading: s.tamilSubheading || null,
      description: s.description || null,
      tamil_description: s.tamilDescription || null,
      desktop_image_url: s.desktopImageUrl || null,
      mobile_image_url: s.mobileImageUrl || null,
      video_url: s.videoUrl || null,
      image_alt: s.imageAlt || null,
      button_text: s.buttonText || null,
      tamil_button_text: s.tamilButtonText || null,
      button_href: s.buttonHref || null,
      secondary_button_text: s.secondaryButtonText || null,
      secondary_button_href: s.secondaryButtonHref || null,
      layout_config: s.layoutConfig || {},
      background_theme: s.backgroundTheme || 'ivory',
      alignment: s.alignment || 'left',
      display_order: idx + 1,
      is_visible: s.isVisible !== false,
      status: s.status || 'PUBLISHED',
      scheduled_publish_at: s.scheduledPublishAt || null,
      scheduled_expire_at: s.scheduledExpireAt || null,
      content_json: s.contentJson || {},
      modified_by: actorId,
      updated_at: now,
    }));

    const { data: inserted } = await client.from('cms_sections').insert(rows).select('*');
    await client.from('cms_pages').update({ updated_by: actorId, updated_at: now }).eq('id', pageId);
    return (inserted || []).map(mapCmsSectionRow);
  },

  async createCmsPage(input: {
    slug: string;
    title: string;
    tamilTitle?: string;
    seoTitle?: string;
    seoDescription?: string;
    status?: 'DRAFT' | 'PUBLISHED';
    createdBy: string;
  }): Promise<CmsPage> {
    assertDatabaseReady();
    const RESERVED = ['admin', 'dashboard', 'api', 'login', 'signup', 'verify-otp', 'payment', 'events', 'districts', 'categories', 'contestant', 'registration-success'];
    const cleanSlug = input.slug.toLowerCase().replace(/^\/+/, '');
    if (RESERVED.includes(cleanSlug.split('/')[0])) {
      throw new Error(`Slug "${cleanSlug}" conflicts with a reserved platform route.`);
    }
    const now = new Date().toISOString();
    if (!isSupabaseConfigured()) {
      let page!: CmsPage;
      updateDevStore((d) => {
        if (d.cmsPages.some((p) => p.slug === cleanSlug)) {
          throw new Error('A page with this slug already exists.');
        }
        page = {
          id: crypto.randomUUID(),
          slug: cleanSlug,
          title: input.title,
          tamilTitle: input.tamilTitle || null,
          pageType: 'CUSTOM',
          seoTitle: input.seoTitle || input.title,
          seoDescription: input.seoDescription || null,
          status: input.status || 'DRAFT',
          publishedAt: input.status === 'PUBLISHED' ? now : null,
          updatedBy: input.createdBy,
          updatedAt: now,
        };
        d.cmsPages.push(page);
      });
      return page;
    }

    const client = getSupabaseAdminClient();
    const { data, error } = await client
      .from('cms_pages')
      .insert({
        slug: cleanSlug,
        title: input.title,
        tamil_title: input.tamilTitle || null,
        page_type: 'CUSTOM',
        seo_title: input.seoTitle || input.title,
        seo_description: input.seoDescription || null,
        status: input.status || 'DRAFT',
        published_at: input.status === 'PUBLISHED' ? now : null,
        created_by: input.createdBy,
        updated_by: input.createdBy,
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Failed to create CMS page');
    return {
      id: data.id,
      slug: data.slug,
      title: data.title,
      tamilTitle: data.tamil_title,
      pageType: data.page_type,
      seoTitle: data.seo_title,
      seoDescription: data.seo_description,
      status: data.status,
      publishedAt: data.published_at,
      updatedAt: data.updated_at,
    };
  },

  // ---------------------------------------------------------------------------
  // MEDIA LIBRARY
  // ---------------------------------------------------------------------------
  async listMediaAssets(category?: string): Promise<MediaAsset[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      let list = getDevStore().mediaAssets;
      if (category && category !== 'ALL') list = list.filter((m) => m.category === category);
      return list;
    }
    const client = getSupabaseAdminClient();
    let q = client.from('media_assets').select('*');
    if (category && category !== 'ALL') q = q.eq('category', category);
    const { data } = await q.order('created_at', { ascending: false });
    return (data || []).map((r: any) => ({
      id: r.id,
      fileName: r.file_name,
      storageBucket: r.storage_bucket,
      storagePath: r.storage_path,
      publicUrl: r.public_url,
      mimeType: r.mime_type,
      fileSizeBytes: r.file_size_bytes,
      category: r.category,
      folder: r.folder,
      altText: r.alt_text,
      isPrivate: Boolean(r.is_private),
      districtId: r.district_id,
      eventId: r.event_id,
      uploadedBy: r.uploaded_by,
      createdAt: r.created_at,
    }));
  },

  async saveMediaAsset(input: Omit<MediaAsset, 'id' | 'createdAt'>): Promise<MediaAsset> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    if (!isSupabaseConfigured()) {
      const asset: MediaAsset = { id: crypto.randomUUID(), ...input, createdAt: now };
      updateDevStore((d) => {
        d.mediaAssets.unshift(asset);
      });
      return asset;
    }
    const client = getSupabaseAdminClient();
    const { data, error } = await client
      .from('media_assets')
      .insert({
        file_name: input.fileName,
        storage_bucket: input.storageBucket,
        storage_path: input.storagePath,
        public_url: input.publicUrl,
        mime_type: input.mimeType,
        file_size_bytes: input.fileSizeBytes,
        category: input.category,
        folder: input.folder,
        alt_text: input.altText || null,
        is_private: input.isPrivate,
        district_id: input.districtId || null,
        event_id: input.eventId || null,
        uploaded_by: input.uploadedBy || null,
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Failed to save media asset');
    return {
      id: data.id,
      fileName: data.file_name,
      storageBucket: data.storage_bucket,
      storagePath: data.storage_path,
      publicUrl: data.public_url,
      mimeType: data.mime_type,
      fileSizeBytes: data.file_size_bytes,
      category: data.category,
      folder: data.folder,
      altText: data.alt_text,
      isPrivate: data.is_private,
      districtId: data.district_id,
      eventId: data.event_id,
      uploadedBy: data.uploaded_by,
      createdAt: data.created_at,
    };
  },

  async deleteMediaAsset(id: string): Promise<{ deleted: boolean; reason?: string }> {
    assertDatabaseReady();
    const assets = await this.listMediaAssets();
    const target = assets.find((m) => m.id === id);
    if (!target) return { deleted: false, reason: 'Asset not found' };

    // Prevent deletion if actively referenced by published events or CMS sections
    const events = await this.listEvents({ includeUnpublished: true });
    const inUseByEvent = events.some(
      (e) =>
        e.coverImageUrl === target.publicUrl ||
        e.desktopBannerUrl === target.publicUrl ||
        e.mobileBannerUrl === target.publicUrl
    );
    if (inUseByEvent) {
      return {
        deleted: false,
        reason: 'This asset is currently referenced by an event banner or poster. Replace the reference before deleting.',
      };
    }

    if (!isSupabaseConfigured()) {
      updateDevStore((d) => {
        d.mediaAssets = d.mediaAssets.filter((m) => m.id !== id);
      });
      return { deleted: true };
    }
    const client = getSupabaseAdminClient();
    await client.from('media_assets').delete().eq('id', id);
    return { deleted: true };
  },

  // ---------------------------------------------------------------------------
  // ADVERTISEMENT CAMPAIGNS & ANALYTICS
  // ---------------------------------------------------------------------------
  async listAdCampaigns(activeOnly = false): Promise<AdvertisementCampaign[]> {
    assertDatabaseReady();
    const now = new Date();
    if (!isSupabaseConfigured()) {
      let list = getDevStore().adCampaigns;
      if (activeOnly) {
        list = list.filter((c) => {
          if (!c.isActive) return false;
          if (c.startAt && new Date(c.startAt) > now) return false;
          if (c.endAt && new Date(c.endAt) <= now) return false;
          return true;
        });
      }
      return list.sort((a, b) => b.priority - a.priority);
    }

    const client = getSupabaseAdminClient();
    let q = client.from('advertisement_campaigns').select('*');
    if (activeOnly) q = q.eq('is_active', true);
    const { data } = await q.order('priority', { ascending: false });
    let list = (data || []).map(mapAdCampaignRow);
    if (activeOnly) {
      list = list.filter((c) => {
        if (c.startAt && new Date(c.startAt) > now) return false;
        if (c.endAt && new Date(c.endAt) <= now) return false;
        return true;
      });
    }
    return list;
  },

  async upsertAdCampaign(input: Partial<AdvertisementCampaign> & { name: string; adType: AdvertisementCampaign['adType'] }): Promise<AdvertisementCampaign> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    if (!isSupabaseConfigured()) {
      let saved!: AdvertisementCampaign;
      updateDevStore((d) => {
        const existing = input.id ? d.adCampaigns.find((c) => c.id === input.id) : null;
        if (existing) {
          Object.assign(existing, input, { updatedAt: now });
          saved = existing;
        } else {
          saved = {
            id: crypto.randomUUID(),
            name: input.name,
            eventId: input.eventId || null,
            districtId: input.districtId || null,
            adType: input.adType,
            desktopPosterUrl: input.desktopPosterUrl || null,
            mobilePosterUrl: input.mobilePosterUrl || null,
            heading: input.heading || null,
            tamilHeading: input.tamilHeading || null,
            description: input.description || null,
            tamilDescription: input.tamilDescription || null,
            ctaText: input.ctaText || 'Learn More',
            ctaHref: input.ctaHref || '/events',
            targetPages: input.targetPages || ['/'],
            targetAudience: input.targetAudience || 'ALL',
            deviceTarget: input.deviceTarget || 'ALL',
            priority: input.priority ?? 10,
            startAt: input.startAt || null,
            endAt: input.endAt || null,
            displayDelayMs: input.displayDelayMs ?? 1500,
            frequency: input.frequency || 'ONCE_PER_SESSION',
            dismissHours: input.dismissHours ?? 24,
            showCloseButton: input.showCloseButton !== false,
            isActive: input.isActive !== false,
            createdBy: input.createdBy || null,
            createdAt: now,
            updatedAt: now,
          };
          d.adCampaigns.unshift(saved);
        }
      });
      return saved;
    }

    const client = getSupabaseAdminClient();
    const { data, error } = await client
      .from('advertisement_campaigns')
      .upsert({
        ...(input.id ? { id: input.id } : {}),
        name: input.name,
        event_id: input.eventId || null,
        district_id: input.districtId || null,
        ad_type: input.adType,
        desktop_poster_url: input.desktopPosterUrl || null,
        mobile_poster_url: input.mobilePosterUrl || null,
        heading: input.heading || null,
        tamil_heading: input.tamilHeading || null,
        description: input.description || null,
        tamil_description: input.tamilDescription || null,
        cta_text: input.ctaText || 'Learn More',
        cta_href: input.ctaHref || '/events',
        target_pages: input.targetPages || ['/'],
        target_audience: input.targetAudience || 'ALL',
        device_target: input.deviceTarget || 'ALL',
        priority: input.priority ?? 10,
        start_at: input.startAt || null,
        end_at: input.endAt || null,
        display_delay_ms: input.displayDelayMs ?? 1500,
        frequency: input.frequency || 'ONCE_PER_SESSION',
        dismiss_hours: input.dismissHours ?? 24,
        show_close_button: input.showCloseButton !== false,
        is_active: input.isActive !== false,
        created_by: input.createdBy || null,
        updated_at: now,
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Failed to save campaign');
    return mapAdCampaignRow(data);
  },

  async recordAdAnalytics(evt: Omit<CampaignAnalyticsEvent, 'id' | 'createdAt'>) {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      updateDevStore((d) => {
        d.campaignAnalytics.push({
          id: crypto.randomUUID(),
          ...evt,
          createdAt: new Date().toISOString(),
        });
      });
      return;
    }
    const client = getSupabaseAdminClient();
    await client.from('campaign_analytics').insert({
      campaign_id: evt.campaignId,
      event_type: evt.eventType,
      session_id: evt.sessionId || null,
      user_id: evt.userId || null,
      page_path: evt.pagePath || null,
      device_type: evt.deviceType || null,
    });
  },

  async getAdAnalyticsSummary() {
    assertDatabaseReady();
    const campaigns = await this.listAdCampaigns(false);
    let events: CampaignAnalyticsEvent[] = [];
    if (!isSupabaseConfigured()) {
      events = getDevStore().campaignAnalytics;
    } else {
      const client = getSupabaseAdminClient();
      const { data } = await client.from('campaign_analytics').select('*');
      events = (data || []).map((r: any) => ({
        id: r.id,
        campaignId: r.campaign_id,
        eventType: r.event_type,
        sessionId: r.session_id,
        userId: r.user_id,
        pagePath: r.page_path,
        deviceType: r.device_type,
        createdAt: r.created_at,
      }));
    }

    return campaigns.map((c) => {
      const cEvents = events.filter((e) => e.campaignId === c.id);
      const impressions = cEvents.filter((e) => e.eventType === 'IMPRESSION').length;
      const clicks = cEvents.filter((e) => e.eventType === 'CLICK').length;
      const dismissals = cEvents.filter((e) => e.eventType === 'DISMISS').length;
      const conversions = cEvents.filter((e) => e.eventType === 'CONVERSION').length;
      return {
        campaign: c,
        impressions,
        clicks,
        dismissals,
        conversions,
        ctrPercent: impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0,
      };
    });
  },

  // ---------------------------------------------------------------------------
  // ANNOUNCEMENTS, GALLERY, TESTIMONIALS, FAVOURITES, NOTIFICATIONS, ENQUIRIES, AUDIT
  // ---------------------------------------------------------------------------
  async listAnnouncements(publishedOnly = true): Promise<Announcement[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      const list = getDevStore().announcements;
      return publishedOnly ? list.filter((a) => a.status === 'PUBLISHED') : list;
    }
    const client = getSupabaseAdminClient();
    let q = client.from('event_announcements').select('*');
    if (publishedOnly) q = q.eq('status', 'PUBLISHED');
    const { data } = await q.order('created_at', { ascending: false });
    return (data || []).map((r: any) => ({
      id: r.id,
      eventId: r.event_id,
      districtId: r.district_id,
      title: r.title,
      message: r.message,
      status: r.status,
      isPinned: Boolean(r.is_pinned),
      publishedAt: r.published_at,
      createdAt: r.created_at,
    }));
  },

  async listGallery(publishedOnly = true): Promise<GalleryImage[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      const list = getDevStore().gallery;
      return (publishedOnly ? list.filter((g) => g.isPublished) : list).sort(
        (a, b) => a.displayOrder - b.displayOrder
      );
    }
    const client = getSupabaseAdminClient();
    let q = client.from('gallery_images').select('*');
    if (publishedOnly) q = q.eq('is_published', true);
    const { data } = await q.order('display_order', { ascending: true });
    return (data || []).map((r: any) => ({
      id: r.id,
      eventId: r.event_id,
      districtId: r.district_id,
      title: r.title,
      caption: r.caption,
      category: r.category,
      imageUrl: r.image_url,
      isPromotional: Boolean(r.is_promotional),
      isPublished: Boolean(r.is_published),
      displayOrder: r.display_order,
    }));
  },

  async listTestimonials(publishedOnly = true): Promise<Testimonial[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      const list = getDevStore().testimonials;
      return publishedOnly ? list.filter((t) => t.isPublished) : list;
    }
    const client = getSupabaseAdminClient();
    let q = client.from('testimonials').select('*');
    if (publishedOnly) q = q.eq('is_published', true);
    const { data } = await q.order('display_order', { ascending: true });
    return (data || []).map((r: any) => ({
      id: r.id,
      eventId: r.event_id,
      authorName: r.author_name,
      authorRole: r.author_role,
      districtName: r.district_name,
      quote: r.quote,
      tamilQuote: r.tamil_quote,
      avatarUrl: r.avatar_url,
      rating: r.rating,
      isPublished: r.is_published,
      displayOrder: r.display_order,
    }));
  },

  async listUserFavourites(userId: string): Promise<string[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return getDevStore().favourites.filter((f) => f.userId === userId).map((f) => f.eventId);
    }
    const client = getSupabaseAdminClient();
    const { data } = await client.from('favourites').select('event_id').eq('user_id', userId);
    return (data || []).map((r: any) => r.event_id);
  },

  async toggleFavourite(userId: string, eventId: string): Promise<boolean> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      let saved = false;
      updateDevStore((d) => {
        const idx = d.favourites.findIndex((f) => f.userId === userId && f.eventId === eventId);
        if (idx >= 0) {
          d.favourites.splice(idx, 1);
          saved = false;
        } else {
          d.favourites.push({ userId, eventId, createdAt: new Date().toISOString() });
          saved = true;
        }
      });
      return saved;
    }
    const client = getSupabaseAdminClient();
    const { data } = await client
      .from('favourites')
      .select('id')
      .eq('user_id', userId)
      .eq('event_id', eventId)
      .maybeSingle();
    if (data?.id) {
      await client.from('favourites').delete().eq('id', data.id);
      return false;
    }
    await client.from('favourites').insert({ user_id: userId, event_id: eventId });
    return true;
  },

  async createNotification(input: {
    userId: string;
    eventId?: string | null;
    districtId?: string | null;
    title: string;
    message: string;
    channel?: 'IN_APP' | 'EMAIL' | 'SMS' | 'WHATSAPP';
    category?: string;
  }): Promise<NotificationRecord> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    if (!isSupabaseConfigured()) {
      const rec: NotificationRecord = {
        id: crypto.randomUUID(),
        userId: input.userId,
        eventId: input.eventId || null,
        districtId: input.districtId || null,
        title: input.title,
        message: input.message,
        channel: input.channel || 'IN_APP',
        category: input.category || 'TRANSACTIONAL',
        status: 'SENT',
        isRead: false,
        sentAt: now,
        createdAt: now,
      };
      updateDevStore((d) => {
        d.notifications.unshift(rec);
      });
      return rec;
    }
    const client = getSupabaseAdminClient();
    const { data, error } = await client
      .from('notifications')
      .insert({
        user_id: input.userId,
        event_id: input.eventId || null,
        district_id: input.districtId || null,
        title: input.title,
        message: input.message,
        channel: input.channel || 'IN_APP',
        category: input.category || 'TRANSACTIONAL',
        status: 'SENT',
        sent_at: now,
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Failed to create notification');
    return {
      id: data.id,
      userId: data.user_id,
      eventId: data.event_id,
      districtId: data.district_id,
      title: data.title,
      message: data.message,
      channel: data.channel,
      category: data.category,
      status: data.status,
      isRead: data.is_read,
      sentAt: data.sent_at,
      createdAt: data.created_at,
    };
  },

  async listUserNotifications(userId: string): Promise<NotificationRecord[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return getDevStore().notifications.filter((n) => n.userId === userId);
    }
    const client = getSupabaseAdminClient();
    const { data } = await client
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);
    return (data || []).map((d: any) => ({
      id: d.id,
      userId: d.user_id,
      eventId: d.event_id,
      districtId: d.district_id,
      title: d.title,
      message: d.message,
      channel: d.channel,
      category: d.category,
      status: d.status,
      isRead: d.is_read,
      sentAt: d.sent_at,
      createdAt: d.created_at,
    }));
  },

  async listNotificationTemplates(): Promise<NotificationTemplate[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return getDevStore().notificationTemplates;
    }
    const client = getSupabaseAdminClient();
    const { data } = await client.from('notification_templates').select('*');
    return (data || []).map((r: any) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      channel: r.channel,
      subject: r.subject,
      bodyTemplate: r.body_template,
      tamilBodyTemplate: r.tamil_body_template,
      isTransactional: r.is_transactional,
      isActive: r.is_active,
    }));
  },

  async listEnquiries(): Promise<ContactEnquiry[]> {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      return getDevStore().enquiries;
    }
    const client = getSupabaseAdminClient();
    const { data } = await client.from('contact_enquiries').select('*').order('created_at', { ascending: false });
    return (data || []).map((r: any) => ({
      id: r.id,
      eventId: r.event_id,
      districtId: r.district_id,
      fullName: r.full_name,
      phone: r.phone,
      email: r.email,
      registrationCode: r.registration_code,
      category: r.category,
      subject: r.subject,
      message: r.message,
      consentAccepted: r.consent_accepted,
      status: r.status,
      adminNotes: r.admin_notes,
      createdAt: r.created_at,
    }));
  },

  async createEnquiry(input: Omit<ContactEnquiry, 'id' | 'status' | 'createdAt'>): Promise<ContactEnquiry> {
    assertDatabaseReady();
    const now = new Date().toISOString();
    if (!isSupabaseConfigured()) {
      const rec: ContactEnquiry = { id: crypto.randomUUID(), ...input, status: 'OPEN', createdAt: now };
      updateDevStore((d) => {
        d.enquiries.unshift(rec);
      });
      return rec;
    }
    const client = getSupabaseAdminClient();
    const { data, error } = await client
      .from('contact_enquiries')
      .insert({
        event_id: input.eventId || null,
        district_id: input.districtId || null,
        full_name: input.fullName,
        phone: input.phone,
        email: input.email,
        registration_code: input.registrationCode || null,
        category: input.category,
        subject: input.subject,
        message: input.message,
        consent_accepted: input.consentAccepted,
        status: 'OPEN',
      })
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Failed to save enquiry');
    return {
      id: data.id,
      eventId: data.event_id,
      districtId: data.district_id,
      fullName: data.full_name,
      phone: data.phone,
      email: data.email,
      registrationCode: data.registration_code,
      category: data.category,
      subject: data.subject,
      message: data.message,
      consentAccepted: data.consent_accepted,
      status: data.status,
      createdAt: data.created_at,
    };
  },

  async logAudit(entry: Omit<AuditLog, 'id' | 'createdAt'>) {
    assertDatabaseReady();
    if (!isSupabaseConfigured()) {
      updateDevStore((d) => {
        appendDevAuditLog(d, entry);
      });
      return;
    }
    const client = getSupabaseAdminClient();
    await client.from('admin_audit_logs').insert({
      actor_id: entry.actorId || null,
      actor_role: entry.actorRole || null,
      action: entry.action,
      entity_type: entry.entityType,
      entity_id: entry.entityId || null,
      event_id: entry.eventId || null,
      district_id: entry.districtId || null,
      details: entry.details || {},
      previous_values: entry.previousValues || null,
      updated_values: entry.updatedValues || null,
    });
  },

  async listAuditLogs(filters?: { districtId?: string; eventId?: string; action?: string; limit?: number }): Promise<AuditLog[]> {
    assertDatabaseReady();
    const limit = filters?.limit || 100;
    if (!isSupabaseConfigured()) {
      let logs = getDevStore().auditLogs;
      if (filters?.districtId) logs = logs.filter((l) => l.districtId === filters.districtId);
      if (filters?.eventId) logs = logs.filter((l) => l.eventId === filters.eventId);
      if (filters?.action) logs = logs.filter((l) => l.action.includes(filters.action!));
      return logs.slice(0, limit);
    }
    const client = getSupabaseAdminClient();
    let q = client.from('admin_audit_logs').select('*');
    if (filters?.districtId) q = q.eq('district_id', filters.districtId);
    if (filters?.eventId) q = q.eq('event_id', filters.eventId);
    if (filters?.action) q = q.ilike('action', `%${filters.action}%`);
    const { data } = await q.order('created_at', { ascending: false }).limit(limit);
    return (data || []).map((r: any) => ({
      id: r.id,
      actorId: r.actor_id,
      actorRole: r.actor_role,
      action: r.action,
      entityType: r.entity_type,
      entityId: r.entity_id,
      eventId: r.event_id,
      districtId: r.district_id,
      details: r.details || {},
      previousValues: r.previous_values,
      updatedValues: r.updated_values,
      createdAt: r.created_at,
    }));
  },
};
