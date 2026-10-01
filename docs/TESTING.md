# ServiceHub Automated Testing Guide

## 1. Overview

ServiceHub provides a full suite of automated unit, integration, and security tests built on Node.js native test runner via `tsx --test`.

---

## 2. Test Execution Commands

Run all AI test suites:
```powershell
cd c:\Users\Admin\Desktop\service\backend
npx tsx --test tests/agent.test.ts tests/rag-pipeline.test.ts tests/security.test.ts
```

Run individual suites:
- **Agent & Tool Registry**:
  ```powershell
  npx tsx --test tests/agent.test.ts
  ```
- **RAG & Vector Retrieval**:
  ```powershell
  npx tsx --test tests/rag-pipeline.test.ts
  ```
- **Security & Prompt Injection**:
  ```powershell
  npx tsx --test tests/security.test.ts
  ```
- **Core Backend Integration**:
  ```powershell
  npm test
  ```

---

## 3. Test Coverage Breakdown

### `agent.test.ts`
1. Tool registry definitions and schema validation.
2. Unregistered tool rejection (shell commands, DB drops).
3. Authentication requirements for private tools.
4. BOLA/IDOR cross-user booking access defense.
5. Confirmation token creation, single-use consumption, and replay prevention.
6. User explicit cancellation of pending high-impact actions.
7. `AGENT_MAX_STEPS = 8` loop prevention.

### `rag-pipeline.test.ts`
1. 384-dimensional local vector embedding generation.
2. Ingestion, chunking, and Qdrant storage with SHA-256 checksums.
3. Duplicate document detection via checksum.
4. Qdrant cosine similarity search with score threshold filtering.
5. Deterministic fast-path FAQ lookup bypassing LLM.
6. Fast-path routing for greetings and gibberish.

### `security.test.ts`
1. Direct prompt injection interception without secret leakage.
2. Password and credential masking in chat responses.
3. BOLA/IDOR cross-tenant cancellation rejection.
4. Confirmation action token replay attack prevention.
5. Cross-user action token hijacking prevention.
