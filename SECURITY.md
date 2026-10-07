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

---

## 6. Secrets & Environment Configuration Policy (Phase 1A Hardening)

### 6.1 Environment Variable Matrix

| Variable | Classification | Environments | Description / Constraints |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | System | Dev, Test, Prod | Runtime environment (`development`, `test`, `production`). Defaults to `development`. |
| `PORT` | System | Dev, Test, Prod | Backend HTTP listening port. Defaults to `5000`. |
| `MONGODB_URI` | **Required** | Dev, Test, Prod | Database connection string. In production, localhost/127.0.0.1 is blocked, requires secure replica/Atlas URI. |
| `ACCESS_TOKEN_SECRET` / `JWT_SECRET` | **Required** | Dev, Test, Prod | Cryptographic signing key for short-lived access JWTs. Minimum 32 chars in production. Known weak defaults are rejected. |
| `REFRESH_TOKEN_SECRET` / `JWT_REFRESH_SECRET` | **Required** | Dev, Test, Prod | Cryptographic signing key for refresh tokens. Minimum 32 chars in production. Must differ from access token secret. |
| `PAYLOAD_ENCRYPTION_KEY` | Optional | Dev, Test, Prod | 256-bit key for client-to-server AES transit payload encryption. In dev, falls back to standard client key; production must provide 32+ char key. |
| `PAYMENT_KEY_ID` | Optional / Conditional | Dev, Test, Prod | Razorpay Key ID. If provided, `PAYMENT_KEY_SECRET` must also be supplied. Default placeholder keys are rejected in prod. |
| `PAYMENT_KEY_SECRET` | Optional / Conditional | Dev, Test, Prod | Razorpay HMAC Secret. Evaluated only if payment integration is active. Minimum 16 chars in prod. |
| `PAYMENT_WEBHOOK_SECRET` | Optional | Dev, Test, Prod | Secret for webhook signature verification. |
| `SMTP_HOST` | Optional / Conditional | Dev, Test, Prod | SMTP hostname. Required only if email notifications are enabled. |
| `SMTP_PORT` | Optional / Conditional | Dev, Test, Prod | SMTP server port (e.g. 587 or 465). |
| `SMTP_USER` | Optional / Conditional | Dev, Test, Prod | SMTP username/address. Required if SMTP host is specified. |
| `SMTP_PASSWORD` / `SMTP_PASS` | Optional / Conditional | Dev, Test, Prod | SMTP authentication password / App Password. |
| `REDIS_URL` | Optional | Dev, Test, Prod | Distributed caching / rate limiting store. If absent, fallback in-memory stores are safely utilized. |
| `QDRANT_URL` / `QDRANT_API_KEY` | Optional | Dev, Test, Prod | Vector database for RAG embeddings. RAG safely falls back to text search if unreachable. |
| `FAST2SMS_API_KEY` | Optional | Dev, Test, Prod | SMS OTP gateway key. If absent, OTPs are routed to email/console in development. |
| `JINA_API_KEY` | Optional | Dev, Test, Prod | Neural reranker API key. Optional fallback to lexical scoring. |

### 6.2 Production Startup Behavior (Fail-Fast)

When `NODE_ENV === "production"`, `validateEnv()` executes before any services, databases, or HTTP listeners bind:

1. **Mandatory Secrets Check**:
   - `MONGODB_URI`: Must be set and must not point to `localhost` or `127.0.0.1`.
   - `ACCESS_TOKEN_SECRET` / `JWT_SECRET`: Must be set and have >= 32 characters of entropy.
   - `REFRESH_TOKEN_SECRET` / `JWT_REFRESH_SECRET`: Must be set, have >= 32 characters, and cannot match the access token secret.
2. **Rejection of Insecure Fallbacks**:
   - The server inspects secrets against a blacklist of known insecure strings (`secret`, `dev_secret`, `test`, `password`, `changeme`, etc.). If detected, the application logs a fatal error and terminates immediately with `process.exit(1)`.
3. **Conditional Integration Validation**:
   - If payment is enabled via `PAYMENT_KEY_ID`, `PAYMENT_KEY_SECRET` is strictly verified.
   - If email is enabled via `SMTP_HOST` or `SMTP_USER`, `SMTP_PASSWORD` and `SMTP_FROM` are validated. Optional services never block boot unless partially configured in a broken state.
4. **Disabled Demo Seeding**:
   - Automatic seeding of demo credentials (`admin@servicehub.com`, etc.) is strictly disabled in production environments.
5. **Development & Testing Safety**:
   - In `development`, sensible defaults are permitted for rapid iteration with explicit warning logs.
   - In `test` environments, validation permits mocking without requiring production infrastructure.

### 6.3 Secret Rotation & Compromise Remediation

> [!WARNING]
> Removing or sanitizing credentials from local configuration files or current working trees does **NOT** invalidate previously generated or committed credentials. Real secrets exposed to version control or local environments must be revoked at their originating authority.

#### Manual Rotation Checklist
Administrators and DevOps personnel must manually rotate the following services:

1. **MongoDB Atlas**:
   - Log into MongoDB Atlas Console.
   - Under **Database Access**, create a new database user with strong random password or rotate existing user credentials.
   - Update connection URI in deployment secrets manager (AWS Secrets Manager / Vault / Docker Swarm / Kubernetes Secrets).
   - Terminate active connections from the old user.
2. **Razorpay API Keys**:
   - Log into the Razorpay Dashboard.
   - Navigate to **Settings > API Keys**.
   - Generate a new Key Pair (`rzp_live_...` or `rzp_test_...`).
   - Deploy new key ID and secret to production environment.
   - Revoke the previously active key pair after verifying zero failed captures.
3. **Gmail / SMTP App Passwords**:
   - Log into Google Account Security for the dispatching email address.
   - Revoke existing **App Password** for ServiceHub mailer.
   - Generate a fresh 16-character App Password.
   - Update `SMTP_PASSWORD` in the environment secrets store.
4. **Fast2SMS / SMS Gateways**:
   - Log into Fast2SMS dashboard.
   - Regenerate the authorization key and update `FAST2SMS_API_KEY`.
5. **JWT Token Signing Keys**:
   - Generate new 256-bit cryptographically secure strings:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
   - Update `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET`. Note: Rotating JWT secrets invalidates all active client sessions, requiring users to log in again.

