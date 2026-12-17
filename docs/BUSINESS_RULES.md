# THEZAR - Business Rules & Configurable Decision Framework

**Status:** Living Specification  
**Authority:** Product Management & Legal Compliance  

---

## 1. Configurable Decision Framework (Not Permanently Hardcoded)

Per the project requirements, several key parameters are designed into the database and application layer as configurable settings rather than hardcoded logic.

| Decision Item | Configured Location | Default Pilot Setting (Tirunelveli Cooking) | Pending Confirmation / Variations |
| :--- | :--- | :--- | :--- |
| **Registration Fee** | `competitions.fee_amount` | ₹0.00 (Free Registration) | Paid registration support ready via payment module when enabled. |
| **Age Eligibility** | `categories.min_age`, `max_age` | Min 14 years, Max 75 years | Cooking: 14-75; Dancing: 8-45; Minor consent required if < 18. |
| **Minor Participation** | `competitions.requires_guardian_consent`| True for age < 18 | Mandatory guardian name, contact, and uploaded declaration. |
| **Multi-Category Entry** | `system_settings.allow_multi_category` | Single category per season for initial pilot | Can be toggled true globally or per season. |
| **Group Performances** | `categories.allow_teams` | False for Cooking, True for Dancing (Solo/Duo/Troupe) | Team registration model supported. |
| **District Residency Rule** | `competitions.residency_proof_required` | Required (Aadhaar or local address verification) | Proof reviewed by District Coordinator before approval. |
| **Number of Qualifiers** | `rounds.qualifiers_count` | 10 to advance to District Final; 1 to State Finale | Configured per round in Admin UI. |
| **Scoring Weights** | `evaluation_criteria` | Cooking: Taste 30%, Presentation 20%, Creativity 20%, Hygiene 15%, Time 15% | Fully dynamic in DB. Sum must equal 100%. |
| **Judges per Contestant** | `judge_assignments` | Minimum 2 judges, Max 5 judges | Aggregation takes arithmetic mean of submitted scores. |
| **Tie-Breaker Hierarchy** | `rounds.tie_breaker_rule` | 1. Highest 'Taste' score, 2. Highest 'Creativity' score, 3. Earliest submission | Configurable order per category. |
| **Score Visibility** | `competitions.public_scores_enabled` | Rank and qualifying status only; numerical score hidden from public until finale | Protects contestant dignity and prevents premature disputes. |
| **Grand Prize Terms** | `prizes.terms_and_conditions` | "Grand House Prize subject to organizer official terms & legal clearance" | Disclaimer surfaced on landing page and registration receipt. |

---

## 2. Competition Round Pipeline Example (Tirunelveli Cooking Pilot)

```
[Phase 1: Registration & Verification]
   │
   ▼
[Phase 2: Round 1 - Preliminary Audition]
   - Venue: Tirunelveli Community Hall / Partner Kitchen
   - Slot: 15-minute cooking/prep demo
   - 2 Judges evaluate: Taste (30), Presentation (20), Creativity (20), Hygiene (15), Time (15)
   - Advancement: Top 20 contestants with score >= 70% advance
   │
   ▼
[Phase 3: Round 2 - District Semi-Final]
   - Mystery box challenge
   - 3 Judges evaluate
   - Advancement: Top 5 qualify for District Final
   │
   ▼
[Phase 4: Round 3 - District Final]
   - Masterchef style live cooking
   - Top 1 crowned "Tirunelveli District Cooking Champion"
   - Qualifies as Tirunelveli Representative for Grand Finale in Chennai
   │
   ▼
[Phase 5: State Grand Finale - Chennai]
   - 38 District Champions compete for Thezar Grand Trophy and House Grand Prize
```

---

## 3. Transparency & Disqualification Safeguards

1. **Duplicate Prevention:**
   - Aadhaar/Phone number unique constraint prevents multiple concurrent active registrations for the same category in a single season.
2. **Attendance Integrity:**
   - Unverified offline scans are queued locally and remain marked as `PENDING_SYNC` until server validation returns matching QR signature and active event status.
3. **Audit Trail:**
   - Every status transition (Submitted $\rightarrow$ Approved $\rightarrow$ Checked In $\rightarrow$ Evaluated $\rightarrow$ Qualified $\rightarrow$ Winner) writes an immutable record to `audit_logs` including actor ID and timestamp.

