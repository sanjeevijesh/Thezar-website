# THEZAR - Role-Based Access Control (RBAC) Matrix

**Security Level:** Enterprise Grade  
**Enforcement:** Dual Layer (PostgreSQL Row-Level Security Policies + Backend NestJS/Express Route Guards)  

---

## 1. System Role Hierarchy

1. **SUPER_ADMIN:** Supreme platform owner (access to all system config, audit logs, role provisioning, DB health).
2. **CENTRAL_ADMIN:** Central operations manager (all districts, seasons, categories, global schedules, broadcast notifications).
3. **COMPETITION_MGR:** Head of competition regulations (rounds, tie-breakers, criteria weights, review provisional scores).
4. **RESULT_APPROVER:** Dedicated sign-off authority (locks approved results, authorizes official winner publication).
5. **DISTRICT_COORD:** Assigned district head (manages exclusively their assigned district's applications, venues, local operations).
6. **ASST_COORD:** Assigned assistant (reviews candidate documents, assists with registration check).
7. **EVENT_MGR:** On-ground event director (event status transitions: Start, Pause, Resume, Complete).
8. **CHECKIN_STAFF:** Registration desk crew (scans contestant QR pass, marks attendance status).
9. **JUDGE:** Expert adjudicator (evaluates assigned contestants in assigned event rounds; submits locked scorecards).
10. **CONTENT_MGR:** Public portal content curator (landing pages, sponsor banners, media gallery approvals).
11. **SUPPORT_STAFF:** Helpdesk operator (replies to contestant support tickets).
12. **CONTESTANT:** Registered talent (views own registration, downloads QR pass, inspects schedule, views approved results).
13. **PUBLIC_VISITOR:** Unauthenticated or spectator user (views public home, categories, 38 district overviews, public leaderboard).

---

## 2. Resource-Level Permission Matrix

| Resource / Action | Public | Contestant | Judge | Check-in | District Coord | Event Mgr | Comp Mgr | Central Admin | Result Approver | Super Admin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **View Public Pages & Categories** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Register for Competition** | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **View Own Registration & Pass** | ❌ | ✅ (Own) | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| **Verify District Applications** | ❌ | ❌ | ❌ | ❌ | ✅ (Assigned) | ❌ | ❌ | ✅ | ❌ | ✅ |
| **Scan QR / Mark Attendance** | ❌ | ❌ | ❌ | ✅ (Assigned) | ✅ (Assigned) | ✅ (Assigned) | ❌ | ✅ | ❌ | ✅ |
| **Control Event State (Start/Pause)**| ❌ | ❌ | ❌ | ❌ | ❌ | ✅ (Assigned) | ❌ | ✅ | ❌ | ✅ |
| **Submit Scorecards** | ❌ | ❌ | ✅ (Assigned) | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Override/Correct Scorecard** | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ (Audited) | ❌ | ✅ |
| **Review Provisional Results** | ❌ | ❌ | ❌ | ❌ | ✅ (Assigned) | ✅ (Assigned) | ✅ | ✅ | ✅ | ✅ |
| **Approve & Lock Results** | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| **Publish Official Results to Public**| ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| **Manage Master 38 Districts** | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| **Broadcast Mass Notifications** | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| **Assign User Roles & Inspect Audit**| ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

---

## 3. Strict Boundary Rules

1. **No District Leakage:** A District Coordinator for Tirunelveli (`TVL`) attempting to access applications or attendees in Madurai (`MDU`) is rejected with `403 Forbidden` at both API layer and PostgreSQL RLS.
2. **Judge Isolation:** A judge assigned to "Cooking - Round 1" cannot view other judges' scorings, nor scores from "Dancing", nor submit scores for contestants outside their assigned event slots.
3. **Immutability of Submitted Scores:** Once a judge clicks "Submit Evaluation", the record is sealed. No further editing is permitted through the judge UI. Any correction requires a Central Admin override with a mandatory logged reason in `audit_logs`.
4. **Provisional vs Published Separation:** The public leaderboard endpoint only selects records where `results.is_published = true AND results.is_provisional = false`.

