# ServiceHub — MongoDB Schema & Data Architecture

## 1. Database Overview

ServiceHub uses **MongoDB** with Mongoose ODM. Collections are organized around clear domain boundaries, with controlled denormalization to optimize read throughput for high-frequency mobile and web views while maintaining strict referential consistency for transactional workflows.

---

## 2. Entity Relationship & Collections Diagram

```
Users ─────────────────┬──────────────────► Addresses
  │                    │
  ├─► Roles            ├──────────────────► Sessions
  │                    │
  ├─► Providers ───────┴─► Availability   ├─► Notifications
  │     │
  │     ├─► ProviderServices ◄── Services ◄── Categories
  │     │
  └─────┼──────────────┐
        ▼              ▼
     Bookings ◄─── Payments ──► PaymentTransactions
        │              │
        ├─► BookingStatusHistory
        │
        └─► Reviews
```

---

## 3. Schema Definitions

### 3.1 `users`
Represents customer, provider, manager, and administrative identities.
- `_id`: ObjectId
- `email`: String (unique, indexed, lowercase, trimmed)
- `phone`: String (unique, indexed, trimmed)
- `passwordHash`: String (Argon2id/Bcrypt hash, excluded in query projections by default)
- `firstName`: String (required)
- `lastName`: String (required)
- `role`: String (enum: `SUPER_ADMIN`, `ADMIN`, `MANAGER`, `SUPPORT`, `PROVIDER`, `CUSTOMER`, indexed)
- `isEmailVerified`: Boolean (default: false)
- `emailVerificationToken`: String (optional, hashed)
- `passwordResetToken`: String (optional, hashed)
- `passwordResetExpires`: Date (optional)
- `status`: String (enum: `ACTIVE`, `SUSPENDED`, `PENDING_APPROVAL`, default: `ACTIVE`)
- `avatarUrl`: String (optional)
- `createdAt`, `updatedAt`: Timestamps
- **Indexes**: `{ email: 1 }` (unique), `{ phone: 1 }` (unique), `{ role: 1 }`

### 3.2 `roles` & `permissions`
- `roles`:
  - `name`: String (unique, e.g. `PROVIDER`)
  - `description`: String
  - `permissions`: [String] (references permission keys)
- `permissions`:
  - `key`: String (unique, e.g. `bookings:update`)
  - `name`: String
  - `description`: String
  - `module`: String (e.g. `bookings`)

### 3.3 `categories`
- `_id`: ObjectId
- `name`: String (required, e.g. "Haircut & Grooming", "Plumbing")
- `slug`: String (unique, indexed, e.g. "haircut-grooming")
- `description`: String
- `icon`: String (icon identifier)
- `imageUrl`: String
- `sortOrder`: Number (default: 0)
- `isActive`: Boolean (default: true, indexed)
- **Indexes**: `{ slug: 1 }` (unique), `{ isActive: 1, sortOrder: 1 }`

### 3.4 `services`
- `_id`: ObjectId
- `categoryId`: ObjectId (ref: `categories`, indexed)
- `name`: String (required, e.g. "Classic Men's Haircut", "Deep Pipe Clean")
- `slug`: String (unique, indexed)
- `description`: String
- `durationMinutes`: Number (e.g. 45)
- `basePrice`: Number (authoritative base price in INR/USD, e.g. 499)
- `currency`: String (default: "INR")
- `imageUrl`: String
- `isActive`: Boolean (default: true, indexed)
- **Indexes**: `{ categoryId: 1, isActive: 1 }`, `{ slug: 1 }` (unique)

### 3.5 `providers`
Extends user account with service marketplace attributes.
- `_id`: ObjectId
- `userId`: ObjectId (ref: `users`, unique, indexed)
- `businessName`: String
- `bio`: String
- `experienceYears`: Number
- `rating`: Number (average rating, e.g. 4.85, indexed)
- `reviewCount`: Number (default: 0)
- `approvalStatus`: String (enum: `PENDING`, `APPROVED`, `REJECTED`, default: `PENDING`, indexed)
- `serviceIds`: [ObjectId] (ref: `services`, indexed)
- `serviceAreaRadiusKm`: Number (default: 15)
- `location`: { type: "Point", coordinates: [Number] } (GeoJSON `[longitude, latitude]`)
- **Indexes**: `{ userId: 1 }` (unique), `{ approvalStatus: 1 }`, `{ location: "2dsphere" }`

### 3.6 `providerServices`
Allows providers to customize offerings and pricing for services they provide.
- `providerId`: ObjectId (ref: `providers`, indexed)
- `serviceId`: ObjectId (ref: `services`, indexed)
- `customPrice`: Number (optional override)
- `customDurationMinutes`: Number (optional override)
- `isActive`: Boolean (default: true)
- **Compound Index**: `{ providerId: 1, serviceId: 1 }` (unique)

### 3.7 `availability`
Defines provider weekly working hours and booking slot intervals.
- `providerId`: ObjectId (ref: `providers`, indexed)
- `dayOfWeek`: Number (0 = Sunday, 1 = Monday, ... 6 = Saturday)
- `startTime`: String ("09:00")
- `endTime`: String ("18:00")
- `slotDurationMinutes`: Number (default: 60)
- `breakTimes`: [{ start: String, end: String }]
- `isActive`: Boolean (default: true)
- `blackoutDates`: [Date]
- **Compound Index**: `{ providerId: 1, dayOfWeek: 1 }`

### 3.8 `addresses`
Customer delivery and service locations.
- `userId`: ObjectId (ref: `users`, indexed)
- `label`: String ("Home", "Office", "Apartment")
- `street`: String (required)
- `landmark`: String
- `city`: String (required)
- `state`: String (required)
- `postalCode`: String (required)
- `latitude`: Number
- `longitude`: Number
- `isDefault`: Boolean (default: false)
- **Indexes**: `{ userId: 1 }`

### 3.9 `bookings`
Central transactional record for a scheduled service.
- `_id`: ObjectId
- `bookingNumber`: String (unique, e.g. "BK-2026-89412", indexed)
- `customerId`: ObjectId (ref: `users`, indexed)
- `providerId`: ObjectId (ref: `providers`, indexed)
- `serviceId`: ObjectId (ref: `services`, indexed)
- `addressId`: ObjectId (ref: `addresses`)
- `scheduledDate`: String ("YYYY-MM-DD", indexed)
- `scheduledTimeSlot`: String ("10:00 - 11:00")
- `status`: String (enum: `PENDING`, `ACCEPTED`, `ON_THE_WAY`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, default: `PENDING`, indexed)
- `totalAmount`: Number (authoritative calculated price, e.g. 499)
- `currency`: String (default: "INR")
- `paymentStatus`: String (enum: `PENDING`, `PAID`, `FAILED`, `REFUNDED`, default: `PENDING`, indexed)
- `notes`: String
- `cancellationReason`: String
- `cancelledBy`: ObjectId (ref: `users`)
- `createdAt`, `updatedAt`: Timestamps
- **Indexes**: 
  - `{ customerId: 1, status: 1 }`
  - `{ providerId: 1, scheduledDate: 1, status: 1 }`
  - `{ bookingNumber: 1 }` (unique)

### 3.10 `bookingStatusHistory`
Audit trail of every state change for a booking.
- `bookingId`: ObjectId (ref: `bookings`, indexed)
- `fromStatus`: String
- `toStatus`: String
- `changedBy`: ObjectId (ref: `users`)
- `notes`: String
- `timestamp`: Date (default: Date.now)

### 3.11 `payments` & `paymentTransactions`
- `payments`:
  - `bookingId`: ObjectId (ref: `bookings`, unique, indexed)
  - `customerId`: ObjectId (ref: `users`, indexed)
  - `orderId`: String (Gateway order id, e.g. "order_r932x...")
  - `paymentId`: String (Gateway payment capture id)
  - `amount`: Number
  - `currency`: String (default: "INR")
  - `status`: String (enum: `CREATED`, `AUTHORIZED`, `CAPTURED`, `FAILED`, `REFUNDED`)
  - `gateway`: String ("RAZORPAY" | "STRIPE")
- `paymentTransactions`:
  - `paymentId`: ObjectId (ref: `payments`, indexed)
  - `event`: String
  - `idempotencyKey`: String (unique, indexed)
  - `rawPayload`: Object
  - `createdAt`: Date

### 3.12 `reviews`
- `bookingId`: ObjectId (ref: `bookings`, unique, indexed)
- `customerId`: ObjectId (ref: `users`, indexed)
- `providerId`: ObjectId (ref: `providers`, indexed)
- `serviceId`: ObjectId (ref: `services`, indexed)
- `rating`: Number (1 to 5, indexed)
- `comment`: String
- `providerReply`: String
- `createdAt`: Date
- **Indexes**: `{ providerId: 1, rating: -1 }`, `{ customerId: 1 }`

### 3.13 `notifications`
- `userId`: ObjectId (ref: `users`, indexed)
- `title`: String
- `message`: String
- `type`: String (enum: `BOOKING_NEW`, `BOOKING_ACCEPTED`, `BOOKING_CANCELLED`, `STATUS_UPDATE`, `PAYMENT_SUCCESS`, `REVIEW_REQUEST`)
- `dataPayload`: Object (e.g. `{ bookingId: "..." }`)
- `isRead`: Boolean (default: false, indexed)
- `createdAt`: Date
- **Indexes**: `{ userId: 1, isRead: 1, createdAt: -1 }`

### 3.14 `sessions`
- `userId`: ObjectId (ref: `users`, indexed)
- `refreshTokenHash`: String (indexed)
- `deviceInfo`: String
- `ipAddress`: String
- `userAgent`: String
- `isValid`: Boolean (default: true)
- `expiresAt`: Date (TTL index for automatic purge)
- **Indexes**: `{ userId: 1, isValid: 1 }`, `{ expiresAt: 1 }` (TTL: 0)

### 3.15 `auditLogs`
- `actorId`: ObjectId (ref: `users`, indexed)
- `actorRole`: String
- `action`: String (indexed)
- `resourceType`: String (e.g. "BOOKING", "PROVIDER", "USER")
- `resourceId`: String (indexed)
- `result`: String ("SUCCESS" | "FAILURE")
- `ipAddress`: String
- `userAgent`: String
- `details`: Object (scrubbed of passwords and secrets)
- `timestamp`: Date (default: Date.now, indexed)
