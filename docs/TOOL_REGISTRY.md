# ServiceHub Tool Registry & Risk Classification

## 1. Overview

The Tool Registry is the single point of truth through which the AI Agent interacts with ServiceHub business logic and databases. The LLM has zero direct database access, zero shell execution rights, and zero arbitrary JavaScript execution capabilities.

---

## 2. Risk Classification Levels

| Risk Level | Description | Confirmation Required | Execution Policy |
|---|---|:---:|---|
| `READ` | Read-only information queries (catalog, availability, profile) | No | Autonomous execution |
| `LOW_RISK_WRITE` | Minor state updates (e.g. updating phone number, preferences) | No | Autonomous execution |
| `CONFIRMATION_REQUIRED` | High-impact actions affecting resources or schedules (bookings, cancellations) | **Yes** | Generates action token & `ConfirmationCard`; waits for user click |
| `HIGH_RISK` | Financial transactions, escrow order creation, credential changes | **Yes** | Server-side validation, dedicated checkout modal, HMAC signatures |

---

## 3. Registered Production Tools

### 1. `getCurrentUser`
- **Risk**: `READ` | **Auth Required**: No (Auth-aware)
- Returns authentication state and user profile for authenticated sessions.

### 2. `searchServices`
- **Risk**: `READ` | **Auth Required**: No
- Searches catalog by query string, category slug, and sort criteria with automatic fallback.

### 3. `getServiceDetails`
- **Risk**: `READ` | **Auth Required**: No
- Retrieves complete pricing, duration, description, and assigned category for a service.

### 4. `searchProviders`
- **Risk**: `READ` | **Auth Required**: No
- Searches verified providers filtered by city, minimum rating, and service category.

### 5. `checkAvailability`
- **Risk**: `READ` | **Auth Required**: No
- Queries `ProviderService.getProviderAvailability` for open hourly time slots on a specific date.

### 6. `getMyBookings`
- **Risk**: `READ` | **Auth Required**: **Yes**
- Retrieves bookings strictly scoped to `context.userId`. Cross-tenant querying is impossible.

### 7. `getBooking`
- **Risk**: `READ` | **Auth Required**: **Yes**
- Retrieves full booking details with strict object-level ownership verification.

### 8. `createBooking`
- **Risk**: `CONFIRMATION_REQUIRED` | **Auth Required**: **Yes**
- **Unconfirmed**: Generates pending action token (`act_...`) and price breakdown `ConfirmationCard`.
- **Confirmed**: Executes `BookingService.createBooking`, calculates authoritative total, assigns 4-digit completion OTP, and returns `BookingCard`.

### 9. `cancelBooking`
- **Risk**: `CONFIRMATION_REQUIRED` | **Auth Required**: **Yes**
- Verifies customer ownership. Generates confirmation card. On confirmation, cancels booking and initiates escrow refund.

### 10. `createPaymentOrder`
- **Risk**: `HIGH_RISK` | **Auth Required**: **Yes**
- Invokes `PaymentService.createOrder` to initialize a Razorpay order. Returns `PaymentCard`.

### 11. `searchKnowledge`
- **Risk**: `READ` | **Auth Required**: No
- Embeds query and searches Qdrant collection with score threshold filtering.
