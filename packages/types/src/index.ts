// ==============================================================================
// THEZAR COMMON TYPES & ENTITY DEFINITIONS
// ==============================================================================

export type RoleCode =
  | 'SUPER_ADMIN'
  | 'CENTRAL_ADMIN'
  | 'COMPETITION_MGR'
  | 'RESULT_APPROVER'
  | 'DISTRICT_COORD'
  | 'ASST_COORD'
  | 'EVENT_MGR'
  | 'CHECKIN_STAFF'
  | 'JUDGE'
  | 'CONTENT_MGR'
  | 'SUPPORT_STAFF'
  | 'CONTESTANT';

export type CategoryCode = 'COOKING' | 'DANCING' | 'SINGING' | 'SPECIAL';

export type RegistrationStatus =
  | 'PENDING_VERIFICATION'
  | 'APPROVED'
  | 'REJECTED'
  | 'NEEDS_CORRECTION';

export type EventStatus =
  | 'DRAFT'
  | 'SCHEDULED'
  | 'READY'
  | 'IN_PROGRESS'
  | 'PAUSED'
  | 'COMPLETED'
  | 'CANCELLED';

export type AttendanceStatus =
  | 'NOT_CHECKED_IN'
  | 'CHECKED_IN'
  | 'LATE'
  | 'ABSENT'
  | 'WITHDRAWN';

export type EvaluationStatus = 'DRAFT' | 'SUBMITTED' | 'CORRECTED';

export type QualificationStatus =
  | 'QUALIFIED'
  | 'PROVISIONAL'
  | 'WITHDRAWN'
  | 'DISQUALIFIED';

export type NotificationChannel = 'SMS' | 'WHATSAPP' | 'EMAIL' | 'IN_APP';

export type NotificationStatus = 'PENDING' | 'PROCESSING' | 'SENT' | 'FAILED';

// ------------------------------------------------------------------------------
// DATABASE ENTITIES
// ------------------------------------------------------------------------------

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  email?: string | null;
  avatar_url?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface District {
  id: string;
  code: string;
  name: string;
  slug: string;
  zone: 'North' | 'South' | 'West' | 'Central';
  headquarters?: string;
  is_active: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  code: CategoryCode;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  banner_url?: string;
  min_age: number;
  max_age: number;
  allow_teams: boolean;
  is_active: boolean;
  created_at: string;
}

export interface Season {
  id: string;
  slug: string;
  name: string;
  year: number;
  status: 'UPCOMING' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
  start_date?: string;
  end_date?: string;
}

export interface Competition {
  id: string;
  season_id: string;
  category_id: string;
  title: string;
  description?: string;
  registration_start: string;
  registration_end: string;
  fee_amount: number;
  requires_guardian_consent: boolean;
  residency_proof_required: boolean;
  public_scores_enabled: boolean;
  status: 'DRAFT' | 'OPEN' | 'PAUSED' | 'CLOSED' | 'COMPLETED';
}

export interface Round {
  id: string;
  competition_id: string;
  round_number: number;
  name: string;
  slug: string;
  description?: string;
  advancement_rule: 'TOP_N' | 'MIN_SCORE' | 'MANUAL_APPROVAL';
  qualifiers_count?: number;
  min_qualifying_score?: number;
  tie_breaker_rule?: string;
  status: 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'LOCKED';
}

export interface EvaluationCriteria {
  id: string;
  round_id: string;
  name: string;
  description?: string;
  max_score: number;
  display_order: number;
  weight_percentage: number;
}

export interface Contestant {
  id: string;
  user_id: string;
  date_of_birth: string;
  gender?: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  district_id: string;
  pincode: string;
  guardian_name?: string;
  guardian_phone?: string;
  guardian_relation?: string;
}

export interface Registration {
  id: string;
  contestant_id: string;
  competition_id: string;
  district_id: string;
  contestant_code: string;
  status: RegistrationStatus;
  category_data: Record<string, any>;
  rejection_reason?: string;
  verified_by?: string;
  verified_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Venue {
  id: string;
  district_id: string;
  name: string;
  address: string;
  landmark?: string;
  capacity?: number;
  facilities?: string[];
  contact_person?: string;
  contact_phone?: string;
  latitude?: number;
  longitude?: number;
  is_active: boolean;
}

export interface CompetitionEvent {
  id: string;
  round_id: string;
  district_id: string;
  venue_id?: string;
  title: string;
  description?: string;
  start_time: string;
  end_time?: string;
  status: EventStatus;
}

export interface AttendanceRecord {
  id: string;
  event_id: string;
  registration_id: string;
  status: AttendanceStatus;
  checked_in_at?: string;
  checked_in_by?: string;
  qr_token_used?: string;
  notes?: string;
}

export interface Evaluation {
  id: string;
  event_id: string;
  registration_id: string;
  judge_id: string;
  total_score: number;
  judge_comments?: string;
  status: EvaluationStatus;
  submitted_at: string;
}

export interface ScoreItem {
  id: string;
  evaluation_id: string;
  criteria_id: string;
  score: number;
}

export interface CompetitionResult {
  id: string;
  round_id: string;
  registration_id: string;
  rank?: number;
  aggregate_score: number;
  is_provisional: boolean;
  is_published: boolean;
  published_at?: string;
  approved_by?: string;
  award_title?: string;
}

export interface PublicLeaderboardItem {
  rank: number;
  contestant_code: string;
  full_name: string;
  district_name: string;
  category_name: string;
  aggregate_score?: number;
  award_title?: string;
  is_qualified: boolean;
}

