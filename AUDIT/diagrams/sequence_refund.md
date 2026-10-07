# Sequence Diagram: Refund & Dispute Escalation Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant FE as Customer Web Portal
    participant Gateway as Express API
    participant RefundSvc as Refund Service
    participant AlertSvc as Operational Alert Service
    actor Admin as Operations Admin

    Customer->>FE: Request Refund for Cancelled/Disputed Job
    FE->>Gateway: POST /api/refunds/request
    Gateway->>RefundSvc: requestRefund(bookingId, amount, reason)
    RefundSvc->>RefundSvc: Calculate remaining refundable balance
    RefundSvc-->>Gateway: Refund Created (Status: REQUESTED, ID: RFND-2026-XXXX)
    Gateway-->>FE: Refund Request Acknowledged

    alt Review within SLA (< 24h)
        Admin->>Gateway: PATCH /api/refunds/admin/:id/decision (APPROVE)
        Gateway->>RefundSvc: approveRefund(amount)
        RefundSvc->>RefundSvc: Dispatch settlement (Idempotent)
        RefundSvc-->>Admin: Status -> PROCESSED
    else Review Overdue (> 24h)
        AlertSvc->>AlertSvc: Trigger REFUND_REVIEW_OVERDUE alert
        AlertSvc-->>Admin: Operational Alert in Center
    end
```
