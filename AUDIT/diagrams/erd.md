# Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USER ||--o{ BOOKING : places
    USER ||--o{ ADDRESS : owns
    USER ||--o{ NOTIFICATION : receives
    USER ||--o| PROVIDER : profile
    USER ||--o{ SUPPORT_TICKET : creates
    USER ||--o{ REFUND_REQUEST : requests

    PROVIDER ||--o{ BOOKING : accepts
    PROVIDER ||--o{ KYC_DOCUMENT : submits
    PROVIDER ||--o{ OPERATIONAL_ALERT : associated_with

    BOOKING ||--o| PAYMENT : transactions
    BOOKING ||--o| REVIEW : receives
    BOOKING ||--o{ REFUND_REQUEST : disputes
    BOOKING ||--o{ OPERATIONAL_ALERT : triggers

    SUPPORT_TICKET ||--o| BOOKING : references
    REFUND_REQUEST ||--o| PAYMENT : refunds

    USER {
        string _id PK
        string email UK
        string role
        string status
        date createdAt
    }

    PROVIDER {
        string _id PK
        string userId FK
        string businessName
        string city
        float rating
        int reviewCount
        string approvalStatus
    }

    BOOKING {
        string _id PK
        string bookingNumber UK
        string customerId FK
        string providerId FK
        string serviceId FK
        float totalAmount
        string status
        date scheduledDate
    }

    PAYMENT {
        string _id PK
        string bookingId FK
        float amount
        string status
        string transactionId
    }

    REFUND_REQUEST {
        string _id PK
        string refundNumber UK
        string bookingId FK
        string customerId FK
        float requestedAmount
        float approvedAmount
        string status
    }

    OPERATIONAL_ALERT {
        string _id PK
        string type
        string severity
        string status
        string dedupKey UK
        date triggeredAt
    }
```
