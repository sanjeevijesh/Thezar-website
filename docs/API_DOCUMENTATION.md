# THEZAR - API Documentation & Contract Specification

**Base URL:** `/api/v1`  
**Protocol:** HTTPS  
**Auth Scheme:** Bearer JWT (Supabase Auth token) in `Authorization: Bearer <token>`  
**Standard Response Envelope:**
```json
{
  "success": true,
  "data": {},
  "meta": {
    "timestamp": "2026-11-05T17:00:00.000Z",
    "version": "v1"
  }
}
```

---

## 1. Authentication & Identity (`/api/v1/auth`)

### `POST /api/v1/auth/request-otp`
- **Access:** Public
- **Body:** `{ "phone": "+919876543210" }`
- **Response:** `{ "success": true, "message": "OTP dispatched to registered mobile" }`

### `POST /api/v1/auth/verify-otp`
- **Access:** Public
- **Body:** `{ "phone": "+919876543210", "token": "123456" }`
- **Response:** `{ "success": true, "session": { "access_token": "...", "user": { "id": "...", "roles": ["CONTESTANT"] } } }`

### `GET /api/v1/auth/me`
- **Access:** Authenticated
- **Response:** Returns caller profile, roles array, and assigned district IDs.

---

## 2. Master Data: Districts & Categories (`/api/v1/districts`, `/api/v1/categories`)

### `GET /api/v1/districts`
- **Access:** Public
- **Response:** List of all 38 Tamil Nadu districts with codes (`TVL`, `CHE`, `MDU`, etc.), active category counts, and coordinator contact (if public).

### `GET /api/v1/districts/:slug`
- **Access:** Public
- **Response:** District details, venues, upcoming events, published winners.

### `GET /api/v1/categories`
- **Access:** Public
- **Response:** Active categories (Cooking, Dancing, Singing, Special Talents), age eligibility, description, active seasons.

### `GET /api/v1/categories/:slug`
- **Access:** Public
- **Response:** Category details, rules, rounds, judging criteria.

---

## 3. Registrations & Contestants (`/api/v1/registrations`, `/api/v1/contestants`)

### `POST /api/v1/registrations`
- **Access:** Authenticated (CONTESTANT)
- **Body:**
  ```json
  {
    "competition_id": "uuid",
    "district_id": "uuid",
    "personal_details": {
      "full_name": "Senthil Kumar",
      "date_of_birth": "1994-06-15",
      "gender": "MALE",
      "address_line1": "12 High Road",
      "city": "Tirunelveli",
      "pincode": "627001"
    },
    "category_data": {
      "specialization": "South Indian Traditional",
      "experience_years": 8,
      "signature_dish": "Tirunelveli Halwa & Mutton Sukka",
      "allergy_declaration": "None"
    },
    "documents": [
      { "type": "PHOTO", "file_path": "contestant-documents/photo_abc.jpg" },
      { "type": "ID_PROOF", "file_path": "contestant-documents/aadhaar_abc.pdf" }
    ]
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "data": {
      "registration_id": "uuid",
      "contestant_code": "THZ-2026-TVL-00001",
      "status": "PENDING_VERIFICATION"
    }
  }
  ```

### `GET /api/v1/contestants/me`
- **Access:** Authenticated (CONTESTANT)
- **Response:** Active registrations, digital QR pass token, upcoming schedules, results.

### `GET /api/v1/registrations`
- **Access:** DISTRICT_COORD, CENTRAL_ADMIN, SUPER_ADMIN
- **Query:** `?district_id=...&category_id=...&status=PENDING_VERIFICATION&page=1&limit=20`
- **Rule:** DISTRICT_COORD is locked to their assigned district.

### `PATCH /api/v1/registrations/:id/status`
- **Access:** DISTRICT_COORD, CENTRAL_ADMIN
- **Body:** `{ "status": "APPROVED", "reason": "All documents verified" }`

---

## 4. Events & Check-in Control Room (`/api/v1/events`, `/api/v1/attendance`)

### `GET /api/v1/events`
- **Access:** Public (published events) / Staff (all events)
- **Query:** `?district_id=...&round_id=...&status=...`

### `POST /api/v1/events`
- **Access:** CENTRAL_ADMIN, EVENT_MGR
- **Body:** `{ "round_id": "...", "district_id": "...", "venue_id": "...", "title": "Tirunelveli Cooking Audition", "start_time": "..." }`

### `PATCH /api/v1/events/:id/status`
- **Access:** EVENT_MGR, CENTRAL_ADMIN
- **Body:** `{ "status": "IN_PROGRESS" }` (Transitions: SCHEDULED -> READY -> IN_PROGRESS -> COMPLETED)

### `POST /api/v1/attendance/check-in`
- **Access:** CHECKIN_STAFF, EVENT_MGR, DISTRICT_COORD
- **Body:** `{ "qr_token": "hmac_signed_token_or_contestant_code", "event_id": "uuid" }`
- **Response:**
  ```json
  {
    "success": true,
    "data": {
      "contestant_code": "THZ-2026-TVL-00001",
      "full_name": "Senthil Kumar",
      "status": "CHECKED_IN",
      "checked_in_at": "2026-11-05T09:15:00Z"
    }
  }
  ```

---

## 5. Judging & Digital Scorecards (`/api/v1/evaluations`, `/api/v1/judges`)

### `GET /api/v1/judges/my-assignments`
- **Access:** JUDGE
- **Response:** Events assigned to current judge with contestant lists and scorecard submission status.

### `POST /api/v1/evaluations`
- **Access:** JUDGE
- **Body:**
  ```json
  {
    "event_id": "uuid",
    "registration_id": "uuid",
    "scores": [
      { "criteria_id": "uuid_taste", "score": 28.5 },
      { "criteria_id": "uuid_presentation", "score": 19.0 },
      { "criteria_id": "uuid_creativity", "score": 18.0 },
      { "criteria_id": "uuid_hygiene", "score": 14.5 },
      { "criteria_id": "uuid_time", "score": 14.0 }
    ],
    "judge_comments": "Exceptional flavor balance and traditional aroma."
  }
  ```
- **Response:** `{ "success": true, "total_score": 94.0, "status": "SUBMITTED" }`
- **Note:** Scorecard is immediately locked. Repeat POST returns `409 Conflict`.

---

## 6. Results & Leaderboards (`/api/v1/results`, `/api/v1/leaderboards`)

### `POST /api/v1/results/compute/:round_id`
- **Access:** COMPETITION_MGR, CENTRAL_ADMIN
- **Action:** Calculates aggregate scores and assigns ranks based on tie-breaker rules. Results marked `is_provisional = true`.

### `PATCH /api/v1/results/approve/:round_id`
- **Access:** RESULT_APPROVER, SUPER_ADMIN
- **Action:** Validates and locks scores. Sets `is_provisional = false`.

### `PATCH /api/v1/results/publish/:round_id`
- **Access:** CENTRAL_ADMIN, SUPER_ADMIN
- **Action:** Sets `is_published = true`, updates public leaderboard cache, triggers notification worker to dispatch candidate alerts.

### `GET /api/v1/leaderboards`
- **Access:** Public
- **Query:** `?season_slug=thezar-2026&category_slug=cooking&district_slug=tirunelveli&round_number=1`
- **Response:** Approved ranks, candidate names, district, and qualified status.

