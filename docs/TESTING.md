# THEZAR - Quality Assurance & Testing Specification

**Testing Frameworks:**
- Unit & Integration: Vitest / Jest + Supertest
- Database & RLS: PostgreSQL SQL assertion scripts
- End-to-End: Playwright

---

## 1. Test Coverage Scope

| Suite | Category | Critical Scenarios Verified |
| :--- | :--- | :--- |
| **Unit** | Data Validation | Zod schema checks for Cooking, Dancing, and Singing dynamic fields; phone/email regex. |
| **Unit** | Algorithmic Logic | Atomic Contestant ID generator (`THZ-2026-TVL-00001`), QR HMAC-SHA256 signature generator & verification, weighted score computation, tie-breaking algorithms. |
| **Integration** | Auth & API | OTP request & verification, session token validation, RBAC route guards. |
| **Integration** | Registration | Multi-step form submission, document association, duplicate entry rejection. |
| **Integration** | Operations | Coordinator district-scoped queries, QR check-in status transitions, duplicate scan rejection. |
| **Integration** | Judging & Scoring | Judge assignment verification, numeric bounds check (0-max), submission locking, provisional vs published separation. |
| **Security** | RLS Policies | Cross-district access prevention, contestant profile isolation, judge scorecard privacy, public data sanitation. |

---

## 2. Test Execution Commands

```bash
# Run all tests across the monorepo
npm test

# Run API tests
npm test --workspace=@thezar/api

# Run Validation tests
npm test --workspace=@thezar/validation

# Run RLS tests (requires Supabase local CLI or test instance)
supabase test db
```

