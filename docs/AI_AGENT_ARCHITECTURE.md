# ServiceHub AI Agent Architecture

## 1. Executive Overview

The ServiceHub AI Agent is an enterprise-grade, controlled autonomous workflow engine embedded within the ServiceHub ecosystem. It replaces brittle, conversational chatbots with a multi-step planning and tool-calling agent capable of understanding user intent, selecting approved business tools, enforcing server-side authorization, requesting explicit user confirmation for high-impact actions, and executing authoritative backend operations.

```
USER REQUEST (Text or Voice)
        ↓
INPUT NORMALIZATION & ENTROPY CHECK
        ↓
ABUSE & PROMPT INJECTION DEFENSE (Fast Exit)
        ↓
GIBBERISH DETECTION (Entropy & Consonant Clustered Filtering)
        ↓
GREETING & HINGLISH CAPABILITIES FAST-PATH
        ↓
ACTION INTENT CLASSIFICATION
  ├─ Action / Booking / Cancellation / Payment → AI AGENT PIPELINE
  └─ Informational Question → FAQ Cache → Qdrant Vector Retrieval → LLM Grounding
        ↓
[AI AGENT PIPELINE]
  1. Planning & Intent Mapping
  2. Tool Selection from Central Tool Registry
  3. Pre-execution Authorization & Ownership Verification (BOLA/IDOR Defense)
  4. Risk Classification Check
     ├─ READ / LOW_RISK_WRITE → Autonomous Execution
     └─ CONFIRMATION_REQUIRED / HIGH_RISK → Generate Action Token & Confirmation Card
  5. User Explicit Decision ([ Confirm ] / [ Cancel ])
  6. Atomic Backend Execution (BookingService / PaymentService / CatalogService)
  7. Result Verification & Doorstep Completion OTP Generation
  8. Structured Card Presentation (BookingCard / PaymentCard / ConfirmationCard)
  9. Safe Conversation Audit & Persistence
```

---

## 2. Loop Prevention & Safeguards

The Agent loop is strictly capped to `AGENT_MAX_STEPS = 8` (configurable via `env.AGENT_MAX_STEPS`).
- Every tool step is logged with tool name, execution status, latency, and sanitized parameters.
- If the agent reaches 8 steps without reaching a terminal confirmation or result state, execution halts safely and returns an informative fallback message, preventing infinite execution cycles or excessive resource consumption.

---

## 3. High-Impact Action Confirmation Model

High-impact business operations are never executed silently without human-in-the-loop consent:
- **Booking Creation**: Generates an authoritative pending action token (`act_...`) with estimated total price, date, time slot, and assigned technician. Renders an interactive structured `ConfirmationCard` with `[ Confirm Booking ]` and `[ Cancel ]`.
- **Booking Cancellation**: Verifies customer ownership, shows cancellation consequences, and requests explicit user confirmation.
- **Payment Initiation**: Prepares a Razorpay Escrow order with verified amount and currency; checkout proceeds only via verified payment UI with server-side HMAC-SHA256 signature validation.

Action tokens have a 15-minute Time-To-Live (TTL) and are single-use (`consumePendingAction`), preventing replay attacks.
