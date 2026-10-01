# ServiceHub Enterprise Security Architecture & Policies

## 1. Executive Summary

ServiceHub is engineered to meet enterprise banking, consumer data protection, and OWASP Top 10 standards. This document details the security architecture, cryptographic implementations, authentication and authorization controls, data protection mechanisms, and operational defense systems implemented across the platform.

---

## 2. Authentication Architecture

### 2.1 Dual-Token Authentication Flow (JWT)
- **Access Tokens**: Short-lived (15 minutes), signed with `HS256` using `ACCESS_TOKEN_SECRET` (256-bit entropy). Delivered via HttpOnly, Secure, SameSite=Lax cookies for web clients and Authorization Bearer headers for mobile clients.
- **Refresh Tokens**: Long-lived (7 days), signed with `REFRESH_TOKEN_SECRET`. Only a cryptographic hash (`SHA-256`) of the refresh token is stored in the database (`sessions` collection).
- **Token Rotation & Revocation**:
  - Each token refresh invalidates the previous refresh token and issues a new token pair.
  - Replay attacks are detected if an expired or previously revoked refresh token is presented, triggering instant revocation of all active sessions for that user.
  - Logging out immediately marks the session as `isValid: false` and purges the client cookies.

### 2.2 Password Security & Cryptographic Hashing
- **Algorithm**: `bcrypt` with a minimum cost work factor of **12**.
- **Entropy & Policy**: Minimum 8 characters, requiring at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special symbol.
- **Zero Plaintext Storage**: Plaintext passwords are never logged, never cached, and never serialized in JSON responses (`+passwordHash` explicitly omitted from Mongoose queries by default).

### 2.3 Registration & OTP Verification Flow
- **Two-Phase Zero-Leakage Registration**:
  1. `POST /api/v1/auth/register-send-otp`: Sanitizes user details, hashes prospective password, generates a cryptographically random 6-digit OTP, stores an OTP hash in `otpverifications` with a 10-minute TTL, and dispatches via SMTP and SMS.
  2. `POST /api/v1/auth/register-verify-otp`: Validates the OTP against the hash using constant-time comparison, enforces a 5-attempt rate limit, and only persists the user into `users` upon successful verification.

---

## 3. Authorization & Role-Based Access Control (RBAC)

### 3.1 Role Hierarchy Matrix

| Capability / Resource | CUSTOMER | PROVIDER | ADMIN | SUPER_ADMIN |
| :--- | :---: | :---: | :---: | :---: |
| Browse Services & Catalog | ✅ | ✅ | ✅ | ✅ |
| Create Booking & Initiate Payment | ✅ | ❌ | ❌ | ❌ |
| View Own Bookings & Receipts | ✅ | ❌ | ❌ | ❌ |
| Accept / Update Assigned Bookings | ❌ | ✅ | ❌ | ❌ |
| Manage Specialist Profile & Services | ❌ | ✅ | ❌ | ❌ |
| View Personal Earnings & Payouts | ❌ | ✅ | ❌ | ❌ |
| Manage Platform Catalog & Categories | ❌ | ❌ | ✅ | ✅ |
| Approve / Suspend Providers & Users | ❌ | ❌ | ✅ | ✅ |
| View Platform Financial Audit Ledger | ❌ | ❌ | ✅ | ✅ |
| System Configuration & Master Key Management | ❌ | ❌ | ❌ | ✅ |

### 3.2 Portal Role Enforcement
- Login requests enforce portal context (`expectedRole`).
- Attempting to access the **Enterprise Admin Console** with a customer or provider account is rejected with `403 Forbidden` (`Access denied: This account does not possess Administrator privileges`).
- Attempting to access the **Specialist Portal** with a customer account is rejected with `403 Forbidden` (`Access denied: This account is not registered as a Specialist / Service Provider`).

### 3.3 Broken Object-Level Authorization (BOLA / IDOR) Defense
- Every query accessing customer bookings, addresses, or profile documents strictly checks:
  `filter: { _id: resourceId, customerId: req.user.id }` (or specialist `providerId`).
- Users cannot enumerate, inspect, or modify another user's bookings, payments, or personal data by altering IDs in URLs or request payloads.

---

## 4. Payment Gateway Security & Financial Integrity

### 4.1 Server-Authoritative Pricing
- **Zero Client-Side Trust**: The frontend cannot dictate prices, discounts, or fee breakdowns.
- The backend recalculates item base prices, duration add-ons, platform commission (10%), and applicable taxes directly from MongoDB catalog records before creating an order.

### 4.2 Cryptographic HMAC-SHA256 Signature Verification
- Payment captures require:
  `generatedSignature = HMAC_SHA256(orderId + "|" + paymentId, PAYMENT_KEY_SECRET)`
- Verification uses `crypto.timingSafeEqual` to eliminate timing attack vectors.
- Arbitrary client signatures or length-only fallbacks are strictly barred in production.

### 4.3 Payment Idempotency & Replay Protection
- Submitting the same `paymentId` multiple times is handled idempotently: the backend detects existing captures in `paymenttransactions`, returning the verified receipt without duplicating ledger balances or bookings.

---

## 5. Network & Application Defenses

### 5.1 Enterprise Rate Limiting
- **Authentication**: Max 10 requests per 15 minutes (`authLimiter`).
- **OTP Generation**: Max 5 requests per 10 minutes (`otpLimiter`).
- **Payment Verifications**: Max 30 attempts per 15 minutes (`paymentLimiter`).
- **Standard API Endpoints**: Max 300 requests per 15 minutes per IP.

### 5.2 Header Security (Helmet)
- `Content-Security-Policy`: Default restrictive policies for scripts and styles.
- `X-Frame-Options: DENY`: Complete clickjacking protection.
- `X-Content-Type-Options: nosniff`: Prevents MIME-sniffing exploits.
- `Strict-Transport-Security (HSTS)`: Enforces HTTPS communication in production.

### 5.3 Audit Logging
- Every sensitive action (`LOGIN_SUCCESS`, `LOGIN_FAILED`, `BOOKING_CREATED`, `STATUS_CHANGED`, `PAYMENT_CAPTURED`, `PROVIDER_APPROVED`) produces an immutable record in `auditlogs` containing actor ID, role, resource type, IP address, user-agent, timestamp, and metadata diff.
