# Master Codebase Audit Prompt (generic)

This is the project-agnostic version. It suits any future trainee or project. To tailor it, add a PART B with the project context, stack-specific tools, the 5 critical calculations/rules to execute, AI/RAG specifics, security specifics and claims to verify. The per-trainee files in this folder are the ready-to-run, self-contained versions.

---

## PART A â€” MASTER CODEBASE AUDIT PROMPT (same for every trainee)

> **How to run:** Check out **both** the frontend and backend at the exact commits deployed on staging, in one parent folder. Open that folder in your coding agent (Claude Code, Cursor Agent, Copilot Agent or equivalent). Paste **PART A + PART B** as one message. Let it run to completion. Do not edit its output by hand. Zip the generated `AUDIT/` folder and submit it.

---

### A1. Your role

You are a principal software architect, application-security engineer and AI/RAG engineer doing an **independent, evidence-only audit** of this codebase. The reviewers already have the submitted documents and screenshots. Your job is to show them **what the code actually does**, not what the documents say it does.

### A2. Non-negotiable rules

1. **Read-only.** Do not modify, format, refactor, commit, push, or "fix" anything in the source. Do not update lockfiles. Run tools with `npx`/`pnpm dlx`/`uvx`/`go run`/docker, or install them into a temp folder outside the repo. Write only inside `./AUDIT/`.
2. **Never touch shared or production systems.** No migrations, seeds, deletes or load tests against staging/production databases or APIs. Local, disposable resources only (for example a local Docker DB). If a check would need a shared system, mark it `NOT RUN â€“ needs shared env`.
3. **Secrets must never appear in the output.** For any secret, token, password, key, connection string or personal data you find, report only: the file path, the line, the key name, the type, the length, and a mask (the first 2 characters followed by `â€¦`). Never print a full value, even partially beyond that mask. This also applies to the raw logs in `AUDIT/raw/`: redact them before saving.
4. **Evidence or it didn't happen.** Every finding cites `path/to/file.ext:line` and/or a saved command log in `AUDIT/raw/`. Label every statement with one of:
   - `VERIFIED` â€” you ran it or read the code;
   - `INFERRED` â€” reasoned from code, not executed;
   - `NOT CHECKED` â€” with the reason.
5. **No self-grading and no marketing.** Do not give scores, "% complete", "production-ready", "enterprise-grade", "robust", "world-class" or similar. Any percentage must show its numerator, denominator and formula. Counts beat adjectives.
6. **Don't trust the docs.** Treat README/`docs/`/previous audit `.md` files as **claims to test**, not facts. Section 16 is a claim-versus-code table.
7. **Be exhaustive, not illustrative.** When asked for a list (routes, endpoints, entities, env keys, AI call sites), give the complete list, not "e.g.". If it is truly huge (>300 rows), put the full list in `AUDIT/raw/*.csv` and summarise in the report.
8. **If a tool is unavailable,** say so, then do the best manual equivalent (grep/AST reading) and label the result `INFERRED`.

### A3. Output â€” create exactly these files

```
AUDIT/
  CODEBASE_AUDIT.md          # the main report, sections 0â€“17 below, in this order
  audit_summary.json         # machine-readable summary (schema in section 17)
  findings.csv               # one row per finding: id,severity,area,title,evidence,impact,fix,backlog_task_id
  routes_frontend.csv        # every UI route
  endpoints_backend.csv      # every API endpoint
  fe_be_wiring.csv           # every FEâ†’BE call matched (or not) to an endpoint
  env_keys.csv               # every env/config key (masked)
  dependencies_vulns.csv     # every vulnerable dependency
  diagrams/                  # mermaid .md files: architecture, ERD, class diagrams, sequence of 2 key journeys
  raw/                       # redacted raw outputs of every command you ran (one file per command)
```

**Severity scale for findings:**
- **Critical** â€” exploitable security issue, data loss, cross-tenant/PII leak, money or clinical/legal miscalculation, auth bypass.
- **High** â€” broken core workflow, missing server-side authorisation, fake/hard-coded business data shown as real, no tests on critical logic.
- **Medium** â€” structural or maintainability problems that will cause defects.
- **Low** â€” conventions or hygiene.
- **Info.**

Each finding: `ID | Severity | Area | Title | Evidence (file:line / raw log) | Impact | Recommended fix | Related backlog task ID (from the trainee's Completion Backlog, if one matches)`.

---

### A4. The audit â€” sections to produce in `CODEBASE_AUDIT.md`

#### 0. Identity & reproducibility

- For each repo: git remote (with credentials stripped), branch, full `HEAD` SHA, commit date, author count, whether the working tree is dirty, the tag if any, and total commit count. Also list the last 20 commits (`git log --oneline -20`).
- State plainly whether this SHA matches the SHA submitted for staging. If there is more than one candidate branch (for example `main`, `UAT`, a personal branch), list each one with `git rev-list --count A..B` in both directions.
- Toolchain versions actually required (engines, `.nvmrc`, `go.mod`, `pom.xml`/`build.gradle`, `pubspec.yaml`, Angular/Next/Flutter versions).

#### 1. Inventory

- Directory tree to depth 4, excluding `node_modules`, `.git`, `build`, `dist`, `.dart_tool`, `target` and `vendor`.
- Lines of code by language (use `cloc` or `tokei`), split into source, tests, generated code and config.
- The 25 largest source files by LOC. Any file over 500 lines is flagged.
- Committed binaries, dumps, `.env*`, `*.pem`, `*.key`, `*.sql` with data, uploads, screenshots, zips.
- Monorepo/workspace layout, and packages or apps that exist but are unused.

#### 2. Build, lint & type health (run them)

- Clean install â†’ build â†’ lint â†’ type-check â†’ test, for FE and BE separately. Save each raw output.
- For each step: exit code, error count and warning count.
- Strictness settings: TypeScript `strict`, `noImplicitAny`; Java `-Xlint`; Go `vet`; Dart `analysis_options`.
- Counts of: `any` / `as any` / `@ts-ignore` / `eslint-disable` / `// nolint` / `@SuppressWarnings`; `console.log` / `print` / `fmt.Println` in non-test code; `TODO` / `FIXME` / `HACK`; blocks of commented-out code.
- Dead code and unused exports/dependencies (`knip`, `ts-prune`, `depcheck`, `staticcheck`, or IDE inspections).

#### 3. Architecture & layering

- Draw the **actual** architecture as a mermaid diagram (`diagrams/architecture.md`): apps, services, DBs, caches, queues, object storage, external APIs and LLM providers, with arrows labelled by protocol.
- Module/dependency graph (`madge`, `dependency-cruiser`, `go mod graph` + package imports, `jdeps`, Nx graph). Report:
  - circular dependencies, with the full cycle paths;
  - **layer violations**, for example controllers or UI components that query the DB or ORM directly, business rules inside controllers or components, and domain code importing framework or HTTP types.
- Is this a modular monolith, layered monolith, microservices, or "one folder per screen"? Give evidence.
- Complexity: the 20 functions with the highest cyclomatic complexity, and every function over 80 lines. Code duplication percentage from `jscpd` (or equivalent), plus the top 15 duplicated blocks.
- Config and feature flags: where they live, and whether environments are separated.

#### 4. Object model â€” classes, sub-classes, interfaces, patterns

- Inventory every class, interface, abstract class, enum and type alias in the domain/service layers (full list in `raw/classes.csv`: name, kind, file:line, extends, implements, #methods, LOC).
- Class hierarchy mermaid `classDiagram`s (`diagrams/classes_*.md`) for each bounded context. Flag:
  - inheritance deeper than 2 levels;
  - base classes with a single subclass (pointless abstraction);
  - "god" classes/services (over 15 public methods or over 400 LOC);
  - anaemic domain models (entities with no behaviour, and all rules in services).
- Separation of **Entity vs DTO vs View-model**:
  - Are ORM entities returned directly from APIs? (That is an over-exposure risk.)
  - Is mapping centralised?
- **SOLID and patterns:**
  - where dependency injection is used and where it is bypassed (`new Service()` inside handlers);
  - Repository/Unit-of-Work, Strategy (for example provider adapters), Factory, State-machine (workflow statuses) â€” present or missing;
  - status fields that are free strings instead of enums or state machines, with the allowed transitions enforced (or not) server-side.
- Magic numbers and strings in business logic (rates, limits, thresholds, role names). List them with file:line.

#### 5. Frontend architecture & state management

- **Route table** (`routes_frontend.csv`): path â†’ component â†’ lazy-loaded? â†’ route guard â†’ roles allowed (from code) â†’ the API calls made on load. Flag routes with no guard, and guards that check only on the client.
- **State management deep-dive** (Redux/RTK, RTK Query, Zustand, Context, TanStack Query, NgRx/Signals, Provider/Riverpod/Bloc â€” whatever is used):
  - store/slice/provider inventory, with the shape of each slice;
  - **normalisation**: are collections stored as `{ids, entities}` (RTK `createEntityAdapter` / normalizr / NgRx Entity) or as nested arrays duplicated across slices? Show examples, and flag the same entity cached in more than one place;
  - server state vs client state: is server data cached with invalidation (RTK Query/TanStack/NgRx effects), or re-fetched and copied into local state per screen?
  - derived data stored instead of computed with memoised selectors; prop-drilling deeper than 3 levels; global state used for local UI state;
  - persistence: what goes into `localStorage`/`sessionStorage`/IndexedDB? **Flag any business, clinical, financial or PII data there, and any tokens there.**
- **View normalisation â€” list / grid / table / detail / form / kanban / dashboard:**
  - Inventory the shared, generic view components (for example `DataTable`, `ListView`, `GridView`/`CardGrid`, `FilterBar`, `Pagination`, `SortHeader`, `EmptyState`, `ErrorState`, `Skeleton`, `ConfirmDialog`, `FormField`, `StatusChip`, `KpiCard`).
  - Build a matrix, **one row per module screen**, with these columns: view types present (list/grid/table/detail/form/kanban/dashboard) | built on the shared component, or bespoke/copy-pasted? | server-side pagination / sort / filter? | filters synced to URL? | empty / loading / error / permission-denied states present? | bulk actions? | export? | column config reusable? | responsive at 360px?
  - Report how many list/table implementations exist vs how many should exist. Name the duplicated ones.
- Forms: which library is used, whether validation is shared with the backend (the same schema, for example zod/yup/class-validator/JSON-schema), and whether error mapping from the API is consistent.
- Design system: tokens (colour, spacing, typography) vs hard-coded values. Count hex colours and px values outside the token files. Theming/dark mode, icon set consistency.
- **Hard-coded / fake data detector.** Grep UI and API code for:
  - literal arrays of objects used as data;
  - numbers rendered directly in JSX/templates;
  - `mock`, `dummy`, `fake`, `faker`, `sample`, `demo`, `lorem`, `placeholder`, `seed`, `Math.random`, `setTimeout`-simulated responses;
  - hard-coded currency, â‚¹/$ amounts, percentages and trend arrows;
  - hard-coded "Connected"/"Verified"/"Operational"/"Certified" badges.

  Put the full list in `raw/hardcoded_data.csv`, with a classification for each row.
- Accessibility: run `axe`/`pa11y`/Lighthouse on locally-running pages (at least one list page, one form and one dashboard per role). Report counts by impact.
- Performance: bundle size per route/chunk (use the build stats), the largest dependencies, code-splitting, image handling, SSR/SSG usage, memoisation hot spots, and re-render issues if detectable.
- i18n readiness (string externalisation) and date/number/currency formatting (INR lakh/crore, IST timezone).

#### 6. Backend & API

- **Endpoint inventory** (`endpoints_backend.csv`): method | path | handler file:line | auth required? | role/permission check (server-side, quote it) | **object-level ownership/tenant check?** | request validation schema? | pagination? | idempotency key on state-changing/money endpoints? | response envelope | error codes | rate-limited?
- **FEâ†”BE wiring truth** (`fe_be_wiring.csv`): every HTTP call in the frontend matched to a backend endpoint. Report:
  - FE calls with no backend endpoint (these are dead or mocked);
  - backend endpoints no FE uses;
  - calls that swallow errors or fall back to mock data on failure.
- API design:
  - REST conventions: nouns, plural resources, correct verbs and status codes;
  - versioning (`/api/v1`);
  - consistency of the error model (RFC 7807 or one defined envelope);
  - filtering/sorting/pagination (cursor vs offset);
  - bulk endpoints; long-running jobs (async 202 + status) vs synchronous heavy work in request handlers.
- OpenAPI/Swagger: does it exist, is it generated or hand-written, and does it drift from the code? List endpoints missing from the spec and spec entries with no code.
- Transactions: multi-step writes (for example approve + ledger + notify) wrapped in DB transactions? Outbox/event pattern? Retries and timeouts on outbound calls? Circuit breakers?
- Background jobs, queues and schedulers:
  - what runs, where, and whether it is durable (in-memory queues and `setInterval` do not survive restarts);
  - whether jobs are idempotent.
- Webhooks: signature verification, replay protection, idempotency.
- Integrations: one adapter per third party, and a **visible mode flag (MOCK/SANDBOX/LIVE)**. For each integration, state what the UI shows vs what the code actually calls.

#### 7. Data layer & normalisation

- Entity/table/collection inventory, with an ERD mermaid (`diagrams/erd.md`): keys, relations and cardinalities.
- **Normalisation review:**
  - repeating groups and JSON/array blobs used for relational data;
  - denormalised copies with no sync strategy;
  - missing foreign keys or references; orphan-prone relations;
  - many-to-many without junction tables;
  - lookup data (statuses, roles, product types) as free text.
- Indexes vs actual query patterns. List the queries doing full scans, `LIKE '%â€¦%'` without a search index, and N+1 loops (ORM calls inside loops).
- Correctness types:
  - money stored as float/double (flag every one);
  - dates without timezone;
  - IDs exposed to users;
  - soft-delete consistency;
  - `created_by` / `updated_by` / `tenant_id` present on every business table.
- Migrations:
  - count, ordering, reversibility, and whether they were squashed or edited after being applied;
  - schema drift between migrations and ORM models;
  - seed/demo data separated from production migrations.
- Multi-tenancy: tenant scoping enforced at query level, row-level security, or not at all. Show one query per module to prove it either way.

#### 8. Business-logic correctness (domain critical paths)

- Find the code for the **five most business-critical calculations and rules** in this product (PART B lists them for your project). For each one:
  - quote the function;
  - write down the correct formula or rule;
  - compute 3 test cases by hand;
  - **run the function locally** with those inputs (a scratch script in `AUDIT/raw/`, not in the repo);
  - report PASS/FAIL with the actual vs expected output.
- Maker-checker / segregation of duties: is it enforced server-side on user identity (not just by hiding buttons)? Show the code path.
- Status/workflow transitions: list every status and the allowed transitions enforced in code. Show one illegal transition and whether the API rejects it.

#### 9. AI, LLM & RAG â€” deep dive

- **AI call-site inventory:** every place an LLM, OCR, embedding, speech or ML model is invoked. For each: file:line, provider/model/version, sync or async, timeout, retries, temperature and other params, streaming, cost/token logging, and the fallback when the call fails.
- **Is it really AI?** Classify each "AI" feature as:
  - `LLM` â€” a real model call;
  - `ML` â€” a trained model;
  - `RULES` â€” deterministic code labelled as AI;
  - `STATIC` â€” a canned or hard-coded response.

  Quote the code.
- **Prompts:** where the templates live (inline strings vs versioned files), system prompts, variable injection, and whether prompts are versioned and logged.
- **Data sent to the model:** exactly which fields go out. Flag PII such as Aadhaar, PAN, bank, health or child data. Is there redaction or masking before the call? What is the data residency of the provider?
- **RAG pipeline (if any; if none, write "No retrieval pipeline exists" and list which features would need one):**
  1. **Ingestion:** sources, parsers, cleaning, deduplication, update/re-index strategy, deletion propagation (right-to-erasure).
  2. **Chunking:** strategy (fixed / recursive / semantic / structure-aware), size, overlap, metadata attached per chunk.
  3. **Embeddings:** model, dimensions, batch size, normalisation, versioning (what happens when the model changes).
  4. **Vector store:** engine (pgvector / OpenSearch / Pinecone / Qdrant / Chroma / in-memory), index type (HNSW/IVF/flat), distance metric, index parameters.
  5. **Retrieval:** top-k, similarity threshold, **metadata filters for tenant, role and record scope (flag any cross-tenant or cross-patient/customer retrieval risk)**, hybrid search (BM25 + dense), query rewriting / HyDE / multi-query, MMR / diversity.
  6. **Reranking:** present or absent; type (cross-encoder such as `bge-reranker`, Cohere Rerank, LLM-as-reranker, reciprocal-rank fusion); top-n after rerank; latency cost.
  7. **Generation & grounding:** context assembly and token budget, citation of sources, "answer only from context" enforcement, refusal when evidence is insufficient, output schema validation (JSON schema/zod/pydantic), confidence scoring (real or hard-coded?).
  8. **Guardrails:**
     - prompt-injection defence, including *indirect* injection via uploaded documents and emails;
     - jailbreak handling, toxic/unsafe output filters;
     - domain-safety rules (for example no autonomous diagnosis or credit decision);
     - human-in-the-loop checkpoints.
  9. **Evaluation:**
     - is there a golden dataset?
     - metrics: retrieval recall@k / MRR / nDCG, faithfulness/groundedness, answer relevance, extraction field-level precision/recall for OCR;
     - regression tests on prompts.

     If none exist, say so.
  10. **Observability & cost:** traces, token usage, latency p50/p95, caching of embeddings and responses, per-tenant quotas.
- If a local, non-production API key is available, run **5 representative queries**. Include one adversarial prompt-injection query and one query that should be refused. Record the inputs and outputs (redacted). If not, mark this `NOT RUN`.

#### 10. Security review (OWASP ASVS L2 lens)

- **Secrets & `.env`** (`env_keys.csv`):
  - list every key across `.env*`, config files, docker-compose, CI files, Kubernetes/Helm, and source code, with: key | file:line | type (DB/JWT/API key/SMTP/OAuth/cloud) | masked value | committed to git? (check `git log --all -p -S<KEYNAME>` â€” report the commit count only) | present in `.env.example`? | used in code? | environment-specific?
  - Is `.env` in `.gitignore`, and was it ever committed?
  - Are defaults or fallback secrets hard-coded (`process.env.JWT_SECRET || 'secret'`)?
  - Is secret strength adequate (JWT secret length/entropy)?
  - Are frontend-exposed env vars (`VITE_*`, `NEXT_PUBLIC_*`, Angular `environment.ts`, Flutter `--dart-define`) leaking server secrets or API keys?
- **Secret scanning across full history:** `gitleaks detect --log-opts="--all"` and/or `trufflehog git file://.`. Report counts, rule types and file paths only (redacted).
- **Dependencies:** `npm/pnpm audit`, `osv-scanner`, `govulncheck`, `pip-audit`, OWASP Dependency-Check / `mvn dependency-check`, `flutter pub outdated`. Report counts by severity, the full list in the CSV, and the top 20 with reachable usage noted. Also flag outdated major versions and EOL runtimes/DBs.
- **SAST:** `semgrep --config p/owasp-top-ten --config p/secrets --config p/<language>`. Report counts by rule, and triage the top 30 (true or false positive, with reasoning).
- **Authentication:**
  - password hashing algorithm and cost;
  - JWT algorithm, expiry, refresh rotation and revocation, storage location (cookie flags `HttpOnly`/`Secure`/`SameSite`);
  - session fixation; logout invalidation;
  - account lockout and rate limits;
  - password policy;
  - OTP/MFA implementation (**flag static or seeded codes, OTPs logged or returned in API responses, no expiry, no attempt limit**);
  - SSO/OIDC if claimed.
- **Authorisation:**
  - for every endpoint, is there a server-side role/permission check **and** an object-level/tenant check?
  - Produce an **IDOR candidate list**: endpoints taking an ID with no ownership check.
  - Check for privilege escalation paths (role in JWT claims trusted from the client, or role-switch endpoints without re-auth).
- **Injection & input:** SQL/NoSQL injection (raw queries, string concatenation, `$where`, unsanitised Mongo operators), command injection, SSRF (URL fetchers, webhooks, OCR of remote URLs), path traversal (file download by name), XXE, deserialisation.
- **XSS/CSRF/CORS/headers:**
  - `dangerouslySetInnerHTML` / `innerHTML` / `bypassSecurityTrust*` / `v-html` / Flutter `HtmlWidget`;
  - CSRF protection with cookie auth;
  - CORS origin list (flag `*`, `localhost` or reflect-origin in production config);
  - security headers (CSP, HSTS, X-Frame-Options, Referrer-Policy) and Helmet or equivalent.
- **File handling:**
  - type validation by magic bytes, size limits, AV scan;
  - storage public vs private, signed-URL expiry;
  - filename sanitisation;
  - uploads served from the app origin.
- **Data protection (DPDP Act 2023 lens):**
  - PII inventory by table/field;
  - encryption at rest (field level for Aadhaar/PAN/health/bank);
  - masking in UI and API responses and in logs;
  - consent capture and purpose tagging; retention and deletion;
  - audit logging of PII access;
  - is audit logging append-only / tamper-evident?
- **Logging & errors:** stack traces returned to clients, PII or tokens in logs, correlation IDs, and a structured log format.
- **Infrastructure-as-code & containers:** Dockerfile runs as root? Secrets baked into images? `latest` tags? Exposed ports and debug modes? `NODE_ENV`/`DEBUG` settings in prod configs? Also CI secrets handling.
- Produce an **ASVS L2 mapping table** (V1â€“V14): Pass / Fail / Partial / Not applicable, with evidence.

#### 11. Testing

- Test inventory: unit / integration / contract / E2E / load / security / AI-eval, with the count of test files and test cases per module. Include the total and the per-module ratio against source files.
- **Run the full suite locally.** Report the exact pass/fail/skip counts and duration, and save the raw output. Then:
  - list the failing tests;
  - measure coverage (line and branch) per module â€” **name the critical modules with less than 50% coverage**;
  - list tests that hit real/shared databases or external APIs;
  - flag snapshot-only tests, tests with no assertions, and `.skip`/`xit`/`@Disabled` counts.
- E2E per role: which role journeys are automated (list them), and which are missing.
- Do the test counts claimed in the submitted documents match what you measured? Show both numbers.

#### 12. Performance & scalability

- Statelessness blockers: in-memory sessions, caches, queues, rate-limit stores, WebSocket/SSE client lists, local-disk file storage, cron inside web processes.
- DB: connection-pool config, N+1 hotspots (list them), unbounded queries (no LIMIT), missing pagination, heavy synchronous work in request handlers (OCR, PDF, AI, email).
- Caching strategy: HTTP caching, application cache, CDN.
- Run a **local-only** smoke load test (`k6`/`autocannon`/`hey`) on 3 read endpoints and 1 write endpoint with a local DB. Report p50/p95/p99, RPS and errors. Never point it at shared environments.
- Frontend: Lighthouse performance score per role landing page (run locally), LCP/INP/CLS, and the largest bundles.

#### 13. DevOps, environments & operations

- Dockerfiles and compose; CI/CD files (GitLab CI / Jenkinsfile / GitHub Actions). Which stages actually run (lint/test/scan/build/deploy)? Can a deploy happen with failing tests?
- Environment separation: dev/UAT/prod config, feature flags, seed data per environment.
- Health/readiness endpoints (are they public, and do they leak internals?), graceful shutdown, structured logging, metrics, tracing (OpenTelemetry), alerting, error tracking (Sentry etc.).
- Backup/restore and disaster recovery scripts or documentation, if any exist in the repo.

#### 14. Code conventions & maintainability

- Naming consistency (files, folders, components, DB columns, API fields: camelCase vs snake_case mixing), the folder-by-feature vs folder-by-type decision, barrel files, and import cycles.
- Error handling patterns: try/catch swallowing errors, generic 500s, promises without catch.
- Comments/docs in code, ADRs, and the README's accuracy against actual setup steps (**actually follow the README from a clean clone and report where it breaks**).

#### 15. Repo hygiene & collaboration

- Branch strategy, commit message quality, large commits, force-push traces, `.gitignore` coverage, licence, and ownership (CODEOWNERS).
- Files that should not be in git (build outputs, `node_modules`, uploads, logs, dumps, personal notes, AI chat exports).

#### 16. Claims vs code â€” truth table

- Take **every** capability claim from the trainee's submitted documents (README, `docs/`, and any `*STATUS*`, `*AUDIT*`, `*HEALTH*`, `*SUBMISSION*` `.md` files in the repo, plus the claims listed in PART B). For each claim:
  - `Claim | Source file:line | Code evidence (file:line) | Verdict: TRUE / PARTIAL / FALSE / UNVERIFIABLE | Note`.
- Then summarise the counts of each verdict.

#### 17. Summary & machine-readable output

- Top 15 findings by severity (Critical first), each linking to its ID in `findings.csv`.
- **Metrics table (counts only, no scores):** LOC FE/BE, #routes, #endpoints, #unguarded endpoints, #IDOR candidates, #FE calls with no BE, #hard-coded data sites, #duplicated list/table implementations, #circular deps, duplication %, #vulns by severity, #secrets found in history, #tests and pass/fail, coverage %, #AI call sites by type (LLM/ML/RULES/STATIC), RAG present (yes/no), reranker present (yes/no), #claims TRUE/PARTIAL/FALSE/UNVERIFIABLE.
- `audit_summary.json` â€” use exactly this shape:

```json
{
  "repo": [{"name": "", "remote": "", "branch": "", "head_sha": "", "dirty": false}],
  "matches_submitted_sha": {"frontend": null, "backend": null},
  "stack": {"frontend": "", "backend": "", "db": "", "state_mgmt": "", "ai_providers": []},
  "build": {"fe": {"build": "", "lint_errors": 0, "type_errors": 0}, "be": {"build": "", "lint_errors": 0, "type_errors": 0}},
  "counts": {"routes": 0, "endpoints": 0, "unguarded_endpoints": 0, "idor_candidates": 0, "fe_calls_without_be": 0,
             "hardcoded_data_sites": 0, "list_table_impls": 0, "shared_list_components": 0, "circular_deps": 0,
             "duplication_pct": 0, "todo_fixme": 0, "any_casts": 0},
  "security": {"vulns": {"critical": 0, "high": 0, "medium": 0, "low": 0}, "secrets_in_history": 0,
               "static_otp_or_mfa": null, "env_committed": null, "cors_wildcard": null},
  "tests": {"files": 0, "cases": 0, "passed": 0, "failed": 0, "skipped": 0, "line_coverage_pct": null},
  "ai": {"call_sites": 0, "llm": 0, "ml": 0, "rules_labelled_ai": 0, "static": 0, "rag": false, "reranker": false,
         "pii_redaction_before_llm": null, "eval_set": false},
  "claims": {"true": 0, "partial": 0, "false": 0, "unverifiable": 0},
  "findings": {"critical": 0, "high": 0, "medium": 0, "low": 0, "info": 0}
}
```

### A5. Final message

When finished, print only:
1. the list of files created in `AUDIT/`;
2. the metrics table;
3. the top 10 findings (one line each).

Do not add a conclusion, a score or any praise.


---

## PART B â€” PROJECT-SPECIFIC ADDENDUM (template)

- **Context:** product, portals/roles, declared stack, branches/commits to reconcile, completion-backlog file name.
- **B1. Tooling:** stack-specific build/lint/analysis/vulnerability/test commands (local resources only).
- **B2. Frontend specifics:** state-management focus, routes/roles, the module list for the list/grid/table matrix, and the known hard-coded values to trace.
- **B3. Critical logic:** the 5 business-critical calculations and rules, with the correct formula and test inputs.
- **B4. AI/RAG specifics:** call sites, grounding path, scoping filters, reranking, guardrails, evaluation.
- **B5. Security specifics:** known credential/OTP/MFA/PII/storage risks to confirm.
- **B6. Claims to verify:** every claim from the submitted docs, to be proved TRUE/PARTIAL/FALSE/UNVERIFIABLE.
