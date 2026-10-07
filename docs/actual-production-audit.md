# ServiceHub Actual Production Audit & Gap Matrix

> **Audit Date:** October 2026  
> **Repository:** ServiceHub Enterprise Platform  
> **Scope:** Full Codebase Inspection (`backend/`, `web/`, `mobile/`, `docs/`, `scripts/`, `.github/`)  
> **Audit Type:** Read-Only Static Analysis & Behavioral Verification  

---

## 1. Actual Project Inventory

### A. Web Application (`web/`)
* **Routing & Layout:**
  * Router: Custom hash-based single-page router in [`web/src/App.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/App.tsx) (385 lines, no `react-router-dom`).
  * Layouts: [`Navbar.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/components/layout/Navbar.tsx), [`Footer.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/components/layout/Footer.tsx), [`NavbarProfileMenu.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/components/layout/NavbarProfileMenu.tsx), [`NavbarLanguagePopover.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/components/layout/NavbarLanguagePopover.tsx).
* **Pages:**
  * Public: [`LandingPage.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/pages/public/LandingPage.tsx), [`ServiceCatalogPage.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/pages/public/ServiceCatalogPage.tsx), [`ServiceDetailPage.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/pages/public/ServiceDetailPage.tsx).
  * Auth: [`LoginPage.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/pages/auth/LoginPage.tsx), [`RegisterPage.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/pages/auth/RegisterPage.tsx).
  * Customer: [`CustomerDashboardPage.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/pages/customer/CustomerDashboardPage.tsx), [`BookingFlowPage.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/pages/customer/BookingFlowPage.tsx), [`MyBookingsPage.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/pages/customer/MyBookingsPage.tsx), [`SavedAddressesPage.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/pages/customer/SavedAddressesPage.tsx), [`NotificationsPage.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/pages/customer/NotificationsPage.tsx).
  * Provider: [`ProviderDashboardPage.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/pages/provider/ProviderDashboardPage.tsx).
  * Admin: [`AdminDashboardPage.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/pages/admin/AdminDashboardPage.tsx).
* **Components:**
  * Chatbot (Nova): [`ChatbotWidget.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/components/chatbot/ChatbotWidget.tsx), [`ChatbotHeader.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/components/chatbot/ChatbotHeader.tsx), [`ChatbotMessagesList.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/components/chatbot/ChatbotMessagesList.tsx), [`ChatbotCardRenderer.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/components/chatbot/ChatbotCardRenderer.tsx), [`ChatbotDrawerSheet.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/components/chatbot/ChatbotDrawerSheet.tsx).
  * Customer Tabs: `CustomerBookingsTab.tsx`, `CustomerMessagesTab.tsx`, `CustomerSettingsTab.tsx`, `CustomerFavoritesTab.tsx`, `CustomerNotificationsTab.tsx`, `CustomerProfileTab.tsx`.
  * Provider Tabs: `ProviderJobsTab.tsx`, `ProviderEarningsTab.tsx`, `ProviderCalendarTab.tsx`, `ProviderServicesTab.tsx`, `ProviderReviewsTab.tsx`, `ProviderProfileTab.tsx`, `ProviderSettingsTab.tsx`, `ProviderShowcaseTab.tsx`.
  * Admin Tabs: `AdminMetricsTab.tsx`, `AdminBookingsTab.tsx`, `AdminUsersTab.tsx`, `AdminProvidersTab.tsx`, `AdminCatalogTab.tsx`, `AdminAuditTab.tsx`, `AdminTransactionsTab.tsx`, `AdminSettingsTab.tsx`, `AdminKnowledgeBaseSection.tsx`, `AdminKycSection.tsx`.
  * Common: `DataTable.tsx`, `DataGrid.tsx`, `ServiceCard.tsx`, `HeaderSearch.tsx`, `HelpSupportModal.tsx`, `InvoiceDownloadMenu.tsx`, `ErrorBoundary.tsx`.
* **State / Contexts / Hooks:**
  * Contexts: [`AuthContext.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/context/AuthContext.tsx), [`ThemeLanguageContext.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/context/ThemeLanguageContext.tsx), [`ToastContext.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/components/common/ToastContext.tsx).
  * Hooks: `useChatbotPipeline.ts`, `useChatbotVoice.ts`, `useKeyboardNavigation.ts`.
  * API / Services: `apiClient.ts`, `validation.ts`.

---

### B. Backend Application (`backend/`)
* **Entry & Config:** [`src/server.ts`](file:///c:/Users/Admin/Desktop/service/backend/src/server.ts), [`src/app.ts`](file:///c:/Users/Admin/Desktop/service/backend/src/app.ts), [`src/config/env.ts`](file:///c:/Users/Admin/Desktop/service/backend/src/config/env.ts), [`src/config/db.ts`](file:///c:/Users/Admin/Desktop/service/backend/src/config/db.ts).
* **Routes (`src/routes/`):**
  * `authRoutes.ts`, `userRoutes.ts`, `bookingRoutes.ts`, `providerRoutes.ts`, `catalogRoutes.ts`, `paymentRoutes.ts`, `chatRoutes.ts`, `knowledgeRoutes.ts`, `notificationRoutes.ts`, `reviewRoutes.ts`, `auditLogRoutes.ts`, `newsletterRoutes.ts`, `adminRoutes.ts`.
* **Controllers (`src/controllers/`):**
  * `authController.ts`, `userController.ts`, `bookingController.ts`, `providerController.ts`, `catalogController.ts`, `paymentController.ts`, `chatController.ts`, `knowledgeController.ts`, `notificationController.ts`, `reviewController.ts`, `auditLogController.ts`, `newsletterController.ts`, `adminController.ts`.
* **Services (`src/services/`):**
  * Core Business: `authService.ts`, `bookingService.ts`, `paymentService.ts`, `providerService.ts`, `catalogService.ts`, `kycService.ts`, `providerEligibilityService.ts`, `reviewService.ts`, `notificationService.ts`, `auditService.ts`, `emailService.ts`, `smsService.ts`.
  * AI & Intelligence: `ragService.ts`, `qdrantService.ts`, `llmService.ts`, `embeddingService.ts`, `faqService.ts`, `guardrailService.ts`, `piiRedactionService.ts`, `rerankerService.ts`, `agentService.ts`, `toolRegistry.ts`, `confirmationService.ts`, `chunkingService.ts`, `documentParserService.ts`.
  * Realtime: `realtimeService.ts` (SSE Map).
* **Models (`src/models/` - 25 Models):**
  * `User.ts`, `Session.ts`, `Role.ts`, `Booking.ts`, `BookingStatusHistory.ts`, `Service.ts`, `Category.ts`, `Provider.ts`, `ProviderService.ts`, `Availability.ts`, `Address.ts`, `Payment.ts`, `PaymentTransaction.ts`, `KycDocument.ts`, `Review.ts`, `Notification.ts`, `AuditLog.ts`, `ChatMessage.ts`, `Conversation.ts`, `ChatCache.ts`, `FAQ.ts`, `KnowledgeDocument.ts`, `NewsletterSubscriber.ts`, `OtpVerification.ts`.
* **Middleware (`src/middlewares/`):**
  * `authenticate.ts`, `authorizeRoles.ts`, `rateLimiter.ts`, `validate.ts`, `errorHandler.ts`.

---

### C. Mobile Application (`mobile/`)
* **Architecture:** React Native with Expo SDK 52.
* **Root Navigation:** Single monolithic state in [`mobile/App.tsx`](file:///c:/Users/Admin/Desktop/service/mobile/App.tsx) (`currentTab = 'HOME' | 'BOOKINGS' | 'ACCOUNT'`).
* **Screens:**
  * `CustomerHomeScreen.tsx` (64.5 KB monolithic screen)
  * `CustomerBookingsScreen.tsx` (18.7 KB)
  * `ProviderJobsScreen.tsx` (15.7 KB)
  * `LoginScreen.tsx` (8.8 KB)
  * `RegisterScreen.tsx` (13.1 KB)
* **Components & Services:**
  * Components: `MobileChatbotModal.tsx`, `MobileRazorpayModal.tsx`, `MobileTrackingSheet.tsx`, `Badge.tsx`, `Button.tsx`, `ShimmerPlaceholder.tsx`.
  * Services: `apiClient.ts`, `secureStore.ts`, `chatbotKnowledge.ts` (duplicate), `chatbotNovaPipeline.ts`.

---

## 2. Documentation vs Actual Code Discrepancies

| Architectural Claim in Docs | Documented Claim | Actual Code Reality | Verdict |
| :--- | :--- | :--- | :--- |
| **Repository Layer** | Claims explicit Repository Pattern isolating Mongoose (`BookingRepository`, `UserRepository`). | Services directly call Mongoose models (`BookingModel.findById()`, `PaymentModel.create()`). No repository abstraction exists. | **INCORRECT** |
| **Distributed Redis Cache** | Claims Redis for token blacklisting, session state, RAG query caching, and rate limiting. | `REDIS_URL` is parsed in `env.ts` but never connected. Rate limiter uses in-memory Map; chat cache uses MongoDB `ChatCacheModel`. | **MISSING** |
| **Razorpay Gateway Integration** | Claims live Razorpay SDK order creation and cryptographic webhook processing. | Order creation generates mock string `order_${timestamp}` locally without calling Razorpay Orders API. Webhook only logs payload without updating booking state. | **PARTIAL** |
| **Realtime Architecture** | Claims WebSocket / Socket.io bidirectional connection for location tracking & chat. | Uses in-memory Server-Sent Events (SSE) via `RealtimeService.ts` (`text/event-stream`). No WebSockets used. | **PARTIAL** |
| **Playwright E2E Coverage** | Claims comprehensive automated E2E tests for Customer, Provider, Admin, and Chatbot. | Only 3 spec files exist (`auth.spec.ts`, `catalog.spec.ts`, `customer-dashboard.spec.ts`). 90% of business flows are unverified. | **OUTDATED / MISSING** |
| **CI/CD Pipeline** | Claims full automated build, test, and container deployment. | GitHub Actions `ci.yml` runs build and integration tests, but omits Playwright, security scans, and deployment steps. | **PARTIAL** |
| **Mobile Navigation** | Claims standard React Navigation stack/tab architecture. | Handled via manual conditional rendering in `mobile/App.tsx` using `useState`. | **INCORRECT** |

---

## 3. Giant Files Inventory (> 20 KB)

| File Path | Size (KB) | Responsibility | Dependencies | Functions / Classes | Suggested Module Boundary |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [`web/src/styles/design-system.css`](file:///c:/Users/Admin/Desktop/service/web/src/styles/design-system.css) | **121.8 KB** | Global styles, component styles, dark mode, landing page styles. | CSS Variables | N/A (3,000+ lines CSS) | Split into `base.css`, `landing.css`, `portals.css`, `chatbot.css`. |
| [`backend/src/services/ragService.ts`](file:///c:/Users/Admin/Desktop/service/backend/src/services/ragService.ts) | **84.7 KB** | Monolithic RAG, NLP, Intent, FAQ matching, Ollama generation, card formatting. | Qdrant, Transformers, LLM, Mongoose, Guardrails | `RAGService` (1,684 lines) | Split into `RagPipeline`, `IntentClassifier`, `ResponseCardFormatter`. |
| [`mobile/src/screens/CustomerHomeScreen.tsx`](file:///c:/Users/Admin/Desktop/service/mobile/src/screens/CustomerHomeScreen.tsx) | **64.5 KB** | Full customer mobile dashboard: catalog, search, bookings, categories, addresses. | Expo, Lucide, API client, Razorpay modal | `CustomerHomeScreen` | Split into sub-components: `HomeBanner`, `ServiceCategoriesGrid`, `QuickBookingModal`. |
| [`backend/src/services/toolRegistry.ts`](file:///c:/Users/Admin/Desktop/service/backend/src/services/toolRegistry.ts) | **57.9 KB** | 18 AI agent tools with inline schemas, validation, execution, and confirmation. | Services, Models, Mongoose | 18 Tool definitions | Move each tool to `src/services/tools/<toolName>.ts`. |
| [`web/src/components/provider/tabs/ProviderSettingsTab.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/components/provider/tabs/ProviderSettingsTab.tsx) | **37.0 KB** | Provider business profile, bank details, payouts, KYC uploads, notifications. | React, Lucide, API Client | `ProviderSettingsTab` | Split into `ProviderBankForm`, `ProviderKycUploadCard`, `ProviderNotificationPreferences`. |
| [`web/src/components/provider/tabs/ProviderShowcaseTab.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/components/provider/tabs/ProviderShowcaseTab.tsx) | **35.6 KB** | Portfolio photos, project showcase, customer testimonials. | React, Lucide, API Client | `ProviderShowcaseTab` | Split into `PortfolioGallery`, `ProjectUploadModal`. |
| [`web/src/locales/hi.ts`](file:///c:/Users/Admin/Desktop/service/web/src/locales/hi.ts) | **35.2 KB** | Hindi translation strings dictionary. | None | Object export | Split by domain: `hi/common.json`, `hi/portal.json`, `hi/chatbot.json`. |
| [`web/src/components/admin/AdminKnowledgeBaseSection.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/components/admin/AdminKnowledgeBaseSection.tsx) | **31.1 KB** | Admin RAG knowledge base management, document upload, reindexing. | React, Lucide, API Client | `AdminKnowledgeBaseSection` | Split into `DocumentTable`, `DocumentUploadZone`, `ReindexStatusModal`. |
| [`web/src/pages/provider/ProviderDashboardPage.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/pages/provider/ProviderDashboardPage.tsx) | **30.2 KB** | Provider portal layout, tabs switcher, real-time job alerts, live status toggle. | Tabs, Layout, API Client | `ProviderDashboardPage` | Extract tab routing into a ProviderLayout wrapper. |
| [`web/src/components/common/HelpSupportModal.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/components/common/HelpSupportModal.tsx) | **30.1 KB** | Modal for ticketing, customer support FAQ, grievance officer contacts. | React, Lucide | `HelpSupportModal` | Split into `SupportFaqAccordion`, `TicketSubmissionForm`. |

---

## 4. Duplication Audit

1. **Client-Side Knowledge Base Duplication:**
   * [`web/src/components/chatbot/chatbotKnowledge.ts`](file:///c:/Users/Admin/Desktop/service/web/src/components/chatbot/chatbotKnowledge.ts) (24.23 KB) is an **exact 1:1 duplicate** of [`mobile/src/services/chatbotKnowledge.ts`](file:///c:/Users/Admin/Desktop/service/mobile/src/services/chatbotKnowledge.ts) (24.23 KB).
   * Both duplicate the backend database FAQ models (`FAQ.ts` and `faqService.ts`).
2. **Duplicate Local NLP Pipelines:**
   * [`web/src/components/chatbot/useChatbotPipeline.ts`](file:///c:/Users/Admin/Desktop/service/web/src/components/chatbot/useChatbotPipeline.ts) and [`mobile/src/services/chatbotNovaPipeline.ts`](file:///c:/Users/Admin/Desktop/service/mobile/src/services/chatbotNovaPipeline.ts) duplicate local regex intent parsers and greeting detectors already present in `backend/src/utils/textNormalizer.ts`.
3. **Duplicate Route Guards:**
   * In [`web/src/App.tsx`](file:///c:/Users/Admin/Desktop/service/web/src/App.tsx), `if (!isAuthenticated || user?.role !== 'PROVIDER') return <LoginPage />` is copy-pasted across 14 individual switch cases instead of being handled by a single higher-order `ProtectedRoute` component.
4. **Duplicate Service Offerings Definition:**
   * Hardcoded services in [`web/src/data/customerServicesData.ts`](file:///c:/Users/Admin/Desktop/service/web/src/data/customerServicesData.ts) (12.9 KB) duplicate the MongoDB `Service` and `Category` models seeded in `backend/src/seeds/seed.ts`.

---

## 5. Production Gap Matrix (All 25 Categories)

| Category | Current Implementation | Actual Status | Risk Level | Recommended Change | Files Affected | Test Required | Priority |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Architecture** | Service-oriented Express + Mongoose with direct DB calls. | Functional | Medium | Add Clean Repository/Data-Access Layer to isolate database queries. | `backend/src/services/*` | Integration tests | P2 |
| **2. Code Quality** | Giant monolithic files in `ragService.ts`, `toolRegistry.ts`, `CustomerHomeScreen.tsx`. | Fragile | High | Modularize large classes and components into focused sub-modules. | `ragService.ts`, `toolRegistry.ts`, `App.tsx` | Unit tests | P2 |
| **3. Security** | Plaintext credentials in `.env`, insecure dev fallbacks for secrets. | Vulnerable | **Critical** | Remove `.env` secrets from git; enforce mandatory secrets in production. | `backend/.env`, `backend/src/config/env.ts` | Security env tests | **P0** |
| **4. Authentication** | JWT with 15m access / 7d refresh token, bcrypt hashing. | Functional | Medium | Hash reset tokens before storage in `User.ts`. | `User.ts`, `authService.ts` | Auth unit tests | P1 |
| **5. RBAC** | Role middleware checks `user.role` on routes. | Functional | Low | Centralize route protection in frontend `App.tsx` using `ProtectedRoute`. | `web/src/App.tsx` | RBAC integration | P2 |
| **6. Booking** | Authoritative pricing and slot index; no collision check on reschedule. | Buggy | **High** | Add double-booking verification during reschedule; handle `E11000` errors. | `bookingService.ts` | Concurrency booking tests | **P0** |
| **7. Provider** | Provider discovery and onboarding with approval status. | Functional | Medium | Separate provider profile completeness check from admin approval. | `providerService.ts` | Provider lifecycle test | P1 |
| **8. KYC** | Document upload, masked storage, verification badges. | Flawed | **High** | Decouple Admin Approval from KYC Verification; don't auto-verify unverified KYC on approval. | `kycService.ts` | KYC verification test | **P0** |
| **9. Location** | GeoJSON Point on Provider with 2dsphere indexing. | Functional | Low | Validate coordinate bounds on provider location updates. | `providerService.ts` | Location schema test | P2 |
| **10. Payment** | Cryptographic HMAC signature check; local mock order creation; signature bypass in dev. | Flawed | **Critical** | Integrate official Razorpay Orders API; disable dev signature bypass in non-dev environments. | `paymentService.ts` | Payment verification test | **P0** |
| **11. Notifications** | MongoDB Notifications with unread counters and SSE alerts. | Functional | Low | Add batching and scheduled delivery for transactional emails. | `notificationService.ts` | Notification test | P3 |
| **12. Realtime** | Server-Sent Events (SSE) map in memory. | Functional | Medium | Add Redis Pub/Sub backplane when scaling across multiple cluster nodes. | `realtimeService.ts` | SSE heartbeat test | P2 |
| **13. Redis** | `REDIS_URL` defined in config but unused. | Non-Existent | Medium | Introduce Redis client for distributed rate limiting and token revocation. | `env.ts`, `rateLimiter.ts` | Redis connection test | P2 |
| **14. AI** | Dual-track RAG + Agent with guardrails and PII redaction. | Functional | Medium | Decompose 84 KB `ragService.ts` into pipeline stages. | `ragService.ts` | Golden evaluation suite | P2 |
| **15. RAG** | Qdrant hybrid vector store with Jina reranking. | Functional | Low | Implement automatic vector cache eviction and background re-indexing. | `qdrantService.ts` | Vector search test | P2 |
| **16. Admin** | Metrics, Users, Providers, Catalog, KYC, and Audit tabs. | Functional | Low | Add date range filtering and CSV export on Transactions. | `AdminDashboardPage.tsx` | Admin integration | P2 |
| **17. Customer** | Dashboard, Bookings, Favorites, Addresses, Invoicing. | Functional | Low | Replace static service JSON with dynamic API cache. | `customerServicesData.ts` | Frontend validation test | P2 |
| **18. Mobile** | Expo React Native app with client-side state navigation. | Fragile | High | Migrate to `@react-navigation/native` Tabs and Stacks. | `mobile/App.tsx` | Mobile smoke test | P2 |
| **19. UI/UX** | Responsive Tailwind-free Vanilla CSS design system. | Functional | Low | Modularize `design-system.css` into domain-specific stylesheets. | `design-system.css` | Visual regression test | P3 |
| **20. Performance** | In-memory JS joins in `paymentService.ts` instead of aggregations. | Slow | Medium | Replace nested Mongoose queries with MongoDB `$lookup` aggregation pipelines. | `paymentService.ts` | Performance benchmarks | P1 |
| **21. Testing** | Node test runner with 31 backend and 11 frontend tests. | Incomplete | High | Add unexecuted tests (`agent.test.ts`, `security.test.ts`) to default test script. | `package.json` | Full test suite run | P1 |
| **22. Playwright** | Only 3 smoke test specs in `web/e2e/`. | Incomplete | High | Add Playwright tests for complete Customer Booking, Provider Job, and Admin Approval flows. | `web/e2e/*` | Playwright test run | P1 |
| **23. DevOps** | Dockerfiles for Backend, Web (Nginx), and Docker Compose. | Functional | Medium | Add healthcheck endpoints and non-root user execution in containers. | `Dockerfile`, `docker-compose.yml` | Container build test | P2 |
| **24. CI/CD** | GitHub Actions `ci.yml` builds and runs unit tests. | Partial | Medium | Add Playwright E2E step and Docker image scanning to CI pipeline. | `.github/workflows/ci.yml` | CI action test | P2 |
| **25. Documentation** | Extensive architectural markdown documents. | Partially Stale | Medium | Update docs to reflect SSE (not WebSockets) and direct Mongoose (not Repository pattern). | `docs/*` | Doc review | P3 |
