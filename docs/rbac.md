# ServiceHub — Role-Based Access Control (RBAC) & Permissions Matrix

## 1. Architectural Philosophy

Access control in ServiceHub operates on two distinct layers:
1. **Functional RBAC (Permissions)**: Verifies whether an actor has the capability to perform an action (e.g. `bookings:update`).
2. **Object-Level Authorization (Ownership & Scope)**: Verifies whether the actor has the authority to perform that action on the **specific target entity** (e.g. Booking `BK-89412`).

Frontend UI controls (like hiding a "Cancel Booking" button) are strictly visual conveniences. Every backend API endpoint independently resolves and asserts permissions.

---

## 2. Roles & Permissions Matrix

| Permission Key | Description | SUPER_ADMIN | ADMIN | MANAGER | SUPPORT | PROVIDER | CUSTOMER |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|
| `users:read` | Read user records | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| `users:update` | Update user status | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| `users:delete` | Soft delete user | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `roles:manage` | Assign roles & permissions | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `services:read` | View service catalog | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `services:create` | Add new catalog service | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| `services:update` | Edit service rates/terms | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| `services:delete` | Deactivate catalog service | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| `categories:manage` | Create/edit categories | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| `providers:read` | View provider directory | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `providers:approve` | Approve/reject provider | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| `providers:update` | Update provider profile | ✅ | ✅ | ✅ | ❌ | ✅ (Self) | ❌ |
| `availability:read` | View provider calendar | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `availability:update`| Set working slots | ✅ | ✅ | ❌ | ❌ | ✅ (Self) | ❌ |
| `bookings:create` | Initiate service booking | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ |
| `bookings:read` | View bookings | ✅ (All)| ✅ (All)| ✅ (Scope)| ✅ (All)| ✅ (Assigned)| ✅ (Own) |
| `bookings:update` | Change booking status | ✅ | ✅ | ✅ | ❌ | ✅ (Assigned)| ❌ |
| `bookings:cancel` | Cancel booking | ✅ | ✅ | ✅ | ❌ | ✅ (Assigned)| ✅ (Own) |
| `payments:read` | View payment records | ✅ | ✅ | ✅ | ✅ | ✅ (Own) | ✅ (Own) |
| `payments:create` | Initialize payment order | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ |
| `payments:refund` | Issue customer refund | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| `reviews:create` | Submit service review | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ (Completed) |
| `reviews:moderate`| Hide/delete reviews | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| `audit_logs:read` | View audit trail | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |

---

## 3. Object-Level Ownership Rules (IDOR / BOLA Prevention)

Even when a user possesses the required permission, domain services enforce the following ownership assertions:

```typescript
// Example: Booking Authorization Guard
export function authorizeBookingAccess(booking: IBooking, user: AuthenticatedUser): void {
  // Super Admin & Admin have platform-wide access
  if (user.role === 'SUPER_ADMIN' || user.role === 'ADMIN') {
    return;
  }
  
  // Customer can only access their own bookings
  if (user.role === 'CUSTOMER' && booking.customerId.toString() === user.id) {
    return;
  }
  
  // Provider can only access bookings assigned to them
  if (user.role === 'PROVIDER' && booking.providerId.toString() === user.providerId) {
    return;
  }
  
  throw new ForbiddenError('You do not have permission to access this booking');
}
```

### 3.1 Customer Boundary
- Cannot view, cancel, or modify another customer's booking.
- Cannot view or delete another customer's saved addresses.
- Cannot post a review for a booking they did not participate in.

### 3.2 Provider Boundary
- Cannot see customer bookings that are assigned to a competitor.
- Cannot alter their own verification/approval status.
- Cannot change prices on platform-wide catalog services.
