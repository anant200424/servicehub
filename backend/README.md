# ServiceHub Backend API

Enterprise REST API service built with Express.js and TypeScript. Coordinates persistent domain state across MongoDB 7.0 / Atlas, executes vector indexing in Qdrant, handles cryptographic payload transit security, and processes Razorpay escrow transactions.

---

## 1. Architectural Overview

The backend is structured under Clean Architecture patterns where business logic remains completely agnostic of the transport layer.

```
                      +---------------------------------------+
                      |         HTTP Clients (Web & Mobile)   |
                      +-------------------+-------------------+
                                          | HTTPS / JSON
                                          v
                      +---------------------------------------+
                      |       Express Application Layer       |
                      |   (Helmet, CORS, Rate Limiters, DTOs) |
                      +-------------------+-------------------+
                                          |
                                          v
                      +---------------------------------------+
                      |       Security & Routing Pipeline     |
                      |   (AES-256 Decryption, Dual-JWT, RBAC)|
                      +-------------------+-------------------+
                                          |
                                          v
                      +---------------------------------------+
                      |          Controller Layer             |
                      |    (Request Unpacking & Validation)   |
                      +-------------------+-------------------+
                                          |
                                          v
                      +---------------------------------------+
                      |        Layered Domain Services        |
                      | (AuthService, BookingEngine, Payments)|
                      +-------------------+-------------------+
                                          |
                        +-----------------+-----------------+
                        |                                   |
                        v                                   v
+-------------------------------+   +-------------------------------+
|     Data Access Layer (ODM)   |   |    Vector Engine (Qdrant)     |
|   14 Mongoose Schema Models   |   |   Semantic Knowledge Chunks   |
+---------------+---------------+   +---------------+---------------+
                |                                   |
                v                                   v
+-------------------------------+   +-------------------------------+
|     MongoDB 7.0 Persistent    |   |     Transformers Embeddings   |
|         Cluster / Atlas       |   |      (all-MiniLM-L6-v2)       |
+-------------------------------+   +-------------------------------+
```

---

## 2. Technical Stack Specification

| Component | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| Runtime | Node.js (LTS) | `v20.x+` | High-throughput asynchronous event loop |
| Framework | Express.js | `4.21.2` | HTTP router and middleware pipeline |
| Language | TypeScript | `5.7.3` | Strong compile-time typing and DTO safety |
| Database | MongoDB / Atlas | `7.0` | Primary ACID-compliant transactional store |
| ODM | Mongoose | `8.9.5` | Schema validation, hooks, and index definitions |
| Vector DB | Qdrant | `1.12.0` | 384-dimensional cosine vector similarity search |
| Embeddings | Xenova Transformers.js | `2.17.2` | Local embedding pipeline (`all-MiniLM-L6-v2`) |
| Validation | Zod | `3.24.1` | Runtime request body and query param parsing |
| Payments | Razorpay REST API | Latest | Order initialization and HMAC verification |
| Security | Helmet & Crypto | `8.0.0` | HTTP headers and AES-256-GCM transport cipher |

---

## 3. Directory Layout

```text
backend/
├── src/
│   ├── config/           # Database, vector engine, and payment client setups
│   ├── constants/        # Roles, permissions, booking statuses, error codes
│   ├── controllers/      # Route controllers and request unpacking
│   ├── middlewares/      # Authentication, RBAC, Rate-limit, and Helmet filters
│   ├── models/           # 14 Mongoose schemas with compound indexes
│   ├── routes/           # Versioned API routes mounted on /api/v1
│   ├── schemas/          # Zod validation contracts
│   ├── seeds/            # Initial catalog and test accounts seeder
│   ├── services/         # Isolated business logic and state machines
│   ├── utils/            # AES-256 cryptography, JWT utilities, winston logger
│   ├── app.ts            # Express application factory
│   └── server.ts         # Process initialization and graceful shutdown
├── tests/                # Automated integration and regression test suites
├── Dockerfile            # Multi-stage production container build
├── tsconfig.json         # TypeScript compiler configuration
└── package.json
```

---

## 4. Environment Variables Reference

| Variable Name | Required | Default / Format | Description |
| :--- | :---: | :--- | :--- |
| `PORT` | Yes | `5000` | TCP listener port for incoming traffic |
| `NODE_ENV` | Yes | `development` / `production` | Execution mode (controls stack trace visibility) |
| `API_PREFIX` | Yes | `/api/v1` | URL prefix for all public REST endpoints |
| `MONGODB_URI` | Yes | `mongodb+srv://...` | Connection URI for MongoDB Atlas or local replica |
| `USE_MEMORY_DB` | No | `false` | In-memory MongoDB runner for CI/CD pipelines |
| `ACCESS_TOKEN_SECRET` | Yes | Min 32-character string | High-entropy HMAC key for access JWT issuance |
| `REFRESH_TOKEN_SECRET`| Yes | Min 32-character string | High-entropy HMAC key for refresh JWT issuance |
| `ALLOWED_ORIGINS` | Yes | Comma-separated URLs | Whitelist of allowed CORS origin domains |
| `PAYMENT_GATEWAY` | Yes | `RAZORPAY` | Gateway selector for billing transactions |
| `PAYMENT_KEY_ID` | Yes | `rzp_test_...` | Public Key ID from Razorpay Dashboard |
| `PAYMENT_KEY_SECRET` | Yes | Key secret string | Private secret used to verify webhook signatures |
| `QDRANT_URL` | No | `http://localhost:6333` | Host URL for Qdrant vector database |

---

## 5. REST API Specification

### Authentication & Sessions
| Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Registers a Customer or Specialist profile |
| `POST` | `/api/v1/auth/login` | Public | Validates credentials; returns access token + refresh cookie |
| `POST` | `/api/v1/auth/refresh` | Public (Cookie) | Issues fresh 15-minute access token |
| `GET`  | `/api/v1/auth/me` | Authenticated | Returns profile of current authenticated principal |
| `POST` | `/api/v1/auth/logout` | Authenticated | Invalidates refresh token session |

### Catalog & Discovery
| Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- |
| `GET`  | `/api/v1/categories` | Public | Returns service categories with icon and image links |
| `GET`  | `/api/v1/services` | Public | Queries catalog services with optional category slug filter |
| `GET`  | `/api/v1/services/:id` | Public | Returns service details, duration, and baseline pricing |
| `GET`  | `/api/v1/providers/nearby`| Public | Geospatial radar search for available technicians |

### Bookings & Lifecycle Operations
| Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/bookings` | CUSTOMER | Creates booking reservation with date, slot, and address |
| `GET`  | `/api/v1/bookings` | Authenticated | Lists bookings scoped to requesting user's identity |
| `GET`  | `/api/v1/bookings/:id` | Authenticated | Detailed booking itinerary with status change history |
| `PATCH`| `/api/v1/bookings/:id/status`| PROVIDER, ADMIN | Deterministic state transition (`CONFIRMED`, `IN_PROGRESS`, etc.) |

### Financial Settlements & Razorpay
| Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/payments/create-order` | CUSTOMER | Initializes server-verified Razorpay payment order |
| `POST` | `/api/v1/payments/verify` | CUSTOMER | Verifies HMAC-SHA256 signature and releases escrow |

### AI RAG Knowledge Engine
| Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/chatbot/message` | Public | Answers queries using top-k semantic search context |
| `POST` | `/api/v1/chatbot/knowledge/upload`| ADMIN | Ingests PDF/TXT files, generates chunks, and stores vectors |

---

## 6. Execution Commands

```bash
# Install dependencies
npm install

# Execute database seeder (generates default catalog and users)
npm run seed

# Start server in watch mode (development)
npm run dev

# Compile TypeScript and start production process
npm run build
npm start

# Run automated integration test suites
npm test
```
