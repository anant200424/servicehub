# ServiceHub Production Implementation & Refactoring Roadmap

> **Target Standard:** Enterprise Grade, Highly Secure, Scalable Platform  
> **Approach:** Incremental, Non-Destructive Refactoring (No Rebuilds, Zero Regression)  
> **Prerequisite:** All existing tests must pass before and after every phase.  

---

## Guiding Engineering Principles
1. **Never Rebuild Existing Features:** Work with and elevate the current code.
2. **Never Remove Working Functionality:** Maintain backward compatibility for all active API endpoints.
3. **No Duplicate Logic or Components:** Consolidate shared utilities, interfaces, and validation rules.
4. **No Giant Files:** Enforce module splitting when any single file exceeds 300–400 lines.
5. **Continuous Verification:** Every phase requires unit tests and automated regression checks.

---

## Phase Breakdown

### Phase 1: Critical Bugs & Security Hardening
* **Objective:** Eliminate high-risk vulnerabilities, plaintext credentials, and signature bypasses.
* **Key Tasks:**
  1. Revoke and cycle all exposed API secrets in `backend/.env` (MongoDB Atlas credentials, Razorpay test keys, Gmail SMTP credentials).
  2. Add startup environment validator in `backend/src/config/env.ts` to block default fallback secrets in `NODE_ENV === 'production'`.
  3. Remove `isDev` signature bypass in [`PaymentService.verifyPayment`](file:///c:/Users/Admin/Desktop/service/backend/src/services/paymentService.ts) (BUG-SEC-01).
  4. Hash password reset tokens before saving to database in `User.ts`.
  5. Include all 7 backend test suites in `npm test` script.
* **Affected Files:** `backend/.env`, `backend/src/config/env.ts`, `backend/src/services/paymentService.ts`, `backend/package.json`.
* **Testing Required:** Auth tests, environment startup guard test, invalid signature rejection tests.

---

### Phase 2: Data & Payment Correctness
* **Objective:** Resolve mock order creation, ghost booking generation, and incomplete webhook processing.
* **Key Tasks:**
  1. Remove fallback ghost booking creation in `PaymentService.createOrder` (BUG-PAY-02); enforce strict 404 on missing bookings.
  2. Wire official Razorpay Orders API call inside `PaymentService.createOrder` instead of generating local mock strings.
  3. Complete `PaymentService.handleWebhook` to update `PaymentModel` and transition `BookingModel` status upon receiving `payment.captured` (BUG-PAY-03).
  4. Ensure idempotent transaction handling with MongoDB session locks during payment capture.
* **Affected Files:** `backend/src/services/paymentService.ts`, `backend/src/models/Payment.ts`.
* **Testing Required:** Razorpay order creation mock test, webhook state transition test, idempotency verification.

---

### Phase 3: Backend Architecture & Clean Data Access
* **Objective:** Decouple controllers and services from direct Mongoose models without breaking existing signatures.
* **Key Tasks:**
  1. Introduce clean repository interfaces (`IBookingRepository`, `IUserRepository`, `IPaymentRepository`).
  2. Implement Mongoose repositories under `backend/src/repositories/`.
  3. Refactor services to invoke repositories, centralizing database query logic and index optimizations.
* **Affected Files:** `backend/src/repositories/*`, `backend/src/services/*`.
* **Testing Required:** Existing integration tests (`integration.test.ts`) must pass with 100% parity.

---

### Phase 4: Frontend Routing & Guard Architecture
* **Objective:** Clean up monolithic `App.tsx` and eliminate duplicate authentication and role checks.
* **Key Tasks:**
  1. Create a centralized `<ProtectedRoute>` component in `web/src/components/auth/ProtectedRoute.tsx`.
  2. Refactor `App.tsx` switch statement to wrap protected views (`customer-dashboard`, `provider-dashboard`, `admin-dashboard`) in clean role guards.
  3. Extract portal-specific layout shells from `App.tsx`.
* **Affected Files:** `web/src/App.tsx`, `web/src/components/auth/ProtectedRoute.tsx`.
* **Testing Required:** Frontend validation test suite, browser reload and deep-link smoke tests.

---

### Phase 5: Booking Engine Robustness
* **Objective:** Eliminate concurrency races, slot collisions, and unhandled database errors.
* **Key Tasks:**
  1. Add provider availability and duplicate slot check to `BookingService.rescheduleBooking` (BUG-BKG-01).
  2. Catch Mongoose duplicate key errors (`E11000`) in `BookingService.createBooking` and transform into clean 409 Conflict responses.
  3. Enforce completion OTP verification consistently for all non-admin transitions to `COMPLETED`.
* **Affected Files:** `backend/src/services/bookingService.ts`.
* **Testing Required:** Concurrent slot booking test, reschedule collision test, OTP verification test.

---

### Phase 6: Provider, KYC & Location Separation
* **Objective:** Enforce statutory compliance by decoupling account approval from document verification.
* **Key Tasks:**
  1. Remove automatic `kycStatus = 'VERIFIED'` mutation from `KycService.updateProviderApproval` (BUG-KYC-01).
  2. Maintain distinct administrative actions in Admin UI: "Approve Platform Access" vs "Verify KYC Documents".
  3. Add coordinate boundary validations for GPS location updates.
* **Affected Files:** `backend/src/services/kycService.ts`, `backend/src/services/providerService.ts`, `web/src/components/admin/AdminKycSection.tsx`.
* **Testing Required:** KYC state machine tests, provider onboarding tests.

---

### Phase 7: Realtime & Caching Infrastructure
* **Objective:** Upgrade in-memory SSE to distributed capability and activate Redis.
* **Key Tasks:**
  1. Initialize Redis connection client when `REDIS_URL` is provided.
  2. Implement Redis-backed token revocation blacklist and distributed rate limiting.
  3. Add Redis Pub/Sub adapter to `RealtimeService.ts` for horizontal multi-node scaling.
* **Affected Files:** `backend/src/config/redis.ts`, `backend/src/services/realtimeService.ts`, `backend/src/middlewares/rateLimiter.ts`.
* **Testing Required:** Redis connection test, multi-subscriber SSE broadcast test.

---

### Phase 8: Notification & Background Job Processing
* **Objective:** Ensure non-blocking, reliable delivery for SMS, email, and push alerts.
* **Key Tasks:**
  1. Decouple synchronous email dispatch from booking and payment request threads.
  2. Introduce lightweight job queue for transactional emails (booking confirmations, OTPs, invoices).
  3. Add retry policies with exponential backoff for failed SMTP dispatches.
* **Affected Files:** `backend/src/services/emailService.ts`, `backend/src/services/notificationService.ts`.
* **Testing Required:** Notification delivery mock tests.

---

### Phase 9: AI, Nova & RAG Modularization
* **Objective:** Decompose the 84 KB monolithic `ragService.ts` and consolidate duplicate knowledge files.
* **Key Tasks:**
  1. Decompose `ragService.ts` into pipeline stages: `IntentClassifier`, `GuardrailValidator`, `VectorRetriever`, `ResponseFormatter`.
  2. Delete duplicate `mobile/src/services/chatbotKnowledge.ts` and `web/src/components/chatbot/chatbotKnowledge.ts`; fetch dynamic FAQs from backend API.
  3. Ensure all tool execution actions in `toolRegistry.ts` enforce user authentication and role verification.
* **Affected Files:** `backend/src/services/ragService.ts`, `backend/src/services/toolRegistry.ts`, `web/src/components/chatbot/*`, `mobile/src/services/*`.
* **Testing Required:** RAG Golden Evaluation Suite (`tests/rag_evaluation.test.ts`).

---

### Phase 10: UI/UX & CSS Architecture
* **Objective:** Modularize large stylesheets and optimize design consistency.
* **Key Tasks:**
  1. Break `web/src/styles/design-system.css` (121 KB) into modular files: `tokens.css`, `landing.css`, `customer.css`, `provider.css`, `admin.css`.
  2. Maintain unified container rules established in current sprint.
  3. Ensure dark mode parity across all modals and tables.
* **Affected Files:** `web/src/styles/*`.
* **Testing Required:** Web build verification (`npm run build`), visual layout checks.

---

### Phase 11: Database & Query Performance Optimization
* **Objective:** Eliminate in-memory JavaScript joins and optimize indexes.
* **Key Tasks:**
  1. Replace manual Mongoose query chaining in `PaymentService.getTransactions` with MongoDB `$lookup` aggregation pipelines.
  2. Add TTL index on `AuditLogModel` to prevent unbounded collection growth.
  3. Validate compound index usage across all frequent search queries.
* **Affected Files:** `backend/src/services/paymentService.ts`, `backend/src/models/AuditLog.ts`.
* **Testing Required:** Query performance benchmark tests.

---

### Phase 12: Mobile Architecture Modernization
* **Objective:** Transition mobile navigation to scalable React Navigation without rewriting screens.
* **Key Tasks:**
  1. Install and configure `@react-navigation/native` and `@react-navigation/bottom-tabs`.
  2. Decompose 64.5 KB `CustomerHomeScreen.tsx` into modular sub-components.
  3. Retain existing screen components and design styling.
* **Affected Files:** `mobile/App.tsx`, `mobile/src/screens/*`.
* **Testing Required:** Expo start verification (`npm run start`).

---

### Phase 13: Comprehensive Playwright Coverage
* **Objective:** Expand end-to-end browser test automation across all critical flows.
* **Key Tasks:**
  1. Implement Customer Booking & Payment E2E flow (`e2e/customer-booking.spec.ts`).
  2. Implement Provider Job Acceptance & Completion OTP flow (`e2e/provider-workflow.spec.ts`).
  3. Implement Admin KYC Verification & Catalog management flow (`e2e/admin-ops.spec.ts`).
  4. Implement Nova AI Chatbot bilingual interaction flow (`e2e/nova-chatbot.spec.ts`).
* **Affected Files:** `web/e2e/*`.
* **Testing Required:** Playwright test run (`npm run test:e2e`).

---

### Phase 14: CI/CD & Deployment Pipeline
* **Objective:** Automate security scans, E2E tests, and production releases.
* **Key Tasks:**
  1. Update `.github/workflows/ci.yml` to include Playwright E2E execution with headless Chromium.
  2. Add automated secret scanning and vulnerability auditing (`npm audit`).
  3. Add container build and deployment verification stages.
* **Affected Files:** `.github/workflows/ci.yml`.
* **Testing Required:** GitHub Actions workflow validation.

---

### Phase 15: Final Production Readiness & VAPT Sign-Off
* **Objective:** Conduct rigorous security penetration testing and production certification.
* **Key Tasks:**
  1. Execute automated VAPT vulnerability scans (OWASP Top 10, IDOR, injection defenses).
  2. Verify all rate limiters, CORS policies, Helmet headers, and PII redaction rules.
  3. Production load testing and final regression sign-off.
* **Affected Files:** Full platform.
* **Testing Required:** Complete test suites across Web, Backend, and Mobile.
