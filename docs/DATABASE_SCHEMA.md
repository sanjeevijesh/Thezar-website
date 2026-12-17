# THEZAR - Database Architecture & Entity Specifications

**Target Database:** PostgreSQL 16 (Managed on Supabase)  
**Schema Definition:** Managed via Supabase SQL Migrations (`supabase/migrations/`)  
**Security Model:** Supabase Row Level Security (RLS) on all exposed tables  

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    users ||--o{ user_roles : "has roles"
    roles ||--o{ user_roles : "assigned to"
    users ||--o{ district_assignments : "assigned to districts"
    districts ||--o{ district_assignments : "has coordinators"

    seasons ||--o{ competitions : "contains"
    categories ||--o{ competitions : "defined in"
    districts ||--o{ competition_districts : "participates in"
    competitions ||--o{ competition_districts : "spans"
    competitions ||--o{ rounds : "progresses through"
    rounds ||--o{ evaluation_criteria : "judged by"

    users ||--o{ contestants : "registered as"
    contestants ||--o{ registrations : "submits"
    competitions ||--o{ registrations : "receives"
    districts ||--o{ registrations : "registered in"
    registrations ||--o{ registration_documents : "attaches"
    registrations ||--o{ attendance : "attends"

    venues ||--o{ events : "hosts"
    rounds ||--o{ events : "scheduled in"
    events ||--o{ attendance : "records"
    events ||--o{ judge_assignments : "assigns"
    users ||--o{ judge_assignments : "acts as judge"

    events ||--o{ evaluations : "evaluated at"
    registrations ||--o{ evaluations : "scored in"
    users ||--o{ evaluations : "judged by"
    evaluations ||--o{ score_items : "contains"
    evaluation_criteria ||--o{ score_items : "rates"

    registrations ||--o{ qualifications : "advances via"
    rounds ||--o{ qualifications : "advances to"
    competitions ||--o{ results : "yields"
    registrations ||--o{ results : "awarded to"
    results ||--o{ certificates : "issues"
```

---

## 2. Comprehensive Entity Dictionary

### 2.1 Identity & Access Control
- `profiles` (extends `auth.users`):
  - `id` (UUID, PK, FK -> `auth.users.id`)
  - `full_name` (VARCHAR(150), NOT NULL)
  - `phone` (VARCHAR(20), UNIQUE, NOT NULL)
  - `email` (VARCHAR(255))
  - `avatar_url` (TEXT)
  - `is_active` (BOOLEAN, DEFAULT true)
  - `created_at`, `updated_at` (TIMESTAMPTZ)
- `roles`:
  - `id` (UUID, PK)
  - `code` (VARCHAR(50), UNIQUE, NOT NULL) - e.g. `SUPER_ADMIN`, `DISTRICT_COORD`, `JUDGE`, `CONTESTANT`
  - `name` (VARCHAR(100), NOT NULL)
  - `description` (TEXT)
- `user_roles`:
  - `id` (UUID, PK)
  - `user_id` (UUID, FK -> `profiles.id`, NOT NULL)
  - `role_id` (UUID, FK -> `roles.id`, NOT NULL)
  - Unique constraint on `(user_id, role_id)`
- `district_assignments`:
  - `id` (UUID, PK)
  - `user_id` (UUID, FK -> `profiles.id`, NOT NULL)
  - `district_id` (UUID, FK -> `districts.id`, NOT NULL)
  - `assigned_by` (UUID, FK -> `profiles.id`)
  - Unique constraint on `(user_id, district_id)`

### 2.2 Competition Configuration & Districts
- `seasons`:
  - `id` (UUID, PK)
  - `slug` (VARCHAR(50), UNIQUE, NOT NULL) - e.g. `thezar-2026`
  - `name` (VARCHAR(100), NOT NULL) - e.g. `Thezar Season 2026`
  - `year` (INT, NOT NULL)
  - `status` (VARCHAR(30), DEFAULT 'UPCOMING') - `UPCOMING`, `ACTIVE`, `COMPLETED`, `ARCHIVED`
  - `start_date`, `end_date` (DATE)
- `districts`:
  - `id` (UUID, PK)
  - `code` (VARCHAR(10), UNIQUE, NOT NULL) - e.g. `TVL` for Tirunelveli, `CHE` for Chennai
  - `name` (VARCHAR(100), NOT NULL) - e.g. `Tirunelveli`
  - `slug` (VARCHAR(100), UNIQUE, NOT NULL) - e.g. `tirunelveli`
  - `zone` (VARCHAR(50)) - `South`, `North`, `West`, `Central`
  - `is_active` (BOOLEAN, DEFAULT true)
- `categories`:
  - `id` (UUID, PK)
  - `code` (VARCHAR(50), UNIQUE, NOT NULL) - `COOKING`, `DANCING`, `SINGING`, `SPECIAL`
  - `name` (VARCHAR(100), NOT NULL)
  - `slug` (VARCHAR(100), UNIQUE, NOT NULL)
  - `description` (TEXT)
  - `icon` (VARCHAR(50))
  - `banner_url` (TEXT)
  - `min_age` (INT, DEFAULT 10)
  - `max_age` (INT, DEFAULT 80)
  - `is_active` (BOOLEAN, DEFAULT true)
- `competitions`:
  - `id` (UUID, PK)
  - `season_id` (UUID, FK -> `seasons.id`, NOT NULL)
  - `category_id` (UUID, FK -> `categories.id`, NOT NULL)
  - `title` (VARCHAR(200), NOT NULL)
  - `registration_start` (TIMESTAMPTZ)
  - `registration_end` (TIMESTAMPTZ)
  - `status` (VARCHAR(30), DEFAULT 'UPCOMING')
- `rounds`:
  - `id` (UUID, PK)
  - `competition_id` (UUID, FK -> `competitions.id`, NOT NULL)
  - `round_number` (INT, NOT NULL)
  - `name` (VARCHAR(100), NOT NULL) - e.g. `Audition`, `District Preliminary`, `District Final`, `Grand Finale`
  - `advancement_rule` (VARCHAR(50), DEFAULT 'TOP_N') - `TOP_N`, `MIN_SCORE`, `MANUAL_APPROVAL`
  - `qualifiers_count` (INT)
  - `status` (VARCHAR(30), DEFAULT 'SCHEDULED')
- `evaluation_criteria`:
  - `id` (UUID, PK)
  - `round_id` (UUID, FK -> `rounds.id`, NOT NULL)
  - `name` (VARCHAR(100), NOT NULL) - e.g. `Taste`, `Presentation`, `Hygiene`
  - `max_score` (NUMERIC(5,2), NOT NULL) - e.g. 30.00
  - `weight_percentage` (NUMERIC(5,2), DEFAULT 100.00)

### 2.3 Contestants & Registration
- `contestants`:
  - `id` (UUID, PK)
  - `user_id` (UUID, FK -> `profiles.id`, NOT NULL)
  - `date_of_birth` (DATE, NOT NULL)
  - `gender` (VARCHAR(20))
  - `address_line1` (TEXT, NOT NULL)
  - `city` (VARCHAR(100), NOT NULL)
  - `district_id` (UUID, FK -> `districts.id`, NOT NULL)
  - `pincode` (VARCHAR(10), NOT NULL)
  - `guardian_name` (VARCHAR(150))
  - `guardian_phone` (VARCHAR(20))
- `registrations`:
  - `id` (UUID, PK)
  - `contestant_id` (UUID, FK -> `contestants.id`, NOT NULL)
  - `competition_id` (UUID, FK -> `competitions.id`, NOT NULL)
  - `district_id` (UUID, FK -> `districts.id`, NOT NULL)
  - `contestant_code` (VARCHAR(30), UNIQUE, NOT NULL) - e.g. `THZ-2026-TVL-00001`
  - `status` (VARCHAR(30), DEFAULT 'PENDING_VERIFICATION') - `PENDING_VERIFICATION`, `APPROVED`, `REJECTED`, `NEEDS_CORRECTION`
  - `category_data` (JSONB, NOT NULL) - Holds specific details (e.g. signature dish, dance style)
  - `verified_by` (UUID, FK -> `profiles.id`)
  - `verified_at` (TIMESTAMPTZ)
  - `rejection_reason` (TEXT)
- `registration_documents`:
  - `id` (UUID, PK)
  - `registration_id` (UUID, FK -> `registrations.id`, NOT NULL)
  - `document_type` (VARCHAR(50), NOT NULL) - `PHOTO`, `ID_PROOF`, `AUDITION_MEDIA`, `GUARDIAN_CONSENT`
  - `file_path` (TEXT, NOT NULL)
  - `file_name` (VARCHAR(255))
  - `mime_type` (VARCHAR(100))
  - `is_verified` (BOOLEAN, DEFAULT false)

### 2.4 Venues, Events & Attendance
- `venues`:
  - `id` (UUID, PK)
  - `district_id` (UUID, FK -> `districts.id`, NOT NULL)
  - `name` (VARCHAR(200), NOT NULL)
  - `address` (TEXT, NOT NULL)
  - `capacity` (INT)
  - `contact_person` (VARCHAR(150))
  - `contact_phone` (VARCHAR(20))
- `events`:
  - `id` (UUID, PK)
  - `round_id` (UUID, FK -> `rounds.id`, NOT NULL)
  - `district_id` (UUID, FK -> `districts.id`, NOT NULL)
  - `venue_id` (UUID, FK -> `venues.id`)
  - `title` (VARCHAR(200), NOT NULL)
  - `start_time` (TIMESTAMPTZ, NOT NULL)
  - `end_time` (TIMESTAMPTZ)
  - `status` (VARCHAR(30), DEFAULT 'SCHEDULED') - `DRAFT`, `SCHEDULED`, `READY`, `IN_PROGRESS`, `PAUSED`, `COMPLETED`, `CANCELLED`
- `attendance`:
  - `id` (UUID, PK)
  - `event_id` (UUID, FK -> `events.id`, NOT NULL)
  - `registration_id` (UUID, FK -> `registrations.id`, NOT NULL)
  - `status` (VARCHAR(30), DEFAULT 'NOT_CHECKED_IN') - `NOT_CHECKED_IN`, `CHECKED_IN`, `LATE`, `ABSENT`, `WITHDRAWN`
  - `checked_in_at` (TIMESTAMPTZ)
  - `checked_in_by` (UUID, FK -> `profiles.id`)
  - `qr_token_used` (VARCHAR(255))
  - Unique constraint on `(event_id, registration_id)`

### 2.5 Judging & Digital Scorecards
- `judge_assignments`:
  - `id` (UUID, PK)
  - `event_id` (UUID, FK -> `events.id`, NOT NULL)
  - `judge_id` (UUID, FK -> `profiles.id`, NOT NULL)
  - Unique constraint on `(event_id, judge_id)`
- `evaluations`:
  - `id` (UUID, PK)
  - `event_id` (UUID, FK -> `events.id`, NOT NULL)
  - `registration_id` (UUID, FK -> `registrations.id`, NOT NULL)
  - `judge_id` (UUID, FK -> `profiles.id`, NOT NULL)
  - `total_score` (NUMERIC(5,2), NOT NULL)
  - `judge_comments` (TEXT)
  - `status` (VARCHAR(30), DEFAULT 'SUBMITTED') - `DRAFT`, `SUBMITTED`, `CORRECTED`
  - `submitted_at` (TIMESTAMPTZ, DEFAULT NOW())
  - Unique constraint on `(event_id, registration_id, judge_id)`
- `score_items`:
  - `id` (UUID, PK)
  - `evaluation_id` (UUID, FK -> `evaluations.id`, NOT NULL)
  - `criteria_id` (UUID, FK -> `evaluation_criteria.id`, NOT NULL)
  - `score` (NUMERIC(5,2), NOT NULL)
  - Unique constraint on `(evaluation_id, criteria_id)`

### 2.6 Results, Leaderboards & Governance
- `results`:
  - `id` (UUID, PK)
  - `round_id` (UUID, FK -> `rounds.id`, NOT NULL)
  - `registration_id` (UUID, FK -> `registrations.id`, NOT NULL)
  - `rank` (INT)
  - `aggregate_score` (NUMERIC(6,2), NOT NULL)
  - `is_provisional` (BOOLEAN, DEFAULT true)
  - `is_published` (BOOLEAN, DEFAULT false)
  - `published_at` (TIMESTAMPTZ)
  - `approved_by` (UUID, FK -> `profiles.id`)
- `certificates`:
  - `id` (UUID, PK)
  - `registration_id` (UUID, FK -> `registrations.id`, NOT NULL)
  - `type` (VARCHAR(50), NOT NULL) - `PARTICIPATION`, `DISTRICT_WINNER`, `STATE_FINALIST`, `GRAND_CHAMPION`
  - `certificate_code` (VARCHAR(50), UNIQUE, NOT NULL)
  - `pdf_url` (TEXT)
  - `issued_at` (TIMESTAMPTZ, DEFAULT NOW())
- `audit_logs`:
  - `id` (UUID, PK)
  - `actor_id` (UUID, FK -> `profiles.id`)
  - `action` (VARCHAR(100), NOT NULL)
  - `entity_type` (VARCHAR(50), NOT NULL)
  - `entity_id` (UUID)
  - `details` (JSONB)
  - `ip_address` (VARCHAR(45))
  - `created_at` (TIMESTAMPTZ, DEFAULT NOW())
- `notification_jobs`:
  - `id` (UUID, PK)
  - `recipient` (VARCHAR(255), NOT NULL)
  - `channel` (VARCHAR(30), NOT NULL) - `SMS`, `WHATSAPP`, `EMAIL`, `IN_APP`
  - `template_code` (VARCHAR(100), NOT NULL)
  - `payload` (JSONB, NOT NULL)
  - `status` (VARCHAR(30), DEFAULT 'PENDING') - `PENDING`, `PROCESSING`, `SENT`, `FAILED`
  - `attempts` (INT, DEFAULT 0)
  - `error_message` (TEXT)
  - `scheduled_for` (TIMESTAMPTZ, DEFAULT NOW())

