# Momentum Build Status

**Updated:** 2026-12-29  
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
- The local dev server is running at `http://127.0.0.1:3000` (the `dev` script binds only to loopback). Its generated Turbopack output uses ignored `tmp/next-dev` because the previous `.next/dev/lock` is inaccessible. `next.config.mjs` supports `MOMENTUM_NEXT_DIST_DIR`; its default remains `.next`.

## Validation evidence

| Command/check | Result |
| --- | --- |
| `npm test` | PASS — 10 tests |
| `npm run lint` | PASS |
| `npx eslint next.config.mjs lib/ai-agent-approval.mjs lib/local-auth-bypass.mjs lib/workspace-access-policy.mjs tests/ai-agent-approval.test.mjs tests/local-auth-bypass.test.mjs tests/workspace-access-policy.test.mjs` | PASS |
| `$env:MOMENTUM_NEXT_DIST_DIR = 'tmp/next-build'; npm run build` | PASS — production build compiled and generated 94 static pages after the local preview change |
| Local `GET /` and `GET /api/health` | PASS — HTTP 200 |
| Local loopback `GET /task` with no session | PASS — renders the explicit local-preview banner and Personal task screen |
| Non-loopback connection and loopback `GET /admin` with no session | PASS — LAN connection is refused; `/admin` returns HTTP 307 to `/login` |
| Local unauthenticated `GET /api/tasks` and `POST /api/ai/agent/approve` | PASS — HTTP 401; API auth is not bypassed |
| `git diff --check` | PASS — only existing LF-to-CRLF notices |

The policy and idempotency unit tests do not prove MongoDB isolation or concurrent-write behavior. The local preview is not an authenticated user workflow: API requests remain unauthorized, so data-backed screens can show their signed-out error/empty states. No DB integration/E2E test was run.

## Login-test account status

No test account was created and no random password was generated or saved. The local configuration contains a `MONGODB_URI` but no explicitly test-scoped `MONGODB_TEST_URI`; its database name is not test/sandbox scoped. The Docker executable exists but the Docker daemon is unavailable. The configured database was not contacted, and `.env.local` was not modified or exposed. Seeding an account there would risk creating a test user in a non-disposable database.

To complete authenticated end-to-end login testing safely, a separate disposable MongoDB URI is required. Then generate credentials locally in ignored test configuration, create the user through the normal registration path, test login and the Personal task flow, and never commit or print the password.

## Phase and gate status

| Phase / gate | Status | Remaining evidence/work |
| --- | --- | --- |
| Phase 0 / G0 | OPEN | Primary user/buyer interviews, repeated-pain evidence, concrete pilot intent, migration/restore rehearsal, and approved initial wedge are not established. Desk research is secondary only. |
| Phase 1 / G1 | INCOMPLETE | E01.3a policy slice exists; no DB test, endpoint integration, tenant-scoped records, guarded legacy-path remediation, migration rehearsal, or full entitlement/telemetry baseline. |
| Phase 2 / G2 | INCOMPLETE | Existing Personal task/goal/habit/calendar paths remain partial. Full deterministic planner constraints, persistent ActionProposal lifecycle, rejection/expiry, stale/version checks, partial result verification, recovery, reflection, beta and measured value remain open. |
| Phase 3 / G3a/G3b | NOT STARTED FOR REAL DATA | Business remains synthetic; tenant isolation, consented pilot scope, security readiness and buyer evidence are not complete. |
| Phases 4–6 | NOT COMPLETE | Advanced AI, integrations, commercial launch and expansion require selected evidence, operational work, and their individual gates. |

## Next safe work

1. Use a confirmed disposable MongoDB test database for resolver and planner concurrency/partial-write integration tests; do not use the configured application database.
2. Complete E01 migration/compatibility design and authorization coverage before enabling any new tenant data path.
3. Continue the Personal loop in small PRD packages and record actual acceptance evidence; do not treat existing screens or lint/build success as phase completion.
4. Keep Business synthetic until G0, G1 and the precise G3a pilot gate are satisfied.
