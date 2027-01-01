# Momentum Build Status

**Updated:** 2027-01-01  
**Source of truth:** [PRD](../Momentum_PRD_v1.0.md) and [phase execution plan](../execution.md)

## Executive status

This is a handoff, not a claim that the full PRD or all six delivery phases are complete. The user authorized autonomous engineering choices and asked for end-to-end work. The provisional engineering focus is the Personal goal-to-task-to-review loop because the repository already has per-user productivity APIs. This is not customer validation and does not pass G0.

Business features remain synthetic/admin-only. G0, G1 and all later release gates remain open. No real user/company data, production migration, paid AI request, payment change, or connector write was performed.

## Completed or improved in this work

- Recorded the autonomous-build scope, provisional Personal-first engineering focus, and unchanged evidence/safety gates in [execution.md](../execution.md).
- The bounded E01.3a workspace capability policy and resolver are present with deny-by-default role/capability handling. The helper is not wired into an API; database authorization remains untested.
- Fixed a reviewed AI planner replay/concurrency risk in [agent-planner.service.js](../services/ai/agent-planner.service.js): approved task calendar events now use deterministic per-user/task/local-day IDs; exact duplicate-key retries reconcile to the existing event; conflicting or deleted entries fail closed; an interrupted same-plan write can be retried without duplicating saved entries.
- Updated [task-planning-agent.js](../components/ai/task-planning-agent.js) to clarify that scheduling uses Momentum's local calendar and to distinguish replay from a new schedule.
- Improved [task-page.js](../features/tasks/task-page.js): replaced placeholder heading, clarified the Personal workspace, added accessible labels and an alert role, and simplified task loading/error handling.
- Added a strict local UI-preview bypass in [local-auth-bypass.mjs](../lib/local-auth-bypass.mjs): it requires development mode, an explicit flag, and a loopback host; the dashboard layout independently validates the request `Host`. Admin routes and APIs remain protected. The local flag is in ignored `.env.development.local`; no demo account or fake session is created.
- Added focused planner, workspace-policy, and local-bypass tests in [ai-agent-approval.test.mjs](../tests/ai-agent-approval.test.mjs), [workspace-access-policy.test.mjs](../tests/workspace-access-policy.test.mjs), and [local-auth-bypass.test.mjs](../tests/local-auth-bypass.test.mjs). Updated [TRACEABILITY.md](./requirements/TRACEABILITY.md), [PHASE_0_AUDIT.md](./audits/PHASE_0_AUDIT.md), and [environment-variable documentation](./ENVIRONMENT_VARIABLES.md).
- The `dev` script binds only to loopback. `next.config.mjs` supports `MOMENTUM_NEXT_DIST_DIR` for isolated local/test output when the default `.next` lock is unavailable; its default remains `.next`.
- Started the remaining code sequence at C0. Added an opt-in disposable MongoDB integration guard and ping test in [integration-test-guard.mjs](../lib/integration-test-guard.mjs) and [mongodb.test.mjs](../tests/integration/mongodb.test.mjs); it refuses the application URI and non-test database names.
- Added a static API authorization contract test in [api-auth-contract.test.mjs](../tests/api-auth-contract.test.mjs), extending the deny-by-default workspace capability matrix tests.
- Added a synthetic, reversible ownership-backfill plan/rollback primitive in [ownership-inventory.mjs](../lib/migration/ownership-inventory.mjs) with tests. This is a rollback rehearsal helper, not evidence of a production migration.
- Implemented and accepted the C1 Personal execution loop slice: user-owned personal projects; task links to projects, goals, milestones and parent tasks; explicit evidence URLs; task time-entry history with idempotent logging/deletion; weekly planned-vs-actual summaries including unfinished logged work; user-declared capacity/buffer planning; and recovery proposal undo with stale-change protection. The route slug collision, project activity-log enum, privacy inventory, and concurrent time-duration update paths were also fixed during acceptance.
- Wired the C1 flow into the Personal task screen: project/goal selection, project creation, weekly capacity/buffer settings, manual time logging, planned/actual tracking and weekly summary.
- Implemented the C2 Personal AI safety slice: atomic Action Center review/claim transitions, immutable approved diffs, task/calendar allowlists, stale/version checks, revoke and execution-time budget fail-closed checks, post-write verification, guarded compensation metadata, audit events, authenticated proposal listing, workspace-grounded prompts with citation filtering, prompt-injection data boundaries, expiring memories, actor/workflow AI budget keys, kill-switch handling, provider-failure manual fallback, and latency metadata.
- Completed the remaining C2 code/evidence slice: persistent `CalendarPlanProposal` draft→execute lifecycle with expiry, idempotent replay, atomic claim, post-write verification and compensation; real disposable-Mongo single-claim concurrency acceptance; synthetic AI safety golden cases plus cost-per-success/p95 metric helpers and provider usage-cost recording.
- Started C3 Business execution with least-privilege `viewWorkspace`, `manageExecution` and `writeReview` capabilities, active-membership validation, project/assignment/objective/review scoping, safe internal-field sanitization, aggregate-only Business Pulse, and a private assignee-only My Day bridge. This is still synthetic code scope, not customer or production data.
- Extended C3 with opt-in declared/free-busy availability that never returns event names or notes, owner/admin member revocation that removes project membership and purges availability projections, and workspace-scoped/private review subject ACLs with weekly-plan approval status updates. Added disposable-Mongo isolation/offboarding acceptance across two workspaces.
- Extended C4 platform/integration foundation: connector scopes are allowlisted and capability-gated; read-only sync batches track cursors, stale/revoked references and upstream conflicts; signed provider-neutral OAuth state and sandbox authorization contracts are available; email/chat/meeting ingestion is normalized, bounded and deduplicated into Inbox; developer API keys have listing/per-key rate limiting, a versioned identity contract and a durable idempotent webhook delivery queue with atomic claims; client portal shares validate approved workspace deliverables and support update/revoke; L&D listing is role-scoped.
- Extended C5 commercial-readiness code: payment-provider callbacks now persist event IDs, reject stale subscription events, reconcile entitlements, safely replay/ignore duplicates, and record failed/refunded payment state; checkout/payment verification use idempotency claims; invoices are payment-idempotent; billing support cases are user-scoped and idempotent; business workspaces have owner-only billing/seat-limit APIs and pooled plan limits; admin-only readiness checks, audit/telemetry redaction, backup/restore integrity contracts, p95 budgets, accessibility checks and secret-scan helpers protect operational output. Started C6 with a permission-scoped, feature-gated extension catalog and installation/revocation contract. This is sandbox/disposable evidence only; no real charge, provider install, backup restore or production drill was performed.

## Validation evidence

| Command/check | Result |
| --- | --- |
| `npm test` | PASS — 55 tests, 51 passed, 4 intentionally skipped disposable-Mongo tests |
| `MONGODB_TEST_URI=mongodb://127.0.0.1:27029/momentum_c3_test npm run test:integration` | PASS — 3 disposable Mongo tests: ping, 8-way Action Center claim race yielded exactly one claimant/attempt 1, and cross-workspace isolation plus availability purge on offboarding |
| `MONGODB_TEST_URI=mongodb://127.0.0.1:27029/momentum_c4_test npm run test:integration` | PASS — 3 disposable Mongo tests: ping, Action Center claim race, and Business isolation/offboarding; temporary container removed after validation |
| `MONGODB_TEST_URI=mongodb://127.0.0.1:27030/momentum_c5_test npm run test:integration` | PASS — 4 disposable Mongo tests, including concurrent payment-provider event dedupe; temporary container removed after validation |
| `MONGODB_TEST_URI=mongodb://127.0.0.1:27018/momentum_c1_test npm run test:integration` | PASS — disposable Mongo ping; configured application DB was not contacted |
| `npm run lint` | PASS |
| `npx eslint next.config.mjs lib/ai-agent-approval.mjs lib/local-auth-bypass.mjs lib/workspace-access-policy.mjs tests/ai-agent-approval.test.mjs tests/local-auth-bypass.test.mjs tests/workspace-access-policy.test.mjs` | PASS |
| `npm run build` | PASS — production build compiled and generated 124 static pages |
| Local `GET /` and `GET /api/health` | PASS — HTTP 200 |
| Local loopback `GET /task` with no session | PASS — renders the explicit local-preview banner and Personal task screen |
| Non-loopback connection and loopback `GET /admin` with no session | PASS — LAN connection is refused; `/admin` returns HTTP 307 to `/login` |
| Local unauthenticated `GET /api/tasks` and `POST /api/ai/agent/approve` | PASS — HTTP 401; API auth is not bypassed |
| `git diff --check` | PASS — only existing LF-to-CRLF notices |

### C1 disposable authenticated acceptance

- Ran the real registration/login flow against an isolated `mongo:7` container and a fresh `momentum_c1_final_test` database.
- Verified project creation and activity logging, task description/evidence/estimate, time-entry creation and idempotent replay, weekly work-hours summary, capacity/buffer plan, recovery approve→undo, and cross-user ownership denial.
- Verified stale recovery undo returns HTTP 409 after a newer task edit. Time-entry actual-duration updates use atomic Mongo update pipelines, and idempotency indexes are initialized before use.
- The disposable container was not the configured application database and no production data was read or changed.

The policy and idempotency unit tests do not prove real-provider behavior. The disposable Mongo acceptance covers the existing concurrency/isolation contracts; OAuth token exchange, provider adapters, SDK/MCP consumers and authenticated UI workflows still require their own evidence.

## Login-test account status

No test account was created and no random password was generated or saved. The local configuration contains a `MONGODB_URI` but no explicitly test-scoped `MONGODB_TEST_URI`; its database name is not test/sandbox scoped. The configured database was not contacted, and `.env.local` was not modified or exposed. Seeding an account there would risk creating a test user in a non-disposable database.

The authenticated C1 acceptance described above used only disposable MongoDB data and generated credentials in ignored temporary test files. No credentials or application-database data were committed or exposed.

## Phase and gate status

| Phase / gate | Status | Remaining evidence/work |
| --- | --- | --- |
| Phase 0 / G0 | OPEN | Primary user/buyer interviews, repeated-pain evidence, concrete pilot intent, migration/restore rehearsal, and approved initial wedge are not established. Desk research is secondary only. |
| C0 — Core contract and DB integration | INCOMPLETE | Static route-auth contract, capability matrix, integration guard, and synthetic rollback helper pass. Disposable Mongo cross-tenant/read-write/search/export/job tests and real migration/restore rehearsal still require an explicit disposable DB. |
| C1 — Personal execution loop | COMPLETE FOR THIS SLICE | Code, lint, production build, disposable MongoDB integration, authenticated API flow, ownership denial, idempotent retry, capacity/reporting, recovery undo, and stale-edit protection all passed. Broader PRD items such as full project-board UX, calendar-aware split/lock planning, and complete reflection formulas remain outside this slice. |
| Phase 1 / G1 | INCOMPLETE | E01.3a policy slice exists; no DB test, endpoint integration, tenant-scoped records, guarded legacy-path remediation, migration rehearsal, or full entitlement/telemetry baseline. |
| Phase 2 / G2 | INCOMPLETE | C2 code/evidence slice is complete: persistent planner proposal lifecycle, Action Center, grounded prompt boundary, memory expiry/privacy controls, kill switch, budget-keyed provider calls, manual fallback, golden safety evaluation and disposable-Mongo concurrency pass. Real provider measurements, broader planner constraints, beta and G2 evidence remain open. |
| Phase 3 / G3a/G3b | IN PROGRESS — SYNTHETIC CODE SLICE | C3 ACL/resource scoping, project/objective/assignment/weekly-plan/review services, aggregate Pulse, private My Day bridge, opt-in availability and member revocation are implemented; synthetic DB isolation/offboarding passed. Full org onboarding, weekly-review E2E, pilot scope and buyer evidence remain open. |
| C4 — Selected integrations/platform | IN PROGRESS — SAFE CONTRACT + SANDBOX SLICE | Connector conflict/revoke/sync contracts, signed OAuth state/sandbox authorization, normalized deduplicated message ingestion, durable webhook delivery, developer API v1 identity metadata, portal validation/update/revoke and role-scoped L&D are implemented and validated. Real provider token exchange, provider adapters/consent UX, SDK/MCP packaging, client/L&D UI and external-provider evidence remain open. |
| C5 — Commercial readiness | IN PROGRESS — CODE CONTRACTS COMPLETE, EXTERNAL EVIDENCE OPEN | Payment failure/refund/renewal reconciliation, manual-review support cases, backup/restore manifest validation, p95 performance summaries, accessibility/security contracts, workspace entitlements and readiness/redaction checks are implemented and unit-validated. Real provider sandbox reconciliation, tax/legal/support approval, restore/load/accessibility drills, customer conversion and production billing approval remain open. |
| C6 — Conditional expansion | STARTED — GATED REGISTRY ONLY | Permission-scoped catalog, feature flags, install/revoke state and disabled entries for browser/native/developer/education/marketplace/wearable modules are implemented. Actual native clients, education edition, marketplace, wearable adapter and provider ecosystem releases remain demand/permission/economics gated. |

## Next safe work

1. Provide a confirmed disposable MongoDB test database and run the C0 integration suite; do not use the configured application database.
2. Complete E01 migration/compatibility design and authorization coverage before enabling any new tenant data path.
3. Complete C2 release evidence with configured provider pricing/latency samples and broader deterministic planner constraint cases; keep G2 open until beta evidence exists.
4. Continue C3 with a complete weekly-review acceptance flow and org onboarding/member UI; keep Business synthetic until G0, G1 and the precise G3a pilot gate are satisfied.
5. Continue C4 only where an approved provider is selected: implement its token exchange and read-only adapter behind the existing OAuth/sandbox and ingestion contracts; package SDK/MCP only after the public v1 envelope is approved.
6. Complete C5 external evidence when credentials/owners are available: provider sandbox callback fixtures, renewal/failure/refund reconciliation, support/refund approval, backup/restore drill, load/accessibility/security scans and production billing review.
7. Keep C6 entries disabled until a selected module has buyer demand, approved permissions, economics, and a disposable pilot; then implement only that module behind its existing registry gate.
