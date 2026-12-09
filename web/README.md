# ServiceHub Web Application

Enterprise Single-Page Application (SPA) built with React 19, TypeScript, and Vite. Provides role-guarded management portals for Customers, Service Providers, and Operations Administrators.

---

## 1. System Architecture

The web application follows a modular, layer-separated architecture designed for high maintainability, zero stylesheet framework bloat, and deterministic state transitions.

```
                      +---------------------------------------+
                      |         Browser Client Runtime        |
                      +-------------------+-------------------+
                                          |
                                          v
                      +---------------------------------------+
                      |       React 19 Root Application       |
                      |        (Strict Mode & Providers)      |
                      +-------------------+-------------------+
                                          |
        +---------------------------------+---------------------------------+
        |                                 |                                 |
        v                                 v                                 v
+---------------+                 +---------------+                 +---------------+
|  AuthContext  |                 |  ThemeContext |                 |  ToastContext |
| Token Storage |                 | (Light / Dark)|                 | Notifications |
+-------+-------+                 +-------+-------+                 +-------+-------+
        |                                 |                                 |
        +---------------------------------+---------------------------------+
                                          |
                                          v
                      +---------------------------------------+
                      |       Role-Based Route Guards         |
                      |  (Public, Customer, Provider, Admin)  |
                      +-------------------+-------------------+
                                          |
     +------------------+-----------------+------------------+------------------+
     |                  |                                    |                  |
     v                  v                                    v                  v
+----------+     +---------------+                    +---------------+   +-----------+
| Public   |     | Customer      |                    | Provider      |   | Admin     |
| Portal   |     | Workspace     |                    | Dashboard     |   | Console   |
+----------+     +---------------+                    +---------------+   +-----------+
     |                  |                                    |                  |
     +------------------+-----------------+------------------+------------------+
                                          |
                                          v
                      +---------------------------------------+
                      |       Centralized API Client          |
                      |  (AES-256 Transport, Auth Refresh)    |
                      +-------------------+-------------------+
                                          |
                                          v
                      +---------------------------------------+
                      |         Backend API Gateway           |
                      |    (Port 5000 / Dynamic Base URL)     |
                      +---------------------------------------+
```

---

## 2. Portal & Access Matrix

The frontend implements strict role separation at the routing level. Unauthorized navigation attempts trigger automatic redirection to the login challenge or unauthorized boundary.

| Portal | Base Route | Authorized Roles | Functional Scope |
| :--- | :--- | :--- | :--- |
| Marketplace | `/` | All / Anonymous | Geolocation service discovery, category catalog, booking preview, trust guarantees. |
| Customer | `/customer` | CUSTOMER | Booking management, order tracking, address book, favorites, specialist reviews. |
| Provider | `/provider` | PROVIDER | Job dispatch board, duty status toggle, KYC verification tracking, earnings ledger. |
| Operations | `/manager` | MANAGER, ADMIN | Technician assignment, schedule overrides, live dispatch monitoring, dispute triage. |
| Admin | `/admin` | ADMIN, SUPER_ADMIN | Telemetry grid, KYC approval queue, catalog management, RAG document indexing. |

---

## 3. UI Token Architecture

The styling system is engineered using native CSS custom properties without Tailwind, Bootstrap, or CSS-in-JS dependencies. This ensures zero runtime overhead, instant hot-reloading, and consistent typography across themes.

### Core Token Palette

| Token Variable | Default Value (Light) | Dark Mode Value | Usage Context |
| :--- | :--- | :--- | :--- |
| `--sh-primary` | `#E11D48` (Rose 600) | `#F43F5E` (Rose 500) | Primary actions, branding, active pills |
| `--sh-primary-hover` | `#BE123C` (Rose 700) | `#E11D48` (Rose 600) | Button hover states, active navigation |
| `--sh-bg` | `#FFFFFF` | `#0F172A` (Slate 900) | Canvas surface background |
| `--sh-card` | `#F8FAFC` (Slate 50) | `#1E293B` (Slate 800) | Container panels, modals, tables |
| `--sh-border` | `#E2E8F0` (Slate 200) | `#334155` (Slate 700) | Structural dividers, input borders |
| `--sh-text` | `#0F172A` (Slate 900) | `#F8FAFC` (Slate 50) | High-contrast body typography |
| `--sh-text-muted` | `#64748B` (Slate 500) | `#94A3B8` (Slate 400) | Captions, secondary labels, timestamps |

---

## 4. API Client & Transport Layer

All remote communications flow through `src/services/apiClient.ts`. The transport pipeline handles session lifecycle, token refresh loops, and encryption transparently.

### Execution Pipeline

| Stage | Operation | Detail |
| :--- | :--- | :--- |
| 1. Host Resolution | Endpoint resolution | Resolves `import.meta.env.VITE_API_URL` or routes relatively via `/api/v1`. |
| 2. Payload Protection | AES-256-GCM encryption | Automatically encrypts sensitive payloads (`/auth/login`, `/auth/register`). |
| 3. Authorization | Bearer token injection | Attaches active JWT access token to request headers. |
| 4. Auto-Refresh Loop | HTTP 401 recovery | Intercepts expired tokens, calls `/auth/refresh`, and replays queued requests. |

---

## 5. Directory Organization

```text
web/
├── public/                       # Static public assets served directly
│   ├── services/                 # 25+ curated category photographs
│   ├── hero-service-pro.jpg      # Landing hero visual asset
│   ├── luxury-modern-home.jpg    # Banner asset
│   └── technician-thumbs-up.jpg  # Trust badge asset
├── src/
│   ├── components/               # Atomic and composite UI components
│   │   ├── admin/                # Telemetry, catalog, KYC review components
│   │   ├── booking/              # Multi-step checkout & slot selection modals
│   │   ├── chatbot/              # Floating AI support interface & knowledge upload
│   │   ├── customer/             # Customer overview, bookings, address modals
│   │   ├── map/                  # Leaflet interactive discovery & radius radar
│   │   └── provider/             # Job dispatch cards, duty controls, KYC forms
│   ├── context/                  # Global React contexts (Auth, Theme, Toast)
│   ├── pages/                    # Page components matching route hierarchy
│   ├── services/                 # Centralized apiClient and storage helpers
│   ├── styles/                   # Design token system (design-system.css)
│   ├── types/                    # Shared TypeScript interfaces
│   ├── App.tsx                   # Top-level router with permission boundaries
│   ├── main.tsx                  # Application entry point
│   └── vite-env.d.ts             # Vite client environment type declarations
├── nginx.conf                    # Production Nginx reverse proxy & SPA configuration
├── Dockerfile                    # Multi-stage container build definition
├── vite.config.ts                # Vite bundler & development proxy configuration
├── tsconfig.json                 # TypeScript compiler configuration
└── package.json
```

---

## 6. Development Workflow

### Installation

```bash
cd web
npm install
```

### Environment Configuration

The application operates without an active `.env` in local development by utilizing the Vite dev proxy. For staging or dedicated domain deployments, create `web/.env`:

```env
# Optional: Set remote backend API base URL
# Leave blank for local development or Docker unified routing
VITE_API_URL=
```

### Execution Commands

| Command | Action | Output / Port |
| :--- | :--- | :--- |
| `npm run dev` | Starts Vite development server with HMR | `http://localhost:5173` |
| `npm run build` | Compiles TypeScript and runs Vite production build | `web/dist/` |
| `npm run preview` | Locally serves the compiled production bundle | `http://localhost:4173` |
| `npm run test` | Executes frontend validation test suites | Terminal output |
| `npm run test:e2e` | Executes Playwright end-to-end integration tests | Playwright report |

---

## 7. Production Deployment (Nginx)

The production image uses a multi-stage Docker build. Static assets are compiled with Node.js 22 and served via an unprivileged Nginx Alpine runner.

### Key Nginx Directives (`nginx.conf`)

| Directive Category | Configuration Rule | Purpose |
| :--- | :--- | :--- |
| SPA Routing | `try_files $uri $uri/ /index.html;` | Fallback routing for client-side React router across all deep links. |
| API Proxy | `proxy_pass http://backend:5000;` | Forwards all `/api/` traffic to the upstream backend container. |
| Asset Caching | `Cache-Control: public, max-age=15552000, immutable` | Long-term caching headers applied to immutable hashed bundles. |
| Security Headers | `SAMEORIGIN`, `nosniff`, `strict-origin` | Protects against frame injection, MIME sniffing, and referrer leaks. |
