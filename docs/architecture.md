# ServiceHub — System Architecture

## 1. Executive Summary

**ServiceHub** is an enterprise-grade multi-role service booking and management platform designed to connect customers with vetted local service professionals (such as Haircut & Salon, Plumbing, Electrician, Cleaning, AC Repair, and Appliance Repair). 

The platform is architected as a modular, scalable full-stack ecosystem consisting of:
- **Shared Backend API**: Node.js + Express with TypeScript, Mongoose ODM, Zod validation, and layered domain services.
- **Web Application**: Modern React + TypeScript with Vite, Vanilla CSS design tokens (Rose/Pink & White theme), role-based portal routing (Customer, Provider, Manager, Admin, Super Admin).
- **Mobile Application**: React Native with Expo (TypeScript), shared design tokens, secure offline token caching, and real-time synchronization with the shared backend.
- **Database**: MongoDB with strictly indexed collections, transactional consistency for bookings, and comprehensive audit logs.

```
                      ┌────────────────────────────┐
                      │    Web Portal (React+TS)   │
                      │ (Customer, Provider, Admin)│
                      └──────────────┬─────────────┘
                                     │ HTTPS / REST / WebSockets
                                     ▼
┌─────────────────────────┐   ┌────────────────────────────┐   ┌─────────────────────────┐
│   Mobile App (Expo/RN)  ├──►│   ServiceHub API Gateway   │◄──┤ Third-Party Gateways    │
│  (Customer & Provider)  │   │     Express + TypeScript   │   │ (Stripe/Razorpay, Email)│
└─────────────────────────┘   └──────────────┬─────────────┘   └─────────────────────────┘
                                             │
                              ┌──────────────┴─────────────┐
                              │    Layered Domain Services │
                              │ Auth | Booking | Pay | RBAC│
                              └──────────────┬─────────────┘
                                             │
                                     ┌───────▼────────┐
                                     │    MongoDB     │
                                     │  Atlas / Local │
                                     └────────────────┘
```

---

## 2. Directory & Monorepo Structure

The repository is structured cleanly with shared types and modular packages:

```text
service/
├── backend/
│   ├── src/
│   │   ├── config/             # Environment, DB, Logger, Payment config
│   │   ├── constants/          # Roles, permissions, booking statuses, error codes
│   │   ├── controllers/        # Express HTTP controllers
│   │   ├── middlewares/        # Auth, RBAC, Validation, Error, Rate-limit, Security
│   │   ├── models/             # Mongoose schemas & TypeScript interfaces
│   │   ├── repositories/       # Data-access abstraction layer
│   │   ├── routes/             # Versioned API routes (/api/v1/...)
│   │   ├── schemas/            # Zod validation schemas
│   │   ├── services/           # Pure business logic layer
│   │   ├── utils/              # Crypto, tokens, logger, response formatter
│   │   ├── app.ts              # Express application factory
│   │   └── server.ts           # Server bootstrap & graceful shutdown
│   ├── tests/                  # Unit & integration test suites
│   ├── package.json
│   └── tsconfig.json
├── web/
│   ├── src/
│   │   ├── assets/             # Brand logos, icons, illustrations
│   │   ├── components/         # Reusable atomic UI system (Button, Modal, etc.)
│   │   ├── context/            # AuthContext, ToastContext, ThemeContext
│   │   ├── hooks/              # useAuth, useBookings, useServices, useDebounce
│   │   ├── layouts/            # PublicLayout, CustomerLayout, ProviderLayout, AdminLayout
│   │   ├── pages/              # Real functional pages for all 5 portals
│   │   ├── routes/             # Protected routes with permission guards
│   │   ├── services/           # Axios/Fetch API client with auto-refresh interceptor
│   │   ├── styles/             # Design tokens, reset, typography, variables
│   │   ├── types/              # TypeScript client models
│   │   ├── App.tsx             # Root router & providers
│   │   └── main.tsx            # Web entrypoint
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
├── mobile/
│   ├── src/
│   │   ├── components/         # Mobile UI components matching Web design system
│   │   ├── context/            # Mobile Auth & Notification state
│   │   ├── navigation/         # React Navigation (Tabs, Stacks)
│   │   ├── screens/            # Customer & Provider native screens
│   │   ├── services/           # Mobile API client with SecureStore token handling
│   │   ├── styles/             # Mobile theme tokens
│   │   └── types/              # Mobile TypeScript interfaces
│   ├── app.json                # Expo config
│   ├── package.json
│   └── tsconfig.json
├── docs/                       # Enterprise documentation
└── brain.md                    # AI memory & architectural logs
```

---

## 3. Backend Layered Architecture

To enforce clean separation of concerns and testability, the backend follows a strict 4-tier layered architecture:

1. **Routing & Middleware Tier**:
   - Handles route matching, TLS/CORS validation, Helmet security headers, rate limiting.
   - Executes `authenticate` middleware (JWT validation + session lookup).
   - Executes `requirePermission(perm)` middleware (RBAC verification).
   - Executes `validate(schema)` middleware (Zod request parsing & sanitization).

2. **Controller Tier**:
   - HTTP request extraction (`req.params`, `req.query`, `req.body`, `req.user`).
   - Delegates immediately to Domain Services.
   - Formats responses using standard `sendSuccess(res, data, statusCode)` or delegates to centralized error handler.
   - **Zero business logic** resides in controllers.

3. **Domain Service Tier**:
   - Orchestrates core business operations.
   - Enforces business rules: booking state transitions, slot conflict prevention, pricing verification, payment order initialization.
   - Performs Object-Level Authorization (e.g. verifying booking ownership before modification).
   - Emits audit log events (`auditService.log(...)`) and notifications (`notificationService.send(...)`).

4. **Data Access Tier (Mongoose Repositories & Models)**:
   - Encapsulates database queries, indexes, projections, and transactions.
   - Prevents accidental exposure of sensitive fields (`passwordHash`, `refreshTokenHash`) using Mongoose `transform` and explicit DTO mappers.

---

## 4. State Management & API Communication

- **Client API Client**: Single centralized API client (`apiClient.ts`) on both Web and Mobile.
- **Short-Lived Access Token + Rotated Refresh Token**:
  - Access Token: 15-minute validity, passed via `Authorization: Bearer <token>`.
  - Refresh Token: 7-day validity, stored in `HttpOnly, Secure, SameSite=Strict` cookie on Web, and in `expo-secure-store` / `Keychain` on Mobile.
  - Automatic Silent Refresh: Upon receiving `401 TOKEN_EXPIRED`, the client interceptor buffers pending requests, calls `/api/v1/auth/refresh`, updates the token, and replays requests without user disruption.
- **WebSocket / Server-Sent Events Ready**: Notification system designed for polling or lightweight SSE/WebSocket connection for live booking status updates.

---

## 5. Booking State Machine

All booking status transitions are strictly validated in the backend:

```
                  ┌──────────────┐
                  │   PENDING    ├─────────────────┐
                  └──────┬───────┘                 │
                         │ (Provider Accepts)      │ (Customer/Provider Cancels)
                         ▼                         ▼
                  ┌──────────────┐          ┌─────────────┐
                  │   ACCEPTED   ├─────────►│  CANCELLED  │
                  └──────┬───────┘          └─────────────┘
                         │ (Provider En Route)
                         ▼
                  ┌──────────────┐
                  │  ON_THE_WAY  │
                  └──────┬───────┘
                         │ (Provider Arrives & Starts)
                         ▼
                  ┌──────────────┐
                  │ IN_PROGRESS  │
                  └──────┬───────┘
                         │ (Provider Completes Service)
                         ▼
                  ┌──────────────┐
                  │  COMPLETED   │
                  └──────┬───────┘
                         │ (Customer Leaves Review)
                         ▼
                  ┌──────────────┐
                  │   REVIEWED   │
                  └──────────────┘
```

Unauthorized or invalid transitions (e.g. `COMPLETED` -> `ACCEPTED` or client directly requesting `COMPLETED`) are rejected with `400 INVALID_STATE_TRANSITION`.
