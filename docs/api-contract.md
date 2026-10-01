# ServiceHub — REST API Contract & Endpoints Specification

## 1. Protocol & Response Envelope Conventions

Base URL: `/api/v1`

All responses follow an immutable standard JSON envelope:

### 1.1 Success Response
```json
{
  "success": true,
  "data": {},
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "totalPages": 5
  }
}
```

### 1.2 Error Response
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request payload",
    "fields": {
      "email": "Email address format is invalid",
      "password": "Password must be at least 8 characters"
    }
  }
}
```

---

## 2. API Endpoints Reference

### 2.1 Authentication (`/auth`)

| Method | Endpoint | Auth | Permission | Description |
|---|---|---|---|---|
| `POST` | `/auth/register` | None | Public | Register new customer or provider |
| `POST` | `/auth/login` | None | Public | Login credentials, returns access token + session cookie |
| `POST` | `/auth/refresh` | Cookie/Token | Public | Rotates refresh token & issues new access token |
| `POST` | `/auth/logout` | Bearer | Public | Revokes current session |
| `POST` | `/auth/forgot-password`| None | Public | Issues password reset token |
| `POST` | `/auth/reset-password` | None | Public | Resets password & invalidates prior sessions |
| `GET` | `/auth/me` | Bearer | Authenticated | Fetches current user profile & permissions |
| `GET` | `/auth/sessions` | Bearer | Authenticated | Lists all active sessions for current user |
| `DELETE`| `/auth/sessions/:id` | Bearer | Authenticated | Revokes specific active session |

---

### 2.2 Customer & Profile (`/users`, `/addresses`)

| Method | Endpoint | Auth | Permission | Description |
|---|---|---|---|---|
| `GET` | `/users/profile` | Bearer | Authenticated | Get detailed profile info |
| `PUT` | `/users/profile` | Bearer | Authenticated | Update user name, phone, avatar |
| `PUT` | `/users/change-password` | Bearer | Authenticated | Secure password update |
| `GET` | `/addresses` | Bearer | `addresses:read` | List saved addresses for logged-in user |
| `POST` | `/addresses` | Bearer | `addresses:create`| Create new service address |
| `PUT` | `/addresses/:id` | Bearer | `addresses:update`| Update address (Object-level verified) |
| `DELETE`| `/addresses/:id` | Bearer | `addresses:delete`| Remove address (Object-level verified) |

---

### 2.3 Catalog & Discovery (`/categories`, `/services`)

| Method | Endpoint | Auth | Permission | Description |
|---|---|---|---|---|
| `GET` | `/categories` | None | Public | List active service categories |
| `POST` | `/categories` | Bearer | `categories:create`| Create category (Admin/SuperAdmin) |
| `GET` | `/services` | None | Public | Search/filter services with pagination |
| `GET` | `/services/:id` | None | Public | Service details with base pricing & duration |
| `POST` | `/services` | Bearer | `services:create` | Add service to catalog (Admin) |
| `PUT` | `/services/:id` | Bearer | `services:update` | Update service pricing or duration (Admin) |

---

### 2.4 Providers & Availability (`/providers`)

| Method | Endpoint | Auth | Permission | Description |
|---|---|---|---|---|
| `GET` | `/providers` | None | Public | Discover verified providers filtered by service/city |
| `GET` | `/providers/:id` | None | Public | Provider public profile, rating, and reviews |
| `PUT` | `/providers/profile` | Bearer | `providers:update`| Provider updates business bio & specialties |
| `GET` | `/providers/:id/availability`| None | Public | Get available time slots for a given date |
| `PUT` | `/providers/availability` | Bearer | `availability:update`| Provider updates weekly working slots |

---

### 2.5 Bookings (`/bookings`)

| Method | Endpoint | Auth | Permission | Description |
|---|---|---|---|---|
| `POST` | `/bookings` | Bearer | `bookings:create` | Create booking (authoritative price calculated) |
| `GET` | `/bookings` | Bearer | `bookings:read` | List bookings (scoped by role & user ID) |
| `GET` | `/bookings/:id` | Bearer | `bookings:read` | Booking details (Object-level ownership verified) |
| `PATCH`| `/bookings/:id/status` | Bearer | `bookings:update` | State machine transition (`ACCEPTED`, `ON_THE_WAY`, etc.) |
| `POST` | `/bookings/:id/cancel` | Bearer | `bookings:cancel` | Cancel booking with mandatory reason |

---

### 2.6 Payments (`/payments`)

| Method | Endpoint | Auth | Permission | Description |
|---|---|---|---|---|
| `POST` | `/payments/create-order` | Bearer | `payments:create` | Generates authoritative gateway order |
| `POST` | `/payments/verify` | Bearer | `payments:verify` | Verifies client signature & confirms booking |
| `POST` | `/payments/webhook` | None | Public (HMAC Verified) | Gateway asynchronous status webhook handler |

---

### 2.7 Reviews & Notifications (`/reviews`, `/notifications`)

| Method | Endpoint | Auth | Permission | Description |
|---|---|---|---|---|
| `POST` | `/reviews` | Bearer | `reviews:create` | Submit review for a `COMPLETED` booking |
| `GET` | `/reviews/provider/:id` | None | Public | Read reviews for a specific provider |
| `GET` | `/notifications` | Bearer | Authenticated | List notifications with unread count |
| `PATCH`| `/notifications/:id/read` | Bearer | Authenticated | Mark notification as read |
| `PATCH`| `/notifications/read-all` | Bearer | Authenticated | Mark all notifications as read |

---

### 2.8 Administration & Auditing (`/admin`, `/audit-logs`)

| Method | Endpoint | Auth | Permission | Description |
|---|---|---|---|---|
| `GET` | `/admin/stats` | Bearer | `admin:read` | Real-time platform metrics (real DB aggregates) |
| `GET` | `/admin/users` | Bearer | `users:read` | Paginated user management list |
| `PATCH`| `/admin/users/:id/status`| Bearer | `users:update` | Activate or suspend user |
| `PATCH`| `/admin/providers/:id/status`| Bearer | `providers:approve`| Approve or reject provider application |
| `GET` | `/audit-logs` | Bearer | `audit_logs:read` | Paginated security audit trail |
