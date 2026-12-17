export type AppRole = 'SUPER_ADMIN' | 'DISTRICT_ADMIN' | 'PARTICIPANT';

// Legacy compatibility alias
export type AdminRole = 'SUPER_ADMIN' | 'DISTRICT_ADMIN';

export type EventLifecycleStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'SCHEDULED'
  | 'PUBLISHED'
  | 'COMPLETED'
  | 'POSTPONED'
  | 'CANCELLED'
  | 'ARCHIVED';

export type RegistrationAvailability =
  | 'NOT_YET_OPEN'
  | 'OPEN'
  | 'CLOSED'
  | 'SOLD_OUT'
  | 'WAITLIST_OPEN';

// Legacy EventStatus kept for compatibility with Cake Thiruvila records
export type EventStatus =
  | 'UPCOMING'
  | 'REGISTRATION_OPEN'
  | 'REGISTRATION_CLOSED'
  | 'COMPLETED'
  | 'CANCELLED';

export type RegistrationStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'PENDING_PAYMENT'
  | 'CONFIRMED'
  | 'WAITLISTED'
  | 'CANCELLED'
  | 'REJECTED';

export type PaymentStatus =
  | 'UNPAID'
  | 'PENDING'
  | 'PAID'
  | 'FAILED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED';

export type EligibilityStatus = 'PENDING_REVIEW' | 'APPROVED' | 'FLAGGED';

export interface AdminPermissions {
  canCreateEvents: boolean;
  canEditEvents: boolean;
  canPublishDirectly: boolean;
  canModifyTicketPrices: boolean;
  canApproveRegistrations: boolean;
  canCancelEvents: boolean;
  canSendBulkNotifications: boolean;
  canExportParticipants: boolean;
  canManageAds: boolean;
  canManageMedia: boolean;
  canScanTickets: boolean;
  canSubmitRefunds: boolean;
  canViewReports: boolean;
}

export const DEFAULT_DISTRICT_ADMIN_PERMISSIONS: AdminPermissions = {
  canCreateEvents: true,
  canEditEvents: true,
  canPublishDirectly: false,
  canModifyTicketPrices: false,
  canApproveRegistrations: true,
  canCancelEvents: false,
  canSendBulkNotifications: false,
  canExportParticipants: true,
  canManageAds: true,
  canManageMedia: true,
  canScanTickets: true,
  canSubmitRefunds: true,
  canViewReports: true,
};

export const SUPER_ADMIN_PERMISSIONS: AdminPermissions = {
  canCreateEvents: true,
  canEditEvents: true,
  canPublishDirectly: true,
  canModifyTicketPrices: true,
  canApproveRegistrations: true,
  canCancelEvents: true,
  canSendBulkNotifications: true,
  canExportParticipants: true,
  canManageAds: true,
  canManageMedia: true,
  canScanTickets: true,
  canSubmitRefunds: true,
  canViewReports: true,
};

export interface UserAccount {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  role: AppRole;
  phoneVerified: boolean;
  isActive: boolean;
  passwordHash?: string | null;
  mfaEnabled?: boolean;
  mfaSecret?: string | null;
  tokenVersion: number;
  districtIds?: string[];
  eventIds?: string[];
  permissions?: AdminPermissions;
  city?: string | null;
  districtId?: string | null;
  preferredLanguage?: 'en' | 'ta';
  lastLoginAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface District {
  id: string;
  code: string;
  name: string;
  tamilName?: string | null;
  slug: string;
  zone: string;
  state: string;
  headquarters?: string | null;
  description?: string | null;
  tamilDescription?: string | null;
  bannerUrl?: string | null;
  contactName?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  isActive: boolean;
  isPublic: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt?: string;
}

export interface PlatformCategory {
  id: string;
  slug: string;
  name: string;
  tamilName?: string | null;
  description?: string | null;
  tamilDescription?: string | null;
  icon?: string | null;
  imageUrl?: string | null;
  isActive: boolean;
  displayOrder: number;
}

export interface ThezarEvent {
  id: string;
  slug: string;
  code: string;
  name: string;
  tamilName?: string | null;
  tagline?: string | null;
  shortDescription?: string | null;
  description: string;
  tamilDescription?: string | null;
  platformCategoryId?: string | null;
  eventType?: string | null;
  organizerName?: string | null;
  organizerContactName?: string | null;
  organizerPhone?: string | null;
  organizerEmail?: string | null;
  districtId?: string | null;
  districtIds?: string[];
  coverImageUrl?: string | null;
  desktopBannerUrl?: string | null;
  mobileBannerUrl?: string | null;
  thumbnailUrl?: string | null;
  promoVideoUrl?: string | null;
  ogImageUrl?: string | null;
  brochureUrl?: string | null;
  accentColor?: string | null;
  secondaryColor?: string | null;
  eventDate?: string | null;
  eventEndDate?: string | null;
  eventStartTime?: string | null;
  eventEndTime?: string | null;
  dateTba?: boolean;
  timezone: string;
  venueName?: string | null;
  venueAddress?: string | null;
  googleMapsUrl?: string | null;
  registrationFeePaise: number;
  currency: string;
  registrationOpenAt?: string | null;
  registrationCloseAt?: string | null;
  ticketSalesOpenAt?: string | null;
  ticketSalesCloseAt?: string | null;
  maxCapacity?: number | null;
  allowIndividual?: boolean;
  allowTeam?: boolean;
  minAge?: number | null;
  maxAge?: number | null;
  waitlistEnabled?: boolean;
  requiresApproval?: boolean;
  registrationEnabled?: boolean;
  registrationConfirmationPolicy?: string;
  isFree?: boolean;
  status: EventStatus;
  lifecycleStatus: EventLifecycleStatus;
  registrationAvailability: RegistrationAvailability;
  visibility: 'PUBLIC' | 'UNLISTED' | 'PRIVATE';
  scheduledPublishAt?: string | null;
  publishedAt?: string | null;
  approvedBy?: string | null;
  approvedAt?: string | null;
  rejectionReason?: string | null;
  createdBy?: string | null;
  isFeatured: boolean;
  announcementBarText?: string | null;
  eligibilitySummary?: string | null;
  rulesSummary?: string | null;
  highlights: Array<{ title: string; description: string }>;
  seoTitle?: string | null;
  seoDescription?: string | null;
  isArchived?: boolean;
  updatedAt: string;
  createdAt?: string;
}

export interface EventSectionConfig {
  id: string;
  eventId: string;
  sectionType: string;
  internalName: string;
  title?: string | null;
  tamilTitle?: string | null;
  subtitle?: string | null;
  tamilSubtitle?: string | null;
  content?: string | null;
  tamilContent?: string | null;
  configJson: Record<string, unknown>;
  isVisible: boolean;
  displayOrder: number;
}

export interface EventCategory {
  id: string;
  eventId: string;
  slug: string;
  name: string;
  tamilName?: string | null;
  description: string;
  tamilDescription?: string | null;
  imageUrl?: string | null;
  eligibility?: string | null;
  participationInstructions?: string | null;
  preparationRequirements?: string | null;
  judgingCriteria: string[];
  rules?: string | null;
  additionalFeePaise?: number;
  maxCapacity?: number | null;
  isPublished: boolean;
  isDraft: boolean;
  registrationOpen: boolean;
  displayOrder: number;
}

export interface ScheduleItem {
  id: string;
  eventId: string;
  activityName: string;
  activityDate?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  location?: string | null;
  description?: string | null;
  status: 'PROPOSED' | 'CONFIRMED' | 'LIVE' | 'COMPLETED' | 'DELAYED';
  displayOrder: number;
}

export interface EventRule {
  id: string;
  eventId: string;
  title: string;
  tamilTitle?: string | null;
  content: string;
  tamilContent?: string | null;
  category: string;
  displayOrder: number;
  isPublished: boolean;
}

export interface EventFaq {
  id: string;
  eventId?: string | null;
  question: string;
  tamilQuestion?: string | null;
  answer: string;
  tamilAnswer?: string | null;
  category: string;
  displayOrder: number;
  isPublished: boolean;
}

export interface EventSpeaker {
  id: string;
  eventId: string;
  name: string;
  roleType: 'SPEAKER' | 'JUDGE' | 'GUEST' | 'ORGANIZER';
  designation?: string | null;
  bio?: string | null;
  photoUrl?: string | null;
  displayOrder: number;
}

export interface EventPrize {
  id: string;
  eventId: string;
  title: string;
  tamilTitle?: string | null;
  description?: string | null;
  rewardValue?: string | null;
  rankLabel?: string | null;
  displayOrder: number;
}

export interface EventSponsor {
  id: string;
  eventId?: string | null;
  name: string;
  tier: string;
  logoUrl?: string | null;
  websiteUrl?: string | null;
  description?: string | null;
  displayOrder: number;
  isActive: boolean;
}

export type FormFieldType =
  | 'SHORT_TEXT'
  | 'PARAGRAPH'
  | 'FULL_NAME'
  | 'EMAIL'
  | 'MOBILE'
  | 'NUMBER'
  | 'DATE'
  | 'DROPDOWN'
  | 'RADIO'
  | 'MULTI_CHOICE'
  | 'CHECKBOXES'
  | 'ADDRESS'
  | 'STATE'
  | 'DISTRICT'
  | 'FILE_UPLOAD'
  | 'TEAM_MEMBERS'
  | 'CONSENT'
  | 'INFO_HEADING'
  | 'SECTION_DIVIDER';

export interface FormFieldDefinition {
  id: string;
  fieldKey: string;
  fieldType: FormFieldType;
  label: string;
  tamilLabel?: string | null;
  placeholder?: string | null;
  helpText?: string | null;
  isRequired: boolean;
  defaultValue?: string | null;
  options?: string[];
  validationRules?: {
    minLength?: number;
    maxLength?: number;
    minValue?: number;
    maxValue?: number;
    pattern?: string;
    acceptedFileTypes?: string[];
    maxFileSizeMb?: number;
  };
  conditionalLogic?: {
    dependsOnKey: string;
    operator: 'EQUALS' | 'NOT_EQUALS' | 'CONTAINS';
    value: string;
  } | null;
  stepNumber: number;
  displayOrder: number;
}

export interface RegistrationFormConfig {
  id: string;
  eventId: string;
  name: string;
  description?: string | null;
  isMultiStep: boolean;
  allowSaveResume: boolean;
  allowTeam: boolean;
  maxTeamSize: number;
  activeVersionId?: string | null;
  activeVersionNumber: number;
  fields: FormFieldDefinition[];
  updatedAt: string;
}

export interface TicketType {
  id: string;
  eventId: string;
  name: string;
  tamilName?: string | null;
  description?: string | null;
  pricePaise: number;
  currency: string;
  totalQuantity: number;
  reservedQuantity: number;
  soldQuantity: number;
  salesOpenAt?: string | null;
  salesCloseAt?: string | null;
  minPerOrder: number;
  maxPerOrder: number;
  eligibility?: string | null;
  isRefundable: boolean;
  cancellationPolicy?: string | null;
  isActive: boolean;
  displayOrder: number;
}

export interface TicketOrder {
  id: string;
  orderNumber: string;
  eventId: string;
  registrationId?: string | null;
  userId: string;
  subtotalPaise: number;
  discountPaise: number;
  taxPaise: number;
  totalPaise: number;
  currency: string;
  discountCode?: string | null;
  status: 'RESERVED' | 'PAYMENT_PENDING' | 'PAID' | 'EXPIRED' | 'CANCELLED' | 'FAILED' | 'REFUND_REQUIRED';
  items: Array<{
    ticketTypeId: string;
    ticketName: string;
    unitPricePaise: number;
    quantity: number;
    lineTotalPaise: number;
  }>;
  expiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TicketRecord {
  id: string;
  ticketCode: string;
  ticketOrderId?: string | null;
  ticketTypeId?: string | null;
  ticketTypeName?: string | null;
  eventId: string;
  registrationId?: string | null;
  registrationCode?: string | null;
  userId: string;
  attendeeName: string;
  attendeePhone?: string | null;
  attendeeEmail?: string | null;
  passToken: string;
  status: 'ACTIVE' | 'USED' | 'CANCELLED' | 'REVOKED';
  unitPricePaise: number;
  issuedAt: string;
  revokedAt?: string | null;
  revokedReason?: string | null;
  checkedInAt?: string | null;
  checkedInBy?: string | null;
}

export interface DiscountCode {
  id: string;
  eventId?: string | null;
  code: string;
  description?: string | null;
  discountType: 'PERCENTAGE' | 'FIXED_PAISE';
  discountValue: number;
  maxDiscountPaise?: number | null;
  minOrderPaise: number;
  maxUses?: number | null;
  usedCount: number;
  validFrom?: string | null;
  validUntil?: string | null;
  isActive: boolean;
}

export interface EventRegistration {
  id: string;
  registrationCode: string;
  eventId: string;
  userId: string;
  districtId?: string | null;
  categoryId?: string | null;
  categoryName?: string | null;
  formVersionId?: string | null;
  ticketTypeId?: string | null;
  ticketQuantity?: number;
  fullName: string;
  phone: string;
  email: string;
  district: string;
  city: string;
  dateOfBirth?: string | null;
  guardianName?: string | null;
  guardianPhone?: string | null;
  cakeName?: string | null;
  experienceLevel?: string | null;
  participantDescription?: string | null;
  specialRequirements?: string | null;
  registrationType?: 'INDIVIDUAL' | 'TEAM';
  teamName?: string | null;
  teamMembers?: Array<{ fullName: string; phone?: string; email?: string; roleInTeam?: string; age?: number }>;
  answersJson?: Record<string, unknown>;
  feePaise: number;
  discountCode?: string | null;
  discountPaise?: number;
  taxPaise?: number;
  totalPaise?: number;
  currency: string;
  status: RegistrationStatus;
  paymentStatus: PaymentStatus;
  eligibilityStatus: EligibilityStatus;
  policyVersionAccepted?: string | null;
  consentAcceptedAt?: string | null;
  approvedBy?: string | null;
  approvedAt?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentOrder {
  id: string;
  registrationId?: string | null;
  ticketOrderId?: string | null;
  eventId?: string | null;
  districtId?: string | null;
  userId: string;
  gateway: 'RAZORPAY';
  gatewayOrderId: string;
  amountPaise: number;
  currency: string;
  receiptNumber: string;
  status: 'CREATED' | 'ATTEMPTED' | 'PAID' | 'FAILED' | 'CANCELLED';
  isTestMode: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentTransaction {
  id: string;
  paymentOrderId: string;
  registrationId?: string | null;
  ticketOrderId?: string | null;
  eventId?: string | null;
  districtId?: string | null;
  registrationCode: string;
  userId: string;
  participantName: string;
  gateway: 'RAZORPAY';
  gatewayOrderId: string;
  gatewayPaymentId?: string | null;
  amountPaise: number;
  currency: string;
  method?: string | null;
  status: 'PENDING' | 'CAPTURED' | 'FAILED' | 'CANCELLED' | 'REFUNDED';
  verifiedVia?: 'SIGNATURE' | 'WEBHOOK' | 'RECONCILE' | null;
  failureReason?: string | null;
  paidAt?: string | null;
  createdAt: string;
}

export interface RefundRecord {
  id: string;
  paymentId: string;
  registrationId?: string | null;
  ticketOrderId?: string | null;
  eventId?: string | null;
  districtId?: string | null;
  gatewayRefundId?: string | null;
  amountPaise: number;
  refundType: 'FULL' | 'PARTIAL';
  reason: string;
  status: 'REQUESTED' | 'INITIATED' | 'PROCESSED' | 'REJECTED' | 'FAILED';
  requestedBy?: string | null;
  approvedBy?: string | null;
  notes?: string | null;
  processedAt?: string | null;
  createdAt: string;
}

export interface EventPass {
  id: string;
  registrationId: string;
  registrationCode: string;
  eventId: string;
  userId: string;
  passToken: string;
  status: 'ACTIVE' | 'REVOKED' | 'USED';
  issuedAt: string;
}

export interface AttendanceRecord {
  id: string;
  eventId: string;
  districtId?: string | null;
  registrationId?: string | null;
  ticketId?: string | null;
  registrationCode: string;
  participantName: string;
  categoryName?: string | null;
  passId: string;
  checkedInBy?: string | null;
  checkInMethod: 'QR_SCAN' | 'MANUAL_ID';
  entryLocation?: string | null;
  isManualOverride?: boolean;
  overrideReason?: string | null;
  checkedInAt: string;
}

export interface CmsSection {
  id: string;
  pageId: string;
  internalName: string;
  blockType:
    | 'HERO'
    | 'RICH_TEXT'
    | 'IMAGE'
    | 'GALLERY'
    | 'CAROUSEL'
    | 'VIDEO'
    | 'FEATURED_EVENTS'
    | 'DISTRICT_EXPLORER'
    | 'CATEGORY_EXPLORER'
    | 'INFO_CARDS'
    | 'ICON_CARDS'
    | 'STATISTICS'
    | 'TESTIMONIALS'
    | 'FAQ'
    | 'SPONSORS'
    | 'TIMELINE'
    | 'COUNTDOWN'
    | 'CTA_BANNER'
    | 'CONTACT_INFO'
    | 'DIVIDER'
    | 'SPACER';
  heading?: string | null;
  tamilHeading?: string | null;
  subheading?: string | null;
  tamilSubheading?: string | null;
  description?: string | null;
  tamilDescription?: string | null;
  desktopImageUrl?: string | null;
  mobileImageUrl?: string | null;
  videoUrl?: string | null;
  imageAlt?: string | null;
  buttonText?: string | null;
  tamilButtonText?: string | null;
  buttonHref?: string | null;
  secondaryButtonText?: string | null;
  secondaryButtonHref?: string | null;
  layoutConfig?: Record<string, unknown>;
  backgroundTheme: 'burgundy' | 'ivory' | 'white' | 'royal' | 'gold-tint';
  alignment: 'left' | 'center' | 'right';
  displayOrder: number;
  isVisible: boolean;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED';
  scheduledPublishAt?: string | null;
  scheduledExpireAt?: string | null;
  contentJson?: Record<string, unknown>;
  modifiedBy?: string | null;
  updatedAt: string;
}

export interface CmsPage {
  id: string;
  slug: string;
  title: string;
  tamilTitle?: string | null;
  pageType: 'SYSTEM' | 'CUSTOM';
  seoTitle?: string | null;
  seoDescription?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImageUrl?: string | null;
  canonicalUrl?: string | null;
  isNoindex?: boolean;
  archivedAt?: string | null;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
  scheduledPublishAt?: string | null;
  publishedAt?: string | null;
  updatedBy?: string | null;
  updatedAt: string;
}

export interface CmsVersion {
  id: string;
  pageId: string;
  versionNumber: number;
  snapshot: CmsSection[];
  changeSummary?: string | null;
  createdBy?: string | null;
  createdAt: string;
}

export interface NavigationItem {
  id: string;
  location: 'HEADER' | 'FOOTER_QUICK' | 'FOOTER_SUPPORT';
  label: string;
  tamilLabel?: string | null;
  href: string;
  displayOrder: number;
  isVisible: boolean;
  openInNewTab?: boolean;
}

export interface MediaAsset {
  id: string;
  fileName: string;
  title?: string | null;
  caption?: string | null;
  focalPoint?: string | null;
  storageBucket: string;
  storagePath: string;
  publicUrl: string;
  mimeType: string;
  fileSizeBytes: number;
  category: string;
  folder: string;
  altText?: string | null;
  isPrivate: boolean;
  isArchived?: boolean;
  districtId?: string | null;
  eventId?: string | null;
  uploadedBy?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export type AdCampaignType =
  | 'HOMEPAGE_BANNER'
  | 'HERO_CAROUSEL'
  | 'FULLSCREEN_POPUP'
  | 'CENTERED_POPUP'
  | 'ANNOUNCEMENT_BAR'
  | 'FLOATING_CARD'
  | 'INLINE_BANNER'
  | 'SIDEBAR_AD'
  | 'EVENT_CARD_PROMO'
  | 'MOBILE_BOTTOM_SHEET'
  | 'EXIT_INTENT_POPUP';

export interface AdvertisementCampaign {
  id: string;
  name: string;
  eventId?: string | null;
  districtId?: string | null;
  adType: AdCampaignType;
  desktopPosterUrl?: string | null;
  mobilePosterUrl?: string | null;
  heading?: string | null;
  tamilHeading?: string | null;
  description?: string | null;
  tamilDescription?: string | null;
  ctaText?: string | null;
  ctaHref?: string | null;
  targetPages: string[];
  targetAudience: string;
  deviceTarget: 'ALL' | 'DESKTOP' | 'MOBILE' | 'TABLET';
  priority: number;
  startAt?: string | null;
  endAt?: string | null;
  displayDelayMs: number;
  frequency: 'ONCE_PER_SESSION' | 'ONCE_PER_DAY' | 'ONCE_PER_CAMPAIGN' | 'EVERY_VISIT';
  dismissHours: number;
  showCloseButton: boolean;
  isActive: boolean;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignAnalyticsEvent {
  id: string;
  campaignId: string;
  eventType: 'IMPRESSION' | 'CLICK' | 'DISMISS' | 'CONVERSION';
  sessionId?: string | null;
  userId?: string | null;
  pagePath?: string | null;
  deviceType?: string | null;
  createdAt: string;
}

export interface Announcement {
  id: string;
  eventId?: string | null;
  districtId?: string | null;
  title: string;
  message: string;
  ctaLabel?: string | null;
  ctaHref?: string | null;
  startAt?: string | null;
  endAt?: string | null;
  displayOrder?: number;
  backgroundVariant?: string;
  status: 'DRAFT' | 'PUBLISHED';
  isPinned: boolean;
  publishedAt?: string | null;
  createdAt: string;
}

export interface GalleryAlbum {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  coverImageUrl?: string | null;
  eventId?: string | null;
  districtId?: string | null;
  albumDate?: string | null;
  displayOrder: number;
  isFeatured: boolean;
  isPublished: boolean;
  isArchived?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface GalleryImage {
  id: string;
  eventId?: string | null;
  districtId?: string | null;
  albumId?: string | null;
  mediaAssetId?: string | null;
  title: string;
  caption?: string | null;
  altText?: string | null;
  focalPoint?: string | null;
  category: string;
  imageUrl: string;
  isPromotional: boolean;
  isFeatured?: boolean;
  isPublished: boolean;
  isArchived?: boolean;
  displayOrder: number;
}

export interface HeroBanner {
  id: string;
  title: string;
  subtitle?: string | null;
  tamilSubtitle?: string | null;
  description?: string | null;
  bannerType: 'FEATURED_EVENT' | 'PROMOTIONAL' | 'BRAND' | 'ANNOUNCEMENT' | 'UPCOMING_EVENT' | 'SPONSORED';
  desktopImageUrl: string;
  mobileImageUrl?: string | null;
  focalPoint?: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryCtaLabel?: string | null;
  secondaryCtaHref?: string | null;
  eventId?: string | null;
  displayOrder: number;
  isFeatured: boolean;
  isVisible: boolean;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
  startAt?: string | null;
  endAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface HeroSettings {
  id: string;
  autoplayEnabled: boolean;
  autoplayIntervalMs: number;
  transitionDurationMs: number;
  infiniteLoop: boolean;
  showArrows: boolean;
  showPagination: boolean;
  pauseOnHover: boolean;
  coverflowIntensity: number;
}

export interface Testimonial {
  id: string;
  eventId?: string | null;
  authorName: string;
  authorRole?: string | null;
  districtName?: string | null;
  quote: string;
  tamilQuote?: string | null;
  avatarUrl?: string | null;
  rating?: number;
  isPublished: boolean;
  displayOrder: number;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  eventId?: string | null;
  districtId?: string | null;
  title: string;
  message: string;
  channel: 'IN_APP' | 'EMAIL' | 'SMS' | 'WHATSAPP';
  category: string;
  status: string;
  isRead: boolean;
  sentAt?: string | null;
  createdAt: string;
}

export interface NotificationTemplate {
  id: string;
  code: string;
  name: string;
  channel: 'IN_APP' | 'EMAIL' | 'SMS' | 'WHATSAPP';
  subject?: string | null;
  bodyTemplate: string;
  tamilBodyTemplate?: string | null;
  isTransactional: boolean;
  isActive: boolean;
}

export interface EventCertificate {
  id: string;
  eventId: string;
  registrationId?: string | null;
  ticketId?: string | null;
  userId: string;
  certificateCode: string;
  certificateType: string;
  participantName: string;
  issuedAt: string;
  revokedAt?: string | null;
}

export interface ContactEnquiry {
  id: string;
  eventId?: string | null;
  districtId?: string | null;
  fullName: string;
  phone: string;
  email: string;
  registrationCode?: string | null;
  category: string;
  subject: string;
  message: string;
  consentAccepted: boolean;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  adminNotes?: string | null;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorId?: string | null;
  actorRole?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  eventId?: string | null;
  districtId?: string | null;
  details: Record<string, unknown>;
  previousValues?: Record<string, unknown> | null;
  updatedValues?: Record<string, unknown> | null;
  createdAt: string;
}

export interface SiteSettings {
  organizationName: string;
  platformName: string;
  tagline: string;
  logo: string;
  logoAlt?: string;
  favicon?: string;
  phone: string;
  email: string;
  address: string;
  officeLabel: string;
  techPartner: string;
  footerDescription?: string;
  copyrightText?: string;
  whatsappNumber?: string;
  whatsappMessage?: string;
  showWhatsappButton?: boolean;
  showBackToTop?: boolean;
  enableAnimations?: boolean;
  primaryAccentColor?: string;
  primaryNavCtaLabel?: string;
  primaryNavCtaHref?: string;
  contactHours?: string;
  contactMapUrl?: string;
  socialInstagram?: string;
  socialFacebook?: string;
  socialYoutube?: string;
  socialLinkedin?: string;
  canonicalBaseUrl?: string;
  maintenanceMode: boolean;
  publicRegistrationOpen?: boolean;
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
}
