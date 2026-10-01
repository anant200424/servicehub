# ServiceHub — End-to-End User Journeys & Lifecycle Flows

## 1. Primary Customer Journey

```
Landing Page
    ↓
Search Service (e.g. "Haircut")
    ↓
Service Listing & Filters (Location, Rating, Price)
    ↓
Provider Profile & Reviews
    ↓
Select Service ("Classic Men's Haircut")
    ↓
Select Date & Live Slot ("2026-09-25", "10:00 - 11:00 AM")
    ↓
Select / Add Address ("Flat 402, Rosewood Apts")
    ↓
Booking Summary (Authoritative Price Calculation)
    ↓
Payment (Gateway Order Creation & Verification)
    ↓
Booking Confirmation (Real-time DB Record Created)
    ↓
Provider Acceptance (Status: ACCEPTED)
    ↓
Provider En Route (Status: ON_THE_WAY)
    ↓
Service Commenced (Status: IN_PROGRESS)
    ↓
Service Finished (Status: COMPLETED)
    ↓
Customer Review & Rating
    ↓
My Bookings History & Invoice
```

---

## 2. Real Haircut Example Walkthrough

1. **Discovery**:
   - Customer opens ServiceHub Landing page.
   - Types "Haircut" in the search bar or clicks the **Haircut & Grooming** category card.
   - The platform navigates to `/services/haircut-grooming`.
2. **Provider Selection**:
   - Customer views verified local barbers (e.g., "The Grooming Lounge", Rating 4.9, 140 reviews).
   - Customer clicks the provider card to view full profile, specialties, and customer testimonials.
3. **Slot Booking**:
   - Customer picks "Classic Fade & Beard Trim" (Duration: 45 min, Authoritative Price: ₹499).
   - Date picker requests available slots via `/api/v1/providers/:id/availability?date=2026-09-25`.
   - Customer selects the 10:00 AM slot (backend verifies slot is not already reserved).
4. **Checkout & Payment**:
   - Customer selects saved address or inputs a new address with landmark.
   - Clicks "Proceed to Checkout".
   - Backend calculates price + standard tax = ₹588 total.
   - Backend initializes payment order and presents payment modal.
   - Upon successful client completion, frontend submits signature to `/api/v1/payments/verify`.
   - Backend validates signature via crypto SHA256, marks payment `PAID`, transitions booking to `PENDING`.
5. **Provider Execution**:
   - Provider receives push/in-app notification: "New Haircut Booking #BK-2026-01".
   - Provider reviews location and accepts booking (`PENDING` -> `ACCEPTED`).
   - On appointment date, provider clicks "On The Way" (`ACCEPTED` -> `ON_THE_WAY`). Customer receives notification with provider ETA.
   - Upon arrival, provider clicks "Start Service" (`ON_THE_WAY` -> `IN_PROGRESS`).
   - After haircut completion, provider clicks "Mark Completed" (`IN_PROGRESS` -> `COMPLETED`).
6. **Feedback Loop**:
   - Customer receives notification: "How was your haircut with The Grooming Lounge?".
   - Customer submits 5-star rating with comments.
   - Provider's average rating and review counter update atomically.

---

## 3. Provider Onboarding & Approval Workflow

```
Provider Registration (/register)
    ↓
Submit Business Details, Bio, & Service Specialties
    ↓
Initial Status: PENDING_APPROVAL
    ↓
Admin Dashboard Review (/admin/providers)
    ↓
Admin Verifies Credentials & Experience
    ↓
Admin Clicks "Approve Provider" (/api/v1/admin/providers/:id/status)
    ↓
Provider receives notification "Account Approved"
    ↓
Provider Configures Weekly Working Slots (/provider/availability)
    ↓
Provider Appears in Public Discovery Directory
```

---

## 4. Cancellation & Dispute Flow

- **Customer Cancellation**:
  - Allowed prior to `ON_THE_WAY` status.
  - Customer triggers "Cancel Booking", providing a mandatory cancellation reason.
  - Backend updates status to `CANCELLED`.
  - Backend triggers refund event via `paymentService.refundBooking(...)`.
  - Notification sent to Provider.
  - Reserved calendar slot is automatically released back to available inventory.
- **Provider Cancellation**:
  - If emergency occurs, provider cancels with reason.
  - Full automated refund is scheduled for customer, accompanied by priority re-booking options.
