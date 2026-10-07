# Sequence Diagram: End-to-End Booking Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant FE as React Web Frontend
    participant Gateway as Express API Gateway
    participant BookingSvc as Booking Service
    participant PaySvc as Payment Service
    participant AlertSvc as Operational Alert Center
    actor Provider

    Customer->>FE: Select Service & Slot
    FE->>Gateway: POST /api/bookings (Create Intent)
    Gateway->>BookingSvc: createBooking(params)
    BookingSvc-->>Gateway: Booking Created (Status: PENDING)
    Gateway-->>FE: Booking Summary & Payment Order
    
    Customer->>FE: Pay via Razorpay Gateway
    FE->>Gateway: POST /api/payments/verify
    Gateway->>PaySvc: verifyPayment(signature)
    PaySvc-->>BookingSvc: Mark Payment Confirmed
    BookingSvc-->>Provider: Real-time Dispatch Notification
    
    alt Provider accepts within 30 mins
        Provider->>Gateway: PATCH /api/bookings/:id/status (CONFIRMED)
        Gateway->>BookingSvc: Status -> CONFIRMED
    else SLA Timeout (> 30 mins)
        AlertSvc->>AlertSvc: evaluateSlaBreaches()
        AlertSvc->>AlertSvc: Create WARNING Operational Alert
        Note over AlertSvc: Escalates to CRITICAL at 60 mins
    end
```
