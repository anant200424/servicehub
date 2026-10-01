# ServiceHub Authorization Model & RBAC

## 1. Principles

1. **Server-Side Enforcement**: The LLM never decides whether an action is authorized. Identity is derived strictly from the verified JWT bearer token attached to the request.
2. **Never Trust the Client**: Frontend payload fields such as `userId`, `role`, or `customerId` are ignored during authorized operations. The backend always extracts `req.user.id` and `req.user.role`.
3. **BOLA / IDOR Defense**: Every resource operation checks that `resource.customerId === authenticatedUser.id` or `resource.providerId === authenticatedUser.providerId` unless the role is `ADMIN` or `SUPER_ADMIN`.

---

## 2. Role Matrix

| Capability | Guest | Customer | Provider | Admin / SuperAdmin |
|---|:---:|:---:|:---:|:---:|
| Search Services & Providers | ✅ | ✅ | ✅ | ✅ |
| Query Public FAQs & Knowledge | ✅ | ✅ | ✅ | ✅ |
| View Personal Bookings | ❌ | ✅ (Own only) | ✅ (Own only) | ✅ (All) |
| Book Verified Service | ❌ (Redirects to Login) | ✅ | ❌ | ✅ |
| Cancel Booking | ❌ | ✅ (Own only) | ❌ | ✅ |
| Create Payment Order | ❌ | ✅ (Own only) | ❌ | ✅ |
| Upload Knowledge Documents | ❌ | ❌ | ❌ | ✅ |
| Reindex / Delete Knowledge | ❌ | ❌ | ❌ | ✅ |
| View System Audit Logs | ❌ | ❌ | ❌ | ✅ |

---

## 3. Safe Public Guest Mode

When an unauthenticated guest requests private data (e.g. "Show my bookings", "Cancel my booking", "Book a plumber"):
- The Agent intercepts the intent before invoking any private tool.
- The pipeline returns an `AUTH_REQUIRED` route with friendly action buttons:
  - `[ 🔑 Sign In Now ]` (Routes to `/login`)
  - `[ ✨ Create Free Account ]` (Routes to `/signup`)
  - `[ 🚿 Browse Catalog as Guest ]` (Routes to `/services`)
