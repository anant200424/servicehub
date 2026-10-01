# ServiceHub Enterprise Backend Architecture Specification

## 1. Architectural Overview

ServiceHub is structured according to **Clean Architecture** and **Domain-Driven Design (DDD)** principles, separating business logic, persistence layers, and transport mechanisms.

```
                ┌───────────────────────────────────────────────┐
                │          HTTP Clients / Mobile Apps           │
                └───────────────────────┬───────────────────────┘
                                        │ (HTTPS / JSON API)
                ┌───────────────────────▼───────────────────────┐
                │              Express.js App Layer             │
                │   (Helmet, CORS, Rate Limiters, CookieParser) │
                └───────────────────────┬───────────────────────┘
                                        │
                ┌───────────────────────▼───────────────────────┐
                │             Router & Middlewares              │
                │      (Authentication, RBAC, Zod Validation)   │
                └───────────────────────┬───────────────────────┘
                                        │
                ┌───────────────────────▼───────────────────────┐
                │                 Controllers                   │
                │       (Request Unpacking, DTO Mapping)        │
                └───────────────────────┬───────────────────────┘
                                        │
                ┌───────────────────────▼───────────────────────┐
                │               Domain Services                 │
                │   (AuthService, BookingService, PaymentService│
                │    ProviderService, CatalogService, Audit)    │
                └───────────────────────┬───────────────────────┘
                                        │
                ┌───────────────────────▼───────────────────────┐
                │              Data Access Layer                │
                │      (Mongoose ODM Schemas & Indexes)         │
                └───────────────────────┬───────────────────────┘
                                        │
                ┌───────────────────────▼───────────────────────┐
                │         MongoDB 7.0 Persistent Engine         │
                │     (Port 27017 / ServiceHub Database)        │
                └───────────────────────────────────────────────┘
```

---

## 2. Database & Data Models

### 2.1 Persistent Storage Engine
- **Engine**: MongoDB 7.0 Daemon running on standard port `27017`.
- **Database Name**: `servicehub`.
- **Storage Location**: `c:\Users\Admin\Desktop\service\backend\data\db`.
- **Connection URI**: `mongodb://127.0.0.1:27017/servicehub`.

### 2.2 Core Collections (14 Total)

| Collection | Schema Purpose | Critical Indexes |
| :--- | :--- | :--- |
| `users` | User credentials, roles, profiles, verification state | `email (unique)`, `phone (unique)`, `role` |
| `providers` | Specialist business profiles, KYC status, ratings | `userId (unique)`, `approvalStatus`, `city` |
| `categories` | Top-level service categories | `slug (unique)`, `sortOrder` |
| `services` | Specific bookable service catalog items | `slug (unique)`, `categoryId`, `isActive` |
| `providerservices`| Specialist-service mapping & custom pricing | `providerId + serviceId (compound unique)` |
| `availabilities` | Specialist weekly working hours & slot definitions | `providerId + dayOfWeek` |
| `addresses` | Customer service addresses & coordinates | `customerId + isDefault` |
| `bookings` | Customer service bookings & lifecycle states | `customerId`, `providerId`, `scheduledDate + status` |
| `bookingstatushistories` | Immutable audit trail of booking state changes | `bookingId + createdAt` |
| `payments` | High-level booking payment status & gateway meta | `bookingId (unique)`, `status` |
| `paymenttransactions` | Authoritative immutable financial audit entries | `transactionId (unique)`, `providerId`, `status` |
| `reviews` | Customer feedback, star ratings, and comments | `bookingId (unique)`, `providerId` |
| `notifications` | In-app user notifications & alerts | `userId + isRead`, `createdAt` |
| `auditlogs` | Platform-wide security and mutation audit records | `actorId`, `resourceType`, `createdAt` |

---

## 3. Booking Lifecycle State Machine

Bookings follow a strictly enforced, authoritative state machine managed by `BookingService`:

```
               [ PENDING ] 
                    │
            ┌───────┴───────┐
            │               │
     (Specialist Accept)  (Customer / Specialist Reject)
            │               │
            ▼               ▼
      [ ACCEPTED ]     [ CANCELLED ]
            │
      (Specialist En Route)
            │
            ▼
     [ IN_PROGRESS ]
            │
      (Completion OTP Verified)
            │
            ▼
      [ COMPLETED ]
```

### Transition Enforcement Rules:
1. `PENDING` -> `ACCEPTED` or `CANCELLED`.
2. `ACCEPTED` -> `IN_PROGRESS` or `CANCELLED`.
3. `IN_PROGRESS` -> `COMPLETED` (requires valid completion OTP match).
4. Direct transitions from `PENDING` to `COMPLETED` are blocked with `400 Bad Request`.
5. Once `COMPLETED` or `CANCELLED`, a booking cannot be reopened.

---

## 4. Financial & Payment Ledger Architecture

### 4.1 Payment Lifecycle
1. **Order Creation (`POST /payments/create-order`)**:
   - Backend calculates authoritative price from catalog.
   - Creates a pending Razorpay order and a pending `Payment` record linked to the booking.
2. **Signature Verification (`POST /payments/verify`)**:
   - Validates cryptographic HMAC-SHA256 signature against `orderId + "|" + paymentId`.
   - Transitions `Payment` status to `PAID`.
   - Creates an immutable `PaymentTransaction` record:
     - `amount`: Total gross paid by customer.
     - `platformFee`: 10% platform fee.
     - `netAmount`: 90% specialist payout.
   - Transitions associated booking from `PENDING` to `ACCEPTED`.

### 4.2 Multi-Persona Financial Auditing
- **Customer View**: Returns all completed receipts with downloadable tax invoices.
- **Provider View**: Displays gross booking value, platform commission deduction, net partner balance, and dispatched payout batches.
- **Admin View**: Unified platform financial ledger aggregating gross platform GMV, gateway sync health, and complete transaction histories.

---

## 5. API Response Envelope

All API endpoints return a standardized, uniform response envelope:

```typescript
// Successful Response
{
  "success": true,
  "data": { ... },
  "message": "Human-readable status summary",
  "meta": { "page": 1, "limit": 20, "total": 100 }
}

// Error Response
{
  "success": false,
  "error": {
    "code": "ERROR_CODE_ENUM",
    "message": "Descriptive error message",
    "fields": { "email": "Invalid format" }
  }
}
```
