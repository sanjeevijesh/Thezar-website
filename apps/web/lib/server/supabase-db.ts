import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type {
  AdvertisementCampaign,
  Announcement,
  AttendanceRecord,
  AuditLog,
  CmsPage,
  CmsSection,
  ContactEnquiry,
  District,
  EventCategory,
  EventPass,
  EventRegistration,
  GalleryImage,
  MediaAsset,
  NavigationItem,
  NotificationRecord,
  PaymentOrder,
  PaymentTransaction,
  PlatformCategory,
  RefundRecord,
  RegistrationFormConfig,
  ScheduleItem,
  SiteSettings,
  Testimonial,
  ThezarEvent,
  TicketOrder,
  TicketRecord,
  TicketType,
  UserAccount,
  AdminPermissions,
} from '../types';
import { DEFAULT_DISTRICT_ADMIN_PERMISSIONS, SUPER_ADMIN_PERMISSIONS } from '../types';

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  return Boolean(
    url &&
      key &&
      url.startsWith('http') &&
      !url.includes('mock.supabase.co') &&
      !key.includes('mock-')
  );
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseAdminClient(): SupabaseClient {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase server credentials are not configured.');
  }
  if (!cachedClient) {
    const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL)!;
    const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY)!;
    cachedClient = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return cachedClient;
}

export function mapDistrictRow(r: any): District {
  return {
    id: r.id,
    code: r.code,
    name: r.name,
    tamilName: r.tamil_name,
    slug: r.slug,
    zone: r.zone,
    state: r.state || 'Tamil Nadu',
    headquarters: r.headquarters,
    description: r.description,
    tamilDescription: r.tamil_description,
    bannerUrl: r.banner_url,
    contactName: r.contact_name,
    contactPhone: r.contact_phone,
    contactEmail: r.contact_email,
    isActive: Boolean(r.is_active),
    isPublic: r.is_public !== false,
    displayOrder: r.display_order || 0,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function mapEventRow(r: any): ThezarEvent {
  return {
    id: r.id,
    slug: r.slug,
    code: r.code,
    name: r.name,
    tamilName: r.tamil_name,
    tagline: r.tagline,
    shortDescription: r.short_description,
    description: r.description,
    tamilDescription: r.tamil_description,
    platformCategoryId: r.platform_category_id,
    eventType: r.event_type,
    organizerName: r.organizer_name,
    organizerContactName: r.organizer_contact_name,
    organizerPhone: r.organizer_phone,
    organizerEmail: r.organizer_email,
    districtId: r.district_id,
    coverImageUrl: r.cover_image_url,
    desktopBannerUrl: r.desktop_banner_url || r.cover_image_url,
    mobileBannerUrl: r.mobile_banner_url || r.cover_image_url,
    thumbnailUrl: r.thumbnail_url || r.cover_image_url,
    promoVideoUrl: r.promo_video_url,
    ogImageUrl: r.og_image_url || r.cover_image_url,
    brochureUrl: r.brochure_url,
    accentColor: r.accent_color || '#D4A33D',
    secondaryColor: r.secondary_color || '#B50918',
    eventDate: r.event_date,
    eventEndDate: r.event_end_date,
    eventStartTime: r.event_start_time,
    eventEndTime: r.event_end_time,
    dateTba: Boolean(r.date_tba),
    timezone: r.timezone || 'Asia/Kolkata',
    venueName: r.venue_name,
    venueAddress: r.venue_address,
    googleMapsUrl: r.google_maps_url,
    registrationFeePaise: r.registration_fee_paise ?? 0,
    currency: r.currency || 'INR',
    registrationOpenAt: r.registration_open_at,
    registrationCloseAt: r.registration_close_at,
    ticketSalesOpenAt: r.ticket_sales_open_at,
    ticketSalesCloseAt: r.ticket_sales_close_at,
    maxCapacity: r.max_capacity,
    allowIndividual: r.allow_individual !== false,
    allowTeam: Boolean(r.allow_team),
    minAge: r.min_age,
    maxAge: r.max_age,
    waitlistEnabled: Boolean(r.waitlist_enabled),
    requiresApproval: Boolean(r.requires_approval),
    registrationEnabled: r.registration_enabled !== false,
    registrationConfirmationPolicy: r.registration_confirmation_policy || 'ON_PAYMENT',
    isFree: Boolean(r.is_free),
    status: r.status || 'REGISTRATION_OPEN',
    lifecycleStatus: r.lifecycle_status || 'PUBLISHED',
    registrationAvailability: r.registration_availability || 'OPEN',
    visibility: r.visibility || 'PUBLIC',
    scheduledPublishAt: r.scheduled_publish_at,
    publishedAt: r.published_at,
    approvedBy: r.approved_by,
    approvedAt: r.approved_at,
    rejectionReason: r.rejection_reason,
    createdBy: r.created_by,
    isFeatured: Boolean(r.is_featured),
    announcementBarText: r.announcement_bar_text,
    eligibilitySummary: r.eligibility_summary,
    rulesSummary: r.rules_summary,
    highlights: Array.isArray(r.highlights) ? r.highlights : [],
    seoTitle: r.seo_title,
    seoDescription: r.seo_description,
    isArchived: Boolean(r.is_archived),
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function mapRegistrationRow(r: any): EventRegistration {
  return {
    id: r.id,
    registrationCode: r.registration_code,
    eventId: r.event_id,
    userId: r.user_id,
    districtId: r.district_id,
    categoryId: r.category_id,
    formVersionId: r.form_version_id,
    ticketTypeId: r.ticket_type_id,
    ticketQuantity: r.ticket_quantity || 1,
    fullName: r.full_name,
    phone: r.phone,
    email: r.email,
    district: r.district,
    city: r.city,
    dateOfBirth: r.date_of_birth,
    guardianName: r.guardian_name,
    guardianPhone: r.guardian_phone,
    cakeName: r.cake_name,
    experienceLevel: r.experience_level,
    participantDescription: r.participant_description,
    specialRequirements: r.special_requirements,
    registrationType: r.registration_type || 'INDIVIDUAL',
    teamName: r.team_name,
    answersJson: r.answers_json || {},
    feePaise: r.fee_paise ?? 0,
    discountCode: r.discount_code,
    discountPaise: r.discount_paise ?? 0,
    taxPaise: r.tax_paise ?? 0,
    totalPaise: r.total_paise ?? r.fee_paise ?? 0,
    currency: r.currency || 'INR',
    status: r.status,
    paymentStatus: r.payment_status,
    eligibilityStatus: r.eligibility_status || 'PENDING_REVIEW',
    policyVersionAccepted: r.policy_version_accepted,
    consentAcceptedAt: r.consent_accepted_at,
    approvedBy: r.approved_by,
    approvedAt: r.approved_at,
    rejectionReason: r.rejection_reason,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function mapTicketTypeRow(r: any): TicketType {
  return {
    id: r.id,
    eventId: r.event_id,
    name: r.name,
    tamilName: r.tamil_name,
    description: r.description,
    pricePaise: r.price_paise ?? 0,
    currency: r.currency || 'INR',
    totalQuantity: r.total_quantity ?? 0,
    reservedQuantity: r.reserved_quantity ?? 0,
    soldQuantity: r.sold_quantity ?? 0,
    salesOpenAt: r.sales_open_at,
    salesCloseAt: r.sales_close_at,
    minPerOrder: r.min_per_order ?? 1,
    maxPerOrder: r.max_per_order ?? 5,
    eligibility: r.eligibility,
    isRefundable: Boolean(r.is_refundable),
    cancellationPolicy: r.cancellation_policy,
    isActive: r.is_active !== false,
    displayOrder: r.display_order ?? 0,
  };
}

export function mapTicketRow(r: any): TicketRecord {
  return {
    id: r.id,
    ticketCode: r.ticket_code,
    ticketOrderId: r.ticket_order_id,
    ticketTypeId: r.ticket_type_id,
    ticketTypeName: r.ticket_types?.name || r.ticket_type_name || null,
    eventId: r.event_id,
    registrationId: r.registration_id,
    registrationCode: r.event_registrations?.registration_code || null,
    userId: r.user_id,
    attendeeName: r.attendee_name,
    attendeePhone: r.attendee_phone,
    attendeeEmail: r.attendee_email,
    passToken: r.pass_token,
    status: r.status,
    unitPricePaise: r.unit_price_paise ?? 0,
    issuedAt: r.issued_at,
    revokedAt: r.revoked_at,
    revokedReason: r.revoked_reason,
    checkedInAt: r.checked_in_at,
    checkedInBy: r.checked_in_by,
  };
}

export function mapCmsSectionRow(r: any): CmsSection {
  return {
    id: r.id,
    pageId: r.page_id,
    internalName: r.internal_name,
    blockType: r.block_type,
    heading: r.heading,
    tamilHeading: r.tamil_heading,
    subheading: r.subheading,
    tamilSubheading: r.tamil_subheading,
    description: r.description,
    tamilDescription: r.tamil_description,
    desktopImageUrl: r.desktop_image_url,
    mobileImageUrl: r.mobile_image_url,
    videoUrl: r.video_url,
    imageAlt: r.image_alt,
    buttonText: r.button_text,
    tamilButtonText: r.tamil_button_text,
    buttonHref: r.button_href,
    secondaryButtonText: r.secondary_button_text,
    secondaryButtonHref: r.secondary_button_href,
    layoutConfig: r.layout_config || {},
    backgroundTheme: r.background_theme || 'ivory',
    alignment: r.alignment || 'left',
    displayOrder: r.display_order ?? 0,
    isVisible: r.is_visible !== false,
    status: r.status || 'PUBLISHED',
    scheduledPublishAt: r.scheduled_publish_at,
    scheduledExpireAt: r.scheduled_expire_at,
    contentJson: r.content_json || {},
    modifiedBy: r.modified_by,
    updatedAt: r.updated_at,
  };
}

export function mapAdCampaignRow(r: any): AdvertisementCampaign {
  return {
    id: r.id,
    name: r.name,
    eventId: r.event_id,
    districtId: r.district_id,
    adType: r.ad_type,
    desktopPosterUrl: r.desktop_poster_url,
    mobilePosterUrl: r.mobile_poster_url,
    heading: r.heading,
    tamilHeading: r.tamil_heading,
    description: r.description,
    tamilDescription: r.tamil_description,
    ctaText: r.cta_text,
    ctaHref: r.cta_href,
    targetPages: Array.isArray(r.target_pages) ? r.target_pages : ['/'],
    targetAudience: r.target_audience || 'ALL',
    deviceTarget: r.device_target || 'ALL',
    priority: r.priority ?? 10,
    startAt: r.start_at,
    endAt: r.end_at,
    displayDelayMs: r.display_delay_ms ?? 1500,
    frequency: r.frequency || 'ONCE_PER_SESSION',
    dismissHours: r.dismiss_hours ?? 24,
    showCloseButton: r.show_close_button !== false,
    isActive: r.is_active !== false,
    createdBy: r.created_by,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function mapAdminPermissionsRow(r: any): AdminPermissions {
  if (!r) return { ...DEFAULT_DISTRICT_ADMIN_PERMISSIONS };
  return {
    canCreateEvents: r.can_create_events !== false,
    canEditEvents: r.can_edit_events !== false,
    canPublishDirectly: Boolean(r.can_publish_directly),
    canModifyTicketPrices: Boolean(r.can_modify_ticket_prices),
    canApproveRegistrations: r.can_approve_registrations !== false,
    canCancelEvents: Boolean(r.can_cancel_events),
    canSendBulkNotifications: Boolean(r.can_send_bulk_notifications),
    canExportParticipants: r.can_export_participants !== false,
    canManageAds: r.can_manage_ads !== false,
    canManageMedia: r.can_manage_media !== false,
    canScanTickets: r.can_scan_tickets !== false,
    canSubmitRefunds: r.can_submit_refunds !== false,
    canViewReports: r.can_view_reports !== false,
  };
}

export async function loadUserAccountFromSupabase(profileRow: any): Promise<UserAccount> {
  const client = getSupabaseAdminClient();
  const role = (profileRow.role || 'PARTICIPANT') as UserAccount['role'];

  let districtIds: string[] = [];
  let eventIds: string[] = [];
  let permissions: AdminPermissions | undefined;

  if (role === 'SUPER_ADMIN') {
    permissions = { ...SUPER_ADMIN_PERMISSIONS };
  } else if (role === 'DISTRICT_ADMIN') {
    const [dRes, eRes, pRes] = await Promise.all([
      client.from('district_assignments').select('district_id').eq('user_id', profileRow.id),
      client.from('admin_event_assignments').select('event_id').eq('user_id', profileRow.id),
      client.from('admin_permissions').select('*').eq('user_id', profileRow.id).maybeSingle(),
    ]);
    districtIds = (dRes.data || []).map((x: any) => x.district_id);
    eventIds = (eRes.data || []).map((x: any) => x.event_id);
    permissions = mapAdminPermissionsRow(pRes.data);
  }

  return {
    id: profileRow.id,
    fullName: profileRow.full_name,
    phone: profileRow.phone || '',
    email: profileRow.email || '',
    role,
    phoneVerified: Boolean(profileRow.phone_verified),
    isActive: profileRow.is_active !== false,
    passwordHash: profileRow.password_hash,
    mfaEnabled: Boolean(profileRow.mfa_enabled),
    mfaSecret: profileRow.mfa_secret,
    tokenVersion: profileRow.token_version ?? 1,
    districtIds,
    eventIds,
    permissions,
    city: profileRow.city,
    districtId: profileRow.district_id,
    preferredLanguage: profileRow.preferred_language || 'en',
    lastLoginAt: profileRow.last_login_at,
    createdAt: profileRow.created_at,
    updatedAt: profileRow.updated_at,
  };
}
