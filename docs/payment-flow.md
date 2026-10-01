# ServiceHub — Payment Flow & Gateway Integration Architecture

## 1. Zero-Trust Payment Architecture

In ServiceHub, client applications (Web and Mobile) are strictly prohibited from dictating financial values. 

**Strict Architectural Mandates**:
1. **No Client Pricing**: The frontend never sends `amount`, `price`, `tax`, or `discount`. The frontend only submits `serviceId`, `providerId`, `scheduledDate`, and `addressId`.
2. **Authoritative Calculation**: The backend queries the canonical `services` and `providerServices` collections, applies verified platform fees and statutory tax rates, and generates an immutable `payments` record.
3. **Double Verification**: A payment is never marked as `PAID` based on client claims alone. The backend requires either a cryptographic HMAC-SHA256 signature verification or an authenticated gateway webhook event before updating booking states.

---

## 2. End-to-End Payment Sequence

```
Customer              Frontend                  Backend API               Payment Gateway
   │                      │                          │                            │
   │──Select Service─────►│                          │                            │
   │──Click Checkout─────►│──POST /bookings─────────►│                            │
   │                      │  (serviceId, slot, etc.) │──Calculate Pricing         │
   │                      │                          │──Create Pending Booking    │
   │                      │                          │──POST /payments/create-order
   │                      │                          │  (authoritative amount)───►│
   │                      │                          │◄──Return order_id──────────│
   │                      │◄──Return order_id────────│                            │
   │                      │   & amount to client     │                            │
   │                      │                          │                            │
   │◄─Render Gateway SDK──│                          │                            │
   │──Complete Payment───►│                          │                            │
   │                      │──POST /payments/verify──►│                            │
   │                      │  (order_id, payment_id,  │                            │
   │                      │   signature)             │──Verify HMAC-SHA256        │
   │                      │                          │  Signature                 │
   │                      │                          │──Verify Order Amount       │
   │                      │                          │──Mark Payment: PAID        │
   │                      │                          │──Mark Booking: PENDING     │
   │                      │◄──Payment Verified───────│                            │
   │◄─Show Confirmation───│                          │                            │
   │                      │                          │◄──POST /payments/webhook───│
   │                      │                          │  (Async confirmation)      │
   │                      │                          │──Idempotency Check         │
   │                      │                          │──Log Transaction           │
```

---

## 3. Cryptographic Signature Verification

For gateway payments (e.g. Razorpay or Stripe):
- The frontend receives an `order_id` from the backend.
- Once the user authorizes the transaction, the gateway SDK yields a `payment_id` and a cryptographic `signature`.
- The frontend sends these tokens to `/api/v1/payments/verify`.
- The backend reconstructs the digest:
  ```typescript
  const expectedSignature = crypto
    .createHmac('sha256', process.env.PAYMENT_KEY_SECRET!)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const isValid = crypto.timingSafeEqual(
    Buffer.from(expectedSignature, 'utf-8'),
    Buffer.from(clientSignature, 'utf-8')
  );

  if (!isValid) {
    throw new BadRequestError('Invalid payment signature. Transaction rejected.');
  }
  ```
- By using `crypto.timingSafeEqual`, the platform is protected against timing attacks.

---

## 4. Webhook Handling & Idempotency

Webhooks handle cases where the user's browser closes before the frontend verification request executes.

1. **Endpoint**: `POST /api/v1/payments/webhook`
2. **Signature Check**: Validates the `X-Razorpay-Signature` or `Stripe-Signature` header against the raw webhook body.
3. **Idempotency**:
   - Every webhook carries an event ID (e.g. `evt_912384712`).
   - The backend looks up `paymentTransactions.findOne({ idempotencyKey: eventId })`.
   - If present, the backend immediately responds with `200 OK` without re-processing.
   - If not present, the backend processes the event within a MongoDB transaction, updates `payments` and `bookings`, logs the event into `paymentTransactions`, and responds with `200 OK`.
