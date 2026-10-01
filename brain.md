# ServiceHub — System Memory & Architecture Log (`brain.md`)

## 1. Project Identity & Purpose
- **Application**: ServiceHub
- **Tagline**: Everything You Need, Right at Your Door.
- **Goal**: Enterprise-grade multi-role service booking and management platform (Web, React Native + Expo Mobile, Node/Express/TS Backend, MongoDB).
- **Primary Aesthetic**: Elegant Light Pink (`#E11D48`, `#FFF1F2`) + Pure White (`#FFFFFF`) & Dark Charcoal (`#0F172A`).
- **Core Entities**: Haircut & Grooming, Salon, Plumbing, Electrician, Cleaning, AC Repair, Appliance Repair.

---

## 2. Fundamental Engineering Invariants
1. **Zero-Trust Client Security**:
   - Backend calculates all pricing authoritatively. Frontend NEVER dictates prices or totals.
   - Client-side role checks are UX conveniences only. Every endpoint enforces authentication, RBAC, and object ownership.
   - Dual-token session architecture: 15-minute access token + rotated 7-day refresh token in HttpOnly cookie (Web) or SecureStore (Mobile).
2. **Zero Code Duplication**:
   - Single atomic UI library (`Button`, `Input`, `Modal`, `DataTable`, `Badge`, `Skeleton`, `EmptyState`, etc.).
   - Shared layouts per role (`PublicLayout`, `CustomerLayout`, `ProviderLayout`, `AdminLayout`).
   - One centralized API client (`apiClient.ts`) with automatic 401 token refresh interceptor.
3. **12 Mandatory Screen States**:
   - Initial loading, skeleton loading, success/data, empty state, error state, disabled state, validation error, permission denied (403), network failure, retry, no search results, and confirmation modal.
4. **Authoritative Booking State Machine**:
   - Transitions strictly enforced: `PENDING` -> `ACCEPTED` -> `ON_THE_WAY` -> `IN_PROGRESS` -> `COMPLETED`.
   - Cancellation permitted only according to policy; double-booking prevented at the database level.
5. **No Fake Functionality**:
   - No dead buttons, no hardcoded dashboard metrics, no fake payment bypasses. Everything is connected to real API endpoints and MongoDB data.

---

## 3. Implementation Roadmap (3-Day Execution Phases)

- [x] **Phase 1: Shared Backend Foundation & Database (Day 1)**
  - Initialized `backend/` with TypeScript, Express, Mongoose, Zod, bcryptjs, jsonwebtoken, helmet, cors.
  - Setup 15 MongoDB schemas & indexes (`users`, `roles`, `categories`, `services`, `providers`, `availability`, `bookings`, `payments`, `reviews`, `notifications`, `sessions`, `auditLogs`).
  - Implemented security middlewares (Helmet, CORS whitelist, RateLimiter, ErrorHandler).
  - Implemented Authentication & Session services with dual-token rotation and session revocation.
  - Implemented RBAC & Object-Level Authorization guards (BOLA/IDOR protection).
  - Created comprehensive seeder with realistic accounts and bookings.
  - Verified with 11/11 automated integration tests passing.

- [x] **Phase 2: Core Domain APIs & Web Portal (Day 2)**
  - Implemented domain services: Catalog, Availability, Booking state machine, Authoritative Pricing, Payment verification, Reviews, Notifications, and Admin stats aggregation.
  - Initialized `web/` with Vite, React 19, TypeScript, and Vanilla CSS Design System tokens (Light Pink & White).
  - Built single atomic UI component library (`Button`, `Input`, `Modal`, `Badge`, `Skeleton`, `EmptyState`, `ErrorState`, `Toast`).
  - Implemented Customer Portal (Landing Page with Hero/Search/Categories/Testimonials/FAQ, Catalog with filters/sorting, Service Details, 4-step Booking Flow with slot picker, addresses, authoritative pricing breakdown, payment modal, and My Bookings with reviews & cancel dialog).
  - Implemented Provider Portal (Dashboard with state machine actioning: Accept, On The Way, Start Service, Complete; Weekly Availability Calendar configurator, and Client Reviews).
  - Implemented Admin Console (Platform KPI statistics from real MongoDB aggregation, User management, Provider approval queue, and Security Audit Trail).
  - Tested and compiled production bundle with zero errors.

- [x] **Phase 3: React Native Mobile Application & Final Verification (Day 3)**
  - Initialized `mobile/` with Expo, React Native, and TypeScript.
  - Implemented shared Light Pink & White mobile theme tokens and `expo-secure-store` session storage.
  - Built Customer mobile screens (Home with categories & active booking tracker, Bookings list with status pills).
  - Built Provider mobile screens (Incoming & active jobs with state machine action controls).
  - Configured LAN IP `EXPO_PUBLIC_API_URL` workflow for physical device QR testing via Expo Go.
  - Executed repository-wide duplicate component audit with zero duplicate responsibilities.
  - Verified static type checking passes (`tsc --noEmit`) across backend, web, and mobile.

- [x] **Phase 4: Full Contract Conformance & Production Polish**
  - Updated backend test script to `tests/integration.test.ts` with 11/11 automated integration tests passing.
  - Added `PUT /users/change-password` endpoint to conform strictly with API contract specs.
  - Added comprehensive Marketplace Catalog & Services Management tab to Admin Console with live category creation, service catalog publishing, active status toggles, and base price adjustments.
  - Added full Address Update modal (`PUT /addresses/:id`) to Customer Saved Addresses.
  - Upgraded Mobile Customer flow with native Category filtering, in-app Quick Booking Sheet, and cross-platform Cancellation Modal (eliminating iOS-only Alert prompt crashes on Android).
  - Built production bundles for backend (`tsc`) and web (`vite build`) with zero warnings or errors.

