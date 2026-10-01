# ServiceHub Enterprise Architecture & Remediation Master Prompt

> **Purpose:** This prompt is an authoritative, end-to-end specification designed for Principal Engineers, Senior Architects, and Coding Agents to systematically upgrade the **ServiceHub Platform** into a Fortune-500 grade, audit-ready, scalable enterprise product.
> **Constraint:** Preserves 100% of existing functional features (Customer/Provider/Admin flows, real-time booking, payments, KYC verification, bilingual English/Hindi, dark theme, and RAG AI assistant) with zero regression.

---

## 🏛️ PART 1: Architectural Decomposition & Maintainability

### 1.1 Deconstructing God-Components (Max 350 LOC per file)
Currently, primary frontend pages exceed 4,000–9,000 lines. Refactor them using **Feature-Sliced Design (FSD)**:
- **`CustomerDashboardPage.tsx` (9,191 LOC)** ➔ Extract into:
  - `features/customer/components/CustomerHeader.tsx` (User greeting, role badges, notification triggers)
  - `features/customer/components/BookingsTable.tsx` (Active, upcoming, and past bookings with pagination and status chips)
  - `features/customer/components/CustomerStatsGrid.tsx` (KPI metrics cards with responsive SVG analytics)
  - `features/customer/components/CustomerSettingsModal.tsx` (Profile editing, password change, address management)
  - `features/customer/hooks/useCustomerDashboard.ts` (Data fetching, active booking polling, and state management)
- **`AdminDashboardPage.tsx` (8,911 LOC)** ➔ Extract into:
  - `features/admin/components/PlatformMetricsOverview.tsx`
  - `features/admin/components/ProviderApprovalQueue.tsx`
  - `features/admin/components/DisputeResolutionCenter.tsx`
  - `features/admin/components/FinancialLedgerView.tsx`
- **`ProviderDashboardPage.tsx` (4,859 LOC)** ➔ Extract into:
  - `features/provider/components/JobRequestsInbox.tsx`
  - `features/provider/components/EarningsBreakdown.tsx`
  - `features/provider/components/AvailabilityScheduleGrid.tsx`
- **`ChatbotWidget.tsx` (4,285 LOC)** ➔ Extract into:
  - `features/chat/components/ChatHeader.tsx`, `ChatMessageList.tsx`, `ChatVoiceControls.tsx`, `ChatToolExecutionBadge.tsx`

---

## 🔒 PART 2: Zero-Trust Security & OWASP ASVS Level 2 Hardening

1. **Authentication & Token Storage:**
   - Migrate JWT refresh tokens from browser `localStorage` to **`HttpOnly; Secure; SameSite=Strict`** cookies to prevent XSS-driven token theft.
   - Enforce cryptographically secure token rotation on every refresh request.
2. **Object-Level Authorization (IDOR Defense):**
   - Ensure every single database mutation and retrieval strictly verifies `userId === booking.customerId || userId === booking.providerId || user.role === 'ADMIN'`.
3. **Idempotency Keys on Payment & State Transitions:**
   - Require an `Idempotency-Key` HTTP header for `/api/v1/payments/razorpay/create-order` and `/api/v1/bookings` to prevent double-charges or double-bookings under network retries.
4. **Distributed Rate Limiting:**
   - Update `express-rate-limit` to support Redis store backing (`rate-limit-redis`) in production clusters.
5. **Financial Precision:**
   - Refactor all monetary calculations from floating-point decimals to **integer paise** (e.g., `amountInPaise: 49900` instead of `amount: 499.00`).

---

## 🧪 PART 3: Automated Testing & Verification Framework

1. **Backend Integration Testing (In-Memory Isolation):**
   - Retain 100% test isolation using `mongodb-memory-server` in `backend/tests/integration.test.ts`. Tests must execute completely offline in under 5 seconds without touching remote production/staging clusters.
2. **Frontend Unit & Component Testing:**
   - Expand `web/tests/validation.test.ts` to include React component testing using `@testing-library/react` and Vitest:
     - Form input validations and error messaging.
     - Role-based route guard behavior.
     - Bilingual translation fallback checks.
3. **End-to-End (E2E) Journey Verification:**
   - Implement Playwright tests verifying the 3 core platform user journeys:
     1. Customer Registration ➔ Service Search ➔ Booking ➔ Razorpay Payment.
     2. Provider Registration ➔ Document Upload (KYC) ➔ Admin Approval.
     3. Service Execution ➔ Status Update to Completed ➔ Customer Review Rating Submission.

---

## 🧠 PART 4: Production AI, LLM & RAG Hardening

1. **Adversarial Jailbreak & Injection Defense:**
   - Implement an automated prompt sanitizer layer before query embedding to neutralize indirect prompt injection attacks.
2. **Golden Evaluation Dataset:**
   - Establish `backend/tests/ai/golden_dataset.json` with 25 curated benchmark questions (including service catalog queries, edge-case policy questions, and adversarial inputs) with scoring for retrieval recall@k and answer groundedness.
3. **Cross-Tenant Vector Isolation:**
   - In `qdrantService.ts`, enforce strict payload filter tagging (`tenantId`, `accessRole`) on every vector retrieval query.

---

## ⚙️ PART 5: Containerization, CI/CD & Operations

1. **Docker Multi-Stage Deployments:**
   - Maintain production `Dockerfile` in `backend` (Node 22 LTS Alpine with non-root user).
   - Maintain production `Dockerfile` in `web` (Nginx Alpine reverse proxy with gzip and security headers).
   - Run complete local stack via `docker-compose up -d` (Backend, Web, MongoDB, Qdrant).
2. **GitHub Actions CI Pipeline:**
   - Run `.github/workflows/ci.yml` on every Pull Request to enforce:
     - Backend & Frontend TypeScript build compilation (`npm run build`).
     - Backend & Frontend test suite passing (`npm test`).
     - Zero unencrypted secrets committed.

---

## 📋 Non-Negotiable Operational Rules
- **Rule 1 (Zero Feature Regression):** Do not break or alter the UI look, responsiveness, bilingual translation, or current working flows.
- **Rule 2 (Preserve Mobile Tunneling):** Keep `cloudflared.exe` ignored in git (`.gitignore`), but preserve its functionality in `start_mobile.bat` for local mobile testing.
- **Rule 3 (Document Everything):** Keep OpenAPI 3.0 specs updated at `/api-docs` whenever endpoints change.
