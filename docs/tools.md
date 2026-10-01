# ServiceHub — Tools & Technology Stack Inventory

| Area | Tool / Technology | Why Used | Where Used |
|---|---|---|---|
| **Web Framework** | React 19 + Vite + TypeScript | High-performance SPA with rapid HMR, strict type safety, and optimized bundle size | `web/` |
| **Mobile Framework** | React Native + Expo (v52+) + TypeScript | Cross-platform native mobile application with physical device QR code testing | `mobile/` |
| **Backend Framework** | Node.js + Express + TypeScript | Robust, non-blocking asynchronous REST API server with enterprise-grade middleware | `backend/` |
| **Database** | MongoDB (v7+) with Mongoose ODM | Flexible document schema, geospatial indexing (`2dsphere`), and transactional operations | `backend/src/models` |
| **Request Validation** | Zod (v3+) | Strict compile-time and runtime schema validation for incoming payloads and query parameters | `backend/src/schemas`, `web/src/types` |
| **Authentication** | JWT (`jsonwebtoken`) + HttpOnly Cookies | Stateless short-lived access tokens (15m) paired with secure rotated refresh tokens (7d) | `backend/src/utils/token.ts`, `backend/src/middlewares/auth.ts` |
| **Password Hashing** | `bcryptjs` (12 rounds) | Cryptographically secure one-way salted password hashing resistant to brute force | `backend/src/services/authService.ts` |
| **Security Headers** | `helmet` | Automatic enforcement of CSP, HSTS, X-Content-Type-Options, and frame restrictions | `backend/src/app.ts` |
| **CORS Policy** | `cors` | Strict origin whitelisting allowing only authorized client origins to send credentials | `backend/src/app.ts` |
| **Rate Limiting** | `express-rate-limit` | Tiered endpoint protection against DDoS, credential stuffing, and brute-force attacks | `backend/src/middlewares/rateLimiter.ts` |
| **Payment Gateway** | Razorpay / Stripe SDKs + Node `crypto` | Authoritative order creation, HMAC-SHA256 signature verification, and idempotent webhooks | `backend/src/services/paymentService.ts` |
| **Web Styling** | Vanilla CSS with Design System Tokens | Custom Light Pink + White design system without third-party CSS overhead | `web/src/styles/` |
| **Mobile Storage** | `expo-secure-store` | Hardware-backed keychain/keystore encryption for mobile authentication tokens | `mobile/src/services/secureStore.ts` |
| **HTTP Client** | Native `fetch` / Axios with Interceptors | Centralized HTTP client with automatic silent token refresh on 401 expiration | `web/src/services/apiClient.ts`, `mobile/src/services/apiClient.ts` |
