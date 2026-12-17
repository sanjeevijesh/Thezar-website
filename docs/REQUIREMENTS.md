# THEZAR - Business & Software Requirements Specification (BRD / SRS)

**Platform:** THEZAR Multi-District Talent Competition  
**Version:** 1.0.0  
**Status:** Approved for Implementation  

---

## 1. Stakeholders & User Roles

| Role Code | Role Name | Scope & Authority |
| :--- | :--- | :--- |
| `SUPER_ADMIN` | Super Administrator | Complete system ownership, user role provisioning, global settings, audit inspection. |
| `CENTRAL_ADMIN` | Central Administrator | Season configuration, state-wide category & round setup, global communications, reports. |
| `COMPETITION_MGR` | Competition Manager | Round rules, qualification thresholds, tie-breaking criteria, result provisional review. |
| `RESULT_APPROVER` | Result Approver | Dedicated authority with exclusive sign-off privilege to lock and authorize published winners. |
| `DISTRICT_COORD` | District Coordinator | Scoped exclusively to assigned district(s). Reviews contestant applications, verifies docs. |
| `ASST_COORD` | Assistant Coordinator | Scoped to assigned district. Assisting with candidate verification and local logistical notes. |
| `EVENT_MGR` | Event Manager | Controls live event state (Scheduled $\rightarrow$ Ready $\rightarrow$ In-Progress $\rightarrow$ Completed), allocates slots. |
| `CHECKIN_STAFF` | Check-in Operator | Scoped to event entrance. Scans contestant QR passes and executes manual lookups. |
| `JUDGE` | Assigned Judge | Scoped exclusively to assigned event rounds and contestants. Submits evaluations. |
| `CONTENT_MGR` | Content & Media Manager | Manages marketing landing page content, banner carousels, sponsor logos, approved gallery. |
| `SUPPORT_STAFF` | Support Specialist | Handles inquiries and support tickets raised by registered contestants. |
| `CONTESTANT` | Registered Participant | Accesses own registration, digital QR pass, schedule, notification feed, and grievance portal. |
| `PUBLIC_VISITOR` | Public Audience | Discovers upcoming events, public leaderboards, categories, district info, and rules. |

---

## 2. Functional Requirements by Module

### 2.1 Public Website & Promotion
- **FR-PUB-01 (Homepage):** Cinematic hero banner ("THEZAR – THE STAGE IS YOURS"), introductory mission, category showcase (Cooking, Dancing, Singing, Special Talents), competition journey flowchart, Tamil Nadu 38-district explorer, upcoming schedule, previous highlights, sponsor showcase, FAQ, and footer.
- **FR-PUB-02 (District Explorer):** Dedicated interactive overview of all 38 districts with dynamic routing `/districts/[slug]`, showing venues, dates, active categories, and published district winners.
- **FR-PUB-03 (Category Explorer):** Dynamic route `/competitions/[slug]` detailing rules, eligibility criteria, round structures, judging metrics, and active registration status.
- **FR-PUB-04 (Public Leaderboard):** Dynamic filterable table by Season, Category, District, and Round. Must only show officially published results and sanitized contestant profiles (never revealing personal contact info or confidential judge commentary).

### 2.2 Contestant Registration & Verification
- **FR-REG-01 (Multi-Step Registration):**
  - *Step 1:* Personal details (Full Name, Date of Birth, Gender, Mobile, Email).
  - *Step 2:* Address (Tamil Nadu District, City/Town, Full Address, PIN Code).
  - *Step 3:* Competition selection (Season, Talent Category, District, Participation Type).
  - *Step 4:* Dynamic category-specific fields:
    - **Cooking:** Specialization (South Indian, Chettinad, Continental, Bakery, etc.), Experience years, Signature Dish name & recipe summary, Allergy/Food Safety declaration.
    - **Dancing:** Dance Style (Classical, Folk, Western, Contemporary), Performance type (Solo/Duo/Crew), Experience, Audition link/video upload.
    - **Singing:** Vocal Genre (Carnatic, Film, Folk, Light Music), Language, Audition track upload.
  - *Step 5:* Document uploads (Profile photo, Government ID/Residency Proof, audition files).
  - *Step 6:* Declaration (Competition rulebook adherence, Code of conduct, Guardian consent if minor).
  - *Step 7:* Summary review & confirmation.
- **FR-REG-02 (ID Generation):** Concurrency-safe atomic generation of unique contestant code formatted as `THZ-YYYY-{DISTRICT_CODE}-{COUNTER:05d}` (e.g., `THZ-2026-TVL-00001`).
- **FR-REG-03 (District Verification):** District Coordinators review submitted applications filtered strictly by their assigned district. Coordinator can mark: `APPROVED`, `REJECTED` (with mandatory reason), or `NEEDS_CORRECTION`.

### 2.3 Contestant Portal & Digital QR Pass
- **FR-CP-01 (Dashboard):** Mobile-first UI displaying contestant ID, application status, visual timeline of progress (Submitted $\rightarrow$ Verified $\rightarrow$ Audition Scheduled $\rightarrow$ Qualified $\rightarrow$ Finalist), assigned reporting times, and venue map.
- **FR-CP-02 (Digital Pass):** Dynamic QR code generated with signed token encoding `contestant_id`, `event_id`, and issuance timestamp. Accompanied by full candidate identity card, category tag, and district badge.

### 2.4 Event Management & Check-in Control Room
- **FR-EVT-01 (Event Scheduling):** Central Admin and Event Managers configure event dates, venues, hall capacities, reporting schedules, and participant slots.
- **FR-EVT-02 (Live Control Room):** Real-time monitoring dashboard showing:
  - Total registered vs. Checked-in vs. Absent vs. Withdrawn counts.
  - Active competition round status (Draft, Scheduled, Ready, In Progress, Paused, Completed).
  - Active judges and submitted scorecards tally.
- **FR-EVT-03 (QR & Manual Check-in):** Check-in desk interface with camera scanner and manual fallback search by contestant ID/mobile. Records check-in timestamp and staff ID; prevents duplicate check-ins.

### 2.5 Judging Engine & Digital Scorecards
- **FR-JDG-01 (Judge Access Control):** Judges only see contestants assigned to their specific event and round.
- **FR-JDG-02 (Configurable Scorecards):** Dynamic scoring criteria configured per category and round. (e.g., Cooking: Taste [30], Presentation [20], Creativity [20], Hygiene [15], Time Management [15] = Total 100).
- **FR-JDG-03 (Submission Locking):** Once submitted, scorecards become immutable for the judge. Corrections require an administrative override with mandatory audit log justification.

### 2.6 Qualification & Result Publication Workflow
- **FR-RES-01 (Scoring Computation):** System computes weighted averages across all assigned judges, applying official tie-breakers.
- **FR-RES-02 (Provisional vs. Published):** Calculated results remain provisional until reviewed by the Competition Manager and formally signed off by the Result Approver.
- **FR-RES-03 (Certificate Generation):** Generates verifiable PDF certificates with secure verification URLs for participants, district finalists, and winners.

### 2.7 Multi-Channel Notifications
- **FR-NOT-01 (Triggered Notifications):** Dispatches alerts for registration confirmation, application status changes, event schedules, check-in confirmations, and qualification announcements.
- **FR-NOT-02 (Channel Adapters):** Clean abstraction supporting SMS (OTP & critical alerts), WhatsApp Business API, transactional Email, and in-app feeds.

