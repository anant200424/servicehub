# ServiceHub Enterprise Security Architecture

## 1. Security Overview

ServiceHub implements defense-in-depth across the web frontend, Express API gateway, MongoDB database, Qdrant vector database, and AI pipelines.

---

## 2. Threat Mitigation Matrix

| Vulnerability / Attack Vector | Mitigation in ServiceHub |
|---|---|
| **Direct Prompt Injection** | Multi-pattern regex filter (`isPromptInjectionAttempt`) routes jailbreaks directly to `SAFETY_DEFENSE`. |
| **Indirect Prompt Injection** | Retrieved RAG chunks are treated strictly as UNTRUSTED DATA, injected under explicit XML data barriers with system prompt override prevention. |
| **Credential & Secret Leakage** | Passwords, hashes (`$2a$`), OTPs, CVVs, and JWT keys are excluded from chat prompts, responses, and audit logs. |
| **BOLA / IDOR Attacks** | Object-level ownership validation enforced at the Mongoose repository layer in all tools. |
| **Action Token Hijacking** | Confirmation tokens (`act_...`) check user identity upon consumption; tokens cannot be used across users. |
| **Replay Attacks** | `consumePendingAction` immediately removes the token upon first use; subsequent requests fail with `CONFIRMATION_EXPIRED`. |
| **Unrestricted Tool Execution** | LLM is strictly constrained to 11 registered tools; arbitrary shell, filesystem, eval, or HTTP execution is blocked. |
| **Payment Fraud** | Zero payment card data touches the LLM or chat server; Razorpay HMAC-SHA256 signature verification occurs strictly server-side. |
| **Malicious File Ingestion** | Uploads restricted to PDF, TXT, MD, JSON with strict magic byte and MIME checks, capped at 10MB. |
| **Audit Logging** | High-impact actions (bookings, payments, uploads, cancellations) recorded in MongoDB with actor ID, IP, and timestamp. Passwords, OTPs, and tokens are scrubbed. |
