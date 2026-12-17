# THEZAR Events — Administrator User Guide

This guide explains how **Super Admins** and **District Admins** manage the entire **THEZAR Events** platform through the admin dashboard (`/admin/login`) without touching source code or redeploying the website.

---

## Signing In & Account Security

1. Navigate to `/admin/login`.
2. Enter your assigned **Email** and **Password**.
3. If Two-Factor Authentication (TOTP MFA) is enabled on your account, enter the 6-digit code from your authenticator app (Google Authenticator / Authy).
4. **First-time platform setup (Super Admin Bootstrap)**: On a brand-new database with zero admin accounts, open `/admin/login`, switch to the **Bootstrap Super Admin** panel, and enter the `THEZAR_BOOTSTRAP_SECRET` configured in Vercel along with your name, email, and strong password. Once created, the bootstrap endpoint automatically locks itself permanently.
5. After signing in, open **Settings** (`/admin/settings`) to enable TOTP MFA on your account for production security.

---

## 1. Create and Manage a District *(Super Admin)*

1. Open **Districts** (`/admin/districts`) from the left sidebar, then click **+ New District**.
2. Fill in **District Name**, optional **Tamil Name**, **District Code** (e.g., `MDU`, `CBE`, `TVL`), **URL Slug**, **Zone**, **Headquarters**, and optional local coordinator contact details.
3. Toggle **Active** and **Visible on Public Site** as needed and click **Save District**.
4. The district immediately appears on `/districts`, event creation dropdowns, and `/events` discovery filters.

## 2. Create a District Admin Account *(Super Admin)*

1. Open **Admins & RBAC** (`/admin/admins`).
2. Under **Create District Admin**, enter the administrator's **Full Name**, **Email**, **Phone**, and an initial strong **Password**.
3. Select the **Assigned Districts** (one or more districts) and optionally assign specific events.
4. Click **Create District Admin** and securely share the login credentials with the coordinator.
5. To revoke access immediately, click **Deactivate** or **Invalidate All Sessions** next to any admin account — existing browser sessions are rejected on their very next API call.

## 3. Assign Permissions to a District Admin *(Super Admin)*

1. Open **Admins & RBAC** (`/admin/admins`) and locate the administrator row.
2. Adjust the granular permission checkboxes:
   - `canCreateEvents`, `canEditEvents`, `canPublishDirectly` (if unchecked, submitted events enter `PENDING_APPROVAL` for Super Admin review)
   - `canModifyTicketPrices`, `canApproveRegistrations`, `canCancelEvents`
   - `canSendBulkNotifications`, `canExportParticipants`
   - `canManageAds`, `canManageMedia`, `canScanTickets`, `canSubmitRefunds`, `canViewReports`
3. Click **Save Permissions** — changes take effect immediately across both the UI and backend APIs.

## 4. Create a New Event *(Super Admin or Authorized District Admin)*

1. Open **Events** (`/admin/events`) and click **+ Create New Event**.
2. Complete **Step 1 (Identity)**: Event Name, Tamil Name, URL Slug (auto-generated or custom), Event Code (used in registration IDs such as `THZ-MDU-2026-0001`), Platform Category, and Primary/Host Districts.
3. Complete **Step 2 (Schedule & Venue)**: Dates, Start/End times, Venue Name, Address, and Google Maps URL.
4. Complete **Step 3 (Capacity & Rules)** and **Step 4 (Pricing & Theme)**: Base registration fee (in rupees, or `0` for free events), capacity limit, accent color, and registration policy.
5. Click **Create Event**.

## 5. Upload Event Posters and Banners

1. Either inside the **Event Editor** (`/admin/events/[eventId]/edit` -> **Media & Theme** tab) or directly in **Media Library** (`/admin/media`):
   - Click **Upload Asset**, select your PNG/JPEG/WebP poster, desktop banner, mobile banner, or gallery image, and add descriptive alt text.
   - Copy or select the uploaded URL for **Poster / Cover Image**, **Desktop Banner**, or **Mobile Banner**, then save.
2. Assets stored in Supabase Storage (`thezar-media`) load across homepage cards, event microsites, and share previews.

## 6. Customize an Event Page Without Code

1. Open **Events** (`/admin/events`), select your event, and click **Edit**.
2. Use the multi-tab editor (`/admin/events/[eventId]/edit`):
   - **Overview & Details**: Tagline, rich description, Tamil translation, organizer contact, announcement strip, custom theme colors.
   - **Categories**: Competition tracks or breakout sessions (`/admin/categories` also lets you toggle publishing & registration status per track).
   - **Schedule, Rules & FAQs**: Add timeline slots, formatted rules, and event-specific Q&A items.
   - **SEO**: Custom meta title, description, and Open Graph image.
3. Visit `/events/<your-slug>` to preview the live dynamic microsite immediately.

## 7. Build a Dynamic Registration Form

1. Open **Form Builder** (`/admin/forms`) from the sidebar.
2. Select the target event from the dropdown.
3. Click **+ Add Field** to add custom inputs (`Text`, `Number`, `Phone`, `Email`, `Select Dropdown`, `Multi-Select`, `Checkbox`, `Textarea`, `Date`, `File Upload`).
4. Set **Label**, **Field Key**, **Required**, **Section Title**, placeholder/help text, and **Display Order**.
5. Click **Save Form Schema**. Participants visiting `/events/<slug>/register` immediately see your exact custom form fields without code changes.

## 8. Configure Ticket Types and Pricing

1. Open **Ticket Management** (`/admin/tickets`) and choose your event.
2. Click **+ New Ticket Tier** (or edit an existing tier).
3. Configure **Ticket Name** (e.g., `General Entry`, `VIP Pass`, `Team Entry`), **Price (INR)** (or `0` for free), **Total Quantity**, **Min/Max per Order**, and optional **Sales Start / Close Dates**.
4. District Admins require `canModifyTicketPrices` permission to create or change ticket pricing.
5. Optionally add **Promo / Discount Codes** (percentage or fixed INR off, max redemptions, validity window) and click **Save**.

## 9. Publish or Submit an Event for Approval

1. Open **Events** (`/admin/events`) or the **Publish** tab inside `/admin/events/[eventId]/edit`.
2. **Super Admins** and District Admins with `canPublishDirectly` enabled can set Lifecycle Status directly to **PUBLISHED** (`Publish Now`).
3. **District Admins without direct-publish permission** click **Submit for Approval**, moving the event to `PENDING_APPROVAL`.
4. A **Super Admin** reviews pending events in **Events** (`/admin/events`) and clicks **Approve & Publish** or **Reject** with notes.

## 10. Create Promotional Advertisements

1. Open **Advertisements** (`/admin/advertisements`) and click **+ Create Campaign** (`/admin/advertisements/new`).
2. Choose **Campaign Type**:
   - `TOP_ANNOUNCEMENT_BAR`
   - `HOMEPAGE_BANNER`
   - `EVENT_BANNER`
   - `SIDEBAR_CARD`
   - `STICKY_BOTTOM_BAR`
   - `SPONSOR_SPOTLIGHT`
   - `COUNTDOWN_PROMO_STRIP`
3. Enter Title, Body/Badge copy, Creative Image URL (upload via Media Library if needed), CTA Label & Target URL, and Priority.
4. Set **Targeting** (All Pages / Homepage / Specific Event / Specific District), **Start/End Schedule**, and set status to **ACTIVE**.
5. Monitor impressions, clicks, and CTR under **Ad Analytics** (`/admin/advertisements/analytics`).

## 11. Display and Control Website Popups

1. Open **Advertisements** -> **+ Create Campaign** (`/admin/advertisements/new`).
2. Choose **Campaign Type = `MODAL_POPUP`**.
3. Configure **Trigger Mode** (`ON_PAGE_LOAD`, `AFTER_DELAY_SECONDS`, or `SCROLL_PERCENTAGE`), **Frequency** (`ONCE_PER_SESSION`, `ONCE_PER_DAY`, or `ALWAYS`), **Device Visibility** (`ALL`, `DESKTOP`, `MOBILE`), plus Headline, Poster/Image, CTA button, and Schedule window.
4. Activate the campaign. Visitors only see active, scheduled popups matching their current page, district, and device, with built-in dismiss and frequency capping.

## 12. Manage Participants and Registrations

1. Open **Participants** (`/admin/participants`).
2. Filter by **Event**, **District** (automatically scoped for District Admins), **Payment Status**, or **Search** by Registration Code, Name, or Phone.
3. Inspect custom registration answers submitted for that event, update eligibility/approval status (`Approve` / `Reject` when permitted), or click **Generate Certificate** for completed attendees.

## 13. Verify Payments and Manage Refunds

1. Open **Payments & Refunds** (`/admin/payments`).
2. Review Razorpay Order IDs, Payment IDs, captured amounts, verification source (`SIGNATURE` or `WEBHOOK`), and timestamps.
3. For cancellation or duplicate payment cases:
   - District Admins with `canSubmitRefunds` can log a **Refund Request**.
   - **Super Admins** review pending refund requests and mark them **Processed** (after executing in Razorpay Dashboard or API) or **Rejected**.

## 14. Scan QR Codes and Track Attendance

1. Open **QR Scanner** (`/admin/scanner`) on a laptop webcam, tablet, or mobile phone browser.
2. Select your authorized event (optional cross-check) and scan the participant's **Digital Event Pass** or ticket QR code — or enter their Registration Code (e.g., `THZ-CTV-2026-0001`) manually.
3. The system verifies ticket status (`ACTIVE` vs `REVOKED` / `USED`), confirms payment, blocks duplicate check-ins unless an authorized admin logs a **Manual Override** with reason, and records an entry in **Attendance** (`/admin/attendance`).

## 15. Export Authorized Reports

1. Open **Reports & Exports** (`/admin/reports`) (or export buttons in `/admin/participants` and `/admin/payments`).
2. Choose report scope: **Participants CSV**, **Registrations & Form Answers CSV**, **Payments CSV**, or **Attendance CSV**, optionally filtered by Event or District.
3. All CSV exports are scoped strictly to your authorized districts/events and sanitize formula prefixes (`=`, `+`, `-`, `@`) to prevent spreadsheet injection.
4. District Admins must have `canExportParticipants` enabled by a Super Admin.

## 16. Update Public Website Content *(Super Admin Only)*

1. Open **CMS Studio** (`/admin/cms`):
   - **Homepage Builder** (`/admin/cms/homepage`): Reorder, show/hide, and edit Hero Banner, About THEZAR, District Showcase, Category Grid, Testimonials, and CTA sections.
   - **Custom Pages** (`/admin/cms/pages`): Create or edit standalone pages (e.g., `/about`, `/privacy-policy`, `/terms`) using rich-text blocks, cards, and FAQ sections with automatic version history.
   - **Navigation** (`/admin/cms/navigation`): Add, rename, or reorder Header menu links.
   - **Footer & Legal** (`/admin/cms/footer`): Update footer columns, social links, and policy summaries.
   - **Site Settings** (`/admin/cms/settings`): Manage platform announcement banner, contact details (`+91 99447 04699`, `thezarevents@gmail.com`), SEO metadata, and feature toggles while keeping the core THEZAR logo and brand standards intact.
