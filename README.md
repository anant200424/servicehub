# ServiceHub Enterprise Platform

Production-grade on-demand service marketplace and workforce orchestration system. Connects retail and commercial clients with verified technicians across domestic maintenance trades including HVAC, electrical, plumbing, sanitation, and grooming.

---

## 1. System Architecture & Topology

The platform is designed around Domain-Driven Design (DDD) and Clean Architecture principles. It enforces strict separation of concerns across ingress, edge routing, application middleware, core domain services, and persistent state engines.

```
+---------------------------------------------------------------------------------------------------+
|                                           CLIENT RUNTIMES                                         |
|                                                                                                   |
|  +-------------------------------------+                +--------------------------------------+  |
|  |     React 19 Enterprise Web SPA     |                |     Expo SDK 57 / React Native       |  |
|  | (Customer, Specialist, Admin Views) |                |   (iOS & Android Native Workflows)   |  |
|  +------------------+------------------+                +-------------------+------------------+  |
+---------------------|-------------------------------------------------------|---------------------+
                      | HTTPS / JSON                                          | HTTPS / JSON
                      v                                                       v
+---------------------------------------------------------------------------------------------------+
|                                      EDGE & INGRESS GATEWAY                                       |
|                                                                                                   |
|  Nginx 1.25 Reverse Proxy (Port 80 / 443)                                                         |
|  - SPA Static Routing & Gzip Compression                                                          |
|  - Upstream Proxy Pass to Node.js Runtime                                                         |
|  - Security Directives: HSTS, X-Content-Type-Options, Frame Boundaries                            |
+-------------------------------------------------+-------------------------------------------------+
                                                  | Internal HTTP Forwarding
                                                  v
+---------------------------------------------------------------------------------------------------+
|                                     APPLICATION SERVER (EXPRESS)                                  |
|                                                                                                   |
|  Middleware Execution Pipeline:                                                                   |
|  [Helmet Headers] -> [CORS Allowlist] -> [AES-256 Decryptor] -> [Rate Limit] -> [JWT Auth / RBAC] |
|                                                                                                   |
|  API Routing Layer (/api/v1):                                                                     |
|  +------------------+------------------+------------------+-------------------+------------------+ |
|  |  /auth           |  /services       |  /bookings       |  /providers       |  /chatbot        | |
|  +--------+---------+--------+---------+--------+---------+---------+---------+--------+---------+ |
|           |                  |                  |                   |                  |          |
|           v                  v                  v                   v                  v          |
|  +---------------------------------------------------------------------------------------------+  |
|  |                                  LAYERED DOMAIN SERVICES                                    |  |
|  |  IdentityService | CatalogService | BookingStateMachine | ProviderKYC | RAGKnowledgeService  |  |
|  +---------------------------------------------------------------------------------------------+  |
+-------------------------------------------------+-------------------------------------------------+
                                                  |
                         +------------------------+------------------------+
                         |                                                 |
                         v                                                 v
+-------------------------------------------------+   +---------------------------------------------+
|              PRIMARY DATA STORAGE               |   |            VECTOR SEARCH ENGINE             |
|                                                 |   |                                             |
|  MongoDB 7.0 / Atlas Cluster                    |   |  Qdrant Vector Database v1.12               |
|  - 14 Normalized Collections                    |   |  - 384-Dimensional Embeddings               |
|  - Compound & Geospatial Indexes                |   |  - Cosine Distance Metric                   |
|  - ACID Transactional Booking State             |   |  - Semantic Document Ingestion              |
+-------------------------------------------------+   +---------------------------------------------+
```

---

## 2. Monorepo Package Layout

The codebase is organized as a unified monorepo with distinct packages for frontend, mobile, and backend subsystems:

| Package | Path | Runtime & Tooling | Purpose |
| :--- | :--- | :--- | :--- |
| Backend API | `backend/` | Node.js 20, Express 4.21, TypeScript 5.7 | Core REST API, business logic, persistence, and AI vector engine. |
| Web Portal | `web/` | React 19, Vite 6.1, TypeScript 5.7 | Responsive SPA serving Customers, Specialists, and Administrators. |
| Mobile App | `mobile/` | React Native 0.86, Expo SDK 57 | Cross-platform mobile client for iOS and Android devices. |
| Documentation | `docs/` | Markdown Specifications | 23 detailed architecture, security, API, and operational runbooks. |
| Tooling & Audit | `scripts/` | Node.js Test Harness | Automated test verification and regression suites. |

---

## 3. Subsystem Breakdown

### 3.1 Backend Architecture (`backend/`)

The backend API implements clean domain partitioning to decouple transport mechanics from business logic:

| Layer | Implementation Component | Responsibility |
| :--- | :--- | :--- |
| Data Models | `src/models/*.ts` (Mongoose 8.9) | 14 strictly typed database schemas with compound unique indexing. |
| Request Validation | `src/schemas/*.ts` (Zod 3.24) | Runtime request payload validation and DTO transformation. |
| Security Pipeline | `src/middlewares/auth.ts`, `src/utils/crypto.ts` | Dual-token JWT verification (15m access / 7d refresh) and AES-256-GCM payload encryption. |
| Payment Gateway | `src/services/paymentService.ts` | Razorpay order generation with HMAC-SHA256 signature verification. |
| RAG Knowledge Base | `src/services/ragService.ts` | PDF/Text ingestion, chunking (1000 tokens), and Qdrant vector indexing. |

### 3.2 Web Frontend (`web/`)

The web client provides five independent portal surfaces powered by a zero-overhead native CSS token architecture:

| Surface | Target Persona | Key Capabilities |
| :--- | :--- | :--- |
| Public Catalog | Unauthenticated Visitors | Geolocation map radar, category catalog, and pricing previews. |
| Customer Portal | Registered Clients | Booking scheduling, live order stepper, saved addresses, and reviews. |
| Specialist Portal | On-duty Technicians | Job dispatch board, duty status toggle, and 4-digit OTP completion. |
| Operations Hub | Operations Managers | Dispatch oversight, technician availability overrides, and dispute resolution. |
| Admin Console | Platform Administrators | Telemetry grid, KYC approval pipeline, and catalog configuration. |

### 3.3 Mobile Client (`mobile/`)

Built on React Native and Expo SDK 57, the mobile application mirrors the web platform's data models while taking advantage of native capabilities:

| Feature | Technical Implementation | Operational Function |
| :--- | :--- | :--- |
| Secure Token Storage | `expo-secure-store` | Hardware keystore/keychain encryption for persistent credentials. |
| Diagnostic Probe | Top Navigation Heartbeat Action | Real-time round-trip latency testing against candidate backend endpoints. |
| Field Dispatch | Deep linking (`tel:`, Google Maps URL) | One-touch customer calling and turn-by-turn doorstep navigation. |
| Offline Handling | Cached Session State | Seamless re-authentication upon network recovery. |

---

## 4. Role-Based Access Control Matrix

The platform enforces a five-tier Role-Based Access Control (RBAC) model. Privileges are evaluated server-side at every route boundary:

| Feature / Resource | CUSTOMER | PROVIDER | MANAGER | ADMIN | SUPER_ADMIN |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Browse Catalog & Services | Read | Read | Read | Read | Read |
| Create Booking Reservation | Create / Read | Denied | Read | Read | Read |
| Accept / Dispatch Job Assignment | Denied | Update Own | Update All | Update All | Full |
| Complete Job (Verify OTP) | Denied | Execute | Override | Override | Full |
| Upload KYC Compliance Documents | Denied | Create Own | Read | Read | Full |
| Approve / Reject Specialist KYC | Denied | Denied | Read | Execute | Full |
| Modify Service Catalog & Pricing | Denied | Denied | Denied | Execute | Full |
| Access Telemetry & Financial Logs | Denied | Denied | Read | Read | Full |

---

## 5. Booking Lifecycle Protocol

Bookings move through an explicit, deterministic state machine with complete audit history tracking:

```
[ PENDING ] ---------> [ CANCELLED ] (Customer cancels before dispatch)
     |
     | Specialist accepts or auto-dispatch matches
     v
[ CONFIRMED ] -------> [ CANCELLED ] (Cancellation with automated refund logic)
     |
     | Specialist arrives at doorstep and initiates job
     v
[ IN_PROGRESS ]
     |
     | Work concluded; customer provides 4-digit completion OTP
     v
[ COMPLETED ]
     |
     | Escrow reconciliation (85% Specialist / 15% Platform)
     v
[ PAID ]
```

---

## 6. Environment Configuration

### Backend Environment Variables (`backend/.env`)

| Variable | Type | Description | Production Example |
| :--- | :--- | :--- | :--- |
| `PORT` | Integer | HTTP listener port | `5000` |
| `NODE_ENV` | String | Runtime environment mode | `production` |
| `API_PREFIX` | String | API routing prefix | `/api/v1` |
| `MONGODB_URI` | String | MongoDB Atlas connection string | `mongodb+srv://user:pass@cluster.mongodb.net/servicehub` |
| `USE_MEMORY_DB` | Boolean | Memory database fallback for CI | `false` |
| `ACCESS_TOKEN_SECRET` | String | Minimum 32-character secret for JWT | `32b498e8f...` |
| `REFRESH_TOKEN_SECRET` | String | Minimum 32-character secret for Refresh | `92c710a1d...` |
| `ALLOWED_ORIGINS` | String | Comma-separated CORS origins | `https://servicehub.yourcompany.com` |
| `PAYMENT_GATEWAY` | String | Active payment provider | `RAZORPAY` |
| `PAYMENT_KEY_ID` | String | Razorpay public key ID | `rzp_test_...` |
| `PAYMENT_KEY_SECRET` | String | Razorpay private API secret | `secret_key_...` |
| `QDRANT_URL` | String | Qdrant vector database URL | `http://localhost:6333` |

### Frontend Environment Variables (`web/.env`)

| Variable | Type | Description | Setting Guideline |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` | String | Remote Backend API host URL | Leave blank for local dev (uses Vite proxy) or set to remote domain in staging. |

---

## 7. Local Development Runbook

### Step 1: Install Dependencies

Execute installation across all packages from the repository root:

```bash
# Install root orchestration tools
npm install

# Install backend dependencies
cd backend && npm install && cd ..

# Install web dependencies
cd web && npm install && cd ..

# Install mobile dependencies
cd mobile && npm install && cd ..
```

### Step 2: Configure Environment Files

Initialize both `.env` configurations:

```bash
# Backend configuration
cp backend/.env.example backend/.env

# Web configuration
cp web/.env.example web/.env
```

### Step 3: Seed Database

Populate default service categories, bookable services, verified specialists, and test accounts:

```bash
npm run seed
```

### Step 4: Launch Development Servers

```bash
# Launch both Backend and Web concurrently
npm run dev

# Or launch independently:
# Terminal 1: Backend API (:5000)
npm run dev:backend

# Terminal 2: Web SPA (:5173)
npm run dev:web

# Terminal 3: Mobile Expo Bundler
npm run dev:mobile
```

---

## 8. Verified Test Accounts

The database seeder provisions accounts pre-configured for evaluation. The universal password for all seed accounts is `ServiceHub@2026`:

| Account Identifier | Role Assignment | Initial Permissions |
| :--- | :--- | :--- |
| `admin@servicehub.com` | ADMIN | Complete access to telemetry, catalog management, KYC reviews. |
| `manager@servicehub.com` | MANAGER | Dispatch operations, technician schedules, dispute triage. |
| `alex@servicehub.com` | CUSTOMER | Client account with active bookings and saved addresses. |
| `priya@servicehub.com` | CUSTOMER | Client account for concurrent testing. |
| `suresh.plumber@servicehub.com` | PROVIDER | Active plumbing specialist with booking history. |
| `vikram.barber@servicehub.com` | PROVIDER | Active grooming specialist with catalog pricing. |

---

## 9. Containerized Production Deployment

The repository includes a four-tier Docker Compose deployment configuration:

```bash
# Build and launch all containers
docker compose up --build -d

# Inspect running container health
docker compose ps

# Tail unified log stream
docker compose logs -f
```

### Container Topology

| Service Name | Image Base | Exposed Ports | Function |
| :--- | :--- | :--- | :--- |
| `servicehub-web` | `nginx:alpine` | `80:80` | Serves compiled React SPA and proxies `/api/` traffic to the backend. |
| `servicehub-backend` | `node:22-alpine` | `5000:5000` | Express application runtime with automated healthchecks. |
| `servicehub-mongo` | `mongo:7.0` | `27017:27017` | Persistent MongoDB database with volume backing. |
| `servicehub-qdrant` | `qdrant/qdrant:v1.12.0` | `6333:6333` | Vector search engine for AI document retrieval. |

---

## 10. Verification & Test Execution

```bash
# Execute backend integration test suite
npm run test:backend

# Execute frontend component validation
npm --prefix web run test

# Execute frontend Playwright end-to-end tests
npm --prefix web run test:e2e
```

---

## 11. License

This software is distributed under the terms of the MIT License. See [LICENSE](LICENSE) for details.
