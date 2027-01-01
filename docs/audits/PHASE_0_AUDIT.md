# Phase 0 Repository Audit

**Date:** 2026-12-28
**Scope:** E00.1–E00.5 initial repository, data-ownership, billing, and planning-prototype audit
**Status:** Partial audit complete; **G0 not passed**
**Sources:** [Momentum PRD](../../Momentum_PRD_v1.0.md), [Execution Plan](../../execution.md)

This is a repository inspection, not a penetration test, database migration rehearsal, customer validation, or production-readiness approval. Requirement statuses are initial code-presence assessments; they do not mean the PRD acceptance criteria have passed.

## Findings

### Application and data architecture

- The project is a Next.js App Router application using JavaScript, React, NextAuth, Mongoose, and MongoDB. `package.json` has `dev`, `build`, `start`, and `lint` scripts; it has no test, typecheck, or integration-test script.
- There are 81 API route files under `app/api`. Existing product routes cover authentication, personal productivity, AI/coaching, notifications, search, exports, payments/subscriptions, and platform-admin operations.
- `models/schema-helpers.js` defines shared soft-delete fields and `ownedFields.user`. Productivity records such as tasks, goals, and calendar events use per-user ownership; services query those records using the authenticated user ID.
- The working tree includes `Organization`, `Workspace`, and `WorkspaceMembership` models, `User.defaultWorkspace`, and `ensurePersonalWorkspace()`. Registration, credentials login, and API identity resolution invoke personal-workspace provisioning.
- The workspace models are not yet a tenant authorization system. The targeted search found no `workspaceId`/organization scoping in domain records or ordinary API/service queries, no organization invite/onboarding routes, and no migrated legacy records. A user's default workspace is provisioned but is not supplied as the authorization predicate to productivity APIs.
- `lib/db.js` sets `autoIndex: false`. `ensurePersonalWorkspace()` explicitly creates the new workspace/membership model indexes on first use in a process. This behavior has not been exercised against a disposable MongoDB instance, including concurrent provisioning or deployment/index rollout.
- Existing account records, task IDs, subscription state, and all legacy route behavior must be preserved. No backfill or schema migration was attempted. Migration safety, orphan handling, concurrent writes, rollback, restore, and parity remain unverified.
- Under the user's explicit shared-foundation-only authorization, a bounded E01.3a policy slice was added: [workspace capability policy](../../lib/workspace-access-policy.mjs) and [membership resolver](../../services/workspace-access.service.js). It is not wired to an API and does not authorize broad resource reads. Business routes/data remain disabled; G0 is still open.

### Auth, access, and privacy

- `auth.js` configures Credentials and optional Google OAuth with JWT sessions. Middleware resolves the account and checks account status; a default personal workspace is created when absent.
- Platform admin access has an `ADMIN_EMAIL` allowlist plus an active DB user with the admin role. This is platform administration, not customer organization administration.
- Existing APIs are predominantly authenticated and user-scoped, but this is not equivalent to org/workspace RBAC. No organization role authorization, invite lifecycle, customer audit trail, consent registry, or company offboarding flow was found in the initial targeted inventory.
- AI privacy APIs support user-scoped AI data export and soft-delete clearing for selected AI collections. The general export endpoint creates an `ExportRequest`; completion, downloadable archive lifecycle, complete resource coverage, expiration, and deletion proof were not established.
- Deployment documentation describes recommended providers and production configuration. It does not prove that TLS, database encryption, backup/restore, key management, logging redaction, monitoring, vendor retention, or incident response are configured in the actual deployment.

### Billing compatibility

- Existing individual Momentum Brain subscriptions use Razorpay, per-user subscription/payment models, checkout/verification/webhook routes, invoices, payment history, trials, and a daily per-user AI request limit.
- Current billing and entitlements are not organization/seat scoped. `User.subscription` is a legacy access source that must remain valid while a future entitlement layer is introduced.
- The inspected payment service creates subscription/payment records during verification and the webhook writes event history. Event replay/out-of-order reconciliation and full idempotent state transitions were not demonstrated. Do not change or disable current billing before shadow reconciliation and existing-subscriber regression tests.

### Planning prototype (E00.5)

- `app/api/ai/agent/plan` and `approve`, `services/ai/agent-planner.service.js`, `lib/validation/ai-agent-schemas.js`, `models/CalendarEvent.js`, and `components/ai/task-planning-agent.js` implement a personal deterministic task-to-calendar draft.
- The draft reads open tasks and existing calendar events using the current user ID. The UI displays selected items and only calls the approval API after the user acts. Approval re-reads tasks/calendar and compares selected task title/time before creating calendar events.
- The prototype has no persisted proposal, lifecycle/status history, reject/expire endpoint, server-held reviewed diff/version, idempotency key, or durable execution result. A repeated approval can insert duplicate events; a concurrent change can occur between revalidation and insert. It has no read-after-write verification or partial-failure record.
- Its scheduling logic orders by priority/deadline and fills a time window. It does not implement the full PRD planner contract for dependencies, explicit locked/flexible commitments, buffers, split choices, or recovery. It is not a provider-agnostic AI agent.
- Mark the planner **PARTIAL** and keep it personal/user-scoped. The exact AI-03 Action Center implementation is Phase 2 E05.3, after the execution plan's Phase 1 gate.

### Phase 0 UX prototypes (E00.6)

- Added the admin-only `/admin/prototypes` preview with Personal goal/recovery and Business weekly execution journeys. The sample names, goals, work, dates, and metrics are fictional.
- Sample, empty, and unavailable-service states are switchable. Recovery choices and weekly review confirmation are local component state only and reset on refresh.
- The prototype has no feature-data API calls or writes, connector calls, calendar changes, or AI-provider requests. The server-side route still checks the configured admin account.
- The user reports reviewing the prototypes; specific usability observations were not provided. The current browser has no signed-in admin session; a direct route visit redirected to login as expected, so authenticated rendering was not independently inspected.

### Public desk research (E00.7)

- Completed a source-attributed secondary scan covering personal time-management outcomes, team coordination/reporting, AI human-review expectations, and current Asana/Linear positioning. Details, source caveats, and an interview guide are in [Phase 0 desk research](../research/PHASE_0_DESK_RESEARCH.md).
- The scan supports problem hypotheses but cannot establish Momentum-specific demand, buyer budget, usability, willingness to pay, or concrete pilot intent. No participants were contacted and no interview results were generated.

### Shared-foundation authorization slice (E01.3a)

- Added the initial Node built-in test command and four focused policy tests. `npm test`, `npm run lint`, and targeted ESLint for the `.mjs` policy module pass.
- The test covers owner/admin coarse capabilities, owner-only billing, denied team-lead/member/guest capabilities, inactive memberships, unknown roles, and unknown capabilities (including a prototype property name).
- The resolver rejects workspace kinds other than `personal` and `business` in code, but this is not DB-tested. The policy tests do not exercise database queries or prove tenant isolation; the service is not used by an API yet, and no live/disposable DB was touched.

### Planner approval idempotency follow-up

- A read-only review found that concurrent/retried approvals could insert duplicate task calendar entries after both requests passed the stale-plan check.
- Approval now assigns a deterministic event ID per user/task/local day, recognizes exact duplicate-key replays, rejects conflicting/deleted events, and can resume a partial same-plan write without duplicating already saved entries. The UI distinguishes a replay from a new schedule.
- Focused unit tests cover deterministic IDs and exact-result matching. A real MongoDB concurrency/partial-write test was not run: `.env.local` exposes only a non-test `MONGODB_URI` configuration, no `MONGODB_TEST_URI` is configured, and the local Docker daemon is unavailable. No database was contacted or account seeded.
- This reduces duplicate-write risk but does not complete AI-03: there is still no persisted proposal lifecycle, expiry/rejection, immutable server-held reviewed diff, or full execution verification.

### C0 code-sequence follow-up — 2027-01-01

- The C0 foundation now has an explicit `npm test` command with 35 passing tests and one intentionally skipped disposable-Mongo test. The skipped test is opt-in and refuses the application URI or a non-test database name.
- A static contract test checks that every non-public API route declares an authentication, admin, API-key, or signed-token guard. This is source-level coverage, not a substitute for authenticated endpoint integration tests.
- Ownership backfill now has a synthetic reversible plan/rollback primitive with unit coverage. No live migration, restore, or rollback was executed because no disposable MongoDB URI is configured.
- `npm run lint`, `npm run test:integration` (safe skip), and `npm run build` pass. The build reports only the existing stale Browserslist data warning.

## Baseline commands and environment

| Check | Result | Notes |
| --- | --- | --- |
| `npm run lint` | **PASS** (exit code 0) | Passed before and after the synthetic prototype implementation. |
| `/admin/prototypes` unauthenticated route check | **PASS** | Browser visit redirected to `/login`; no attempt was made to bypass admin auth. |
| Initial test baseline | **NO TESTS** | At initial audit there were no `*.test.*`/`*.spec.*` files and no test script. A bounded E01.3a Node test was added afterward; it does not cover API/DB integration. |
| `npm test` | **PASS** (4 tests) | Focused pure policy tests; no database or route integration. |
| Targeted ESM lint | **PASS** | `npx eslint lib/workspace-access-policy.mjs`. |
| `npm run build` | **NOT RUN** | A listener was present on port 3000 (PID 8816) during audit. The build was not started to avoid interfering with the active Next.js dev server and its `.next` output. |
| Database/migration/integration tests | **NOT RUN** | No disposable database was configured/approved for this audit. No live database was read or written. |
| Customer research / prototype validation | **NOT RUN** | Requires founder-led interviews and participant consent; repository evidence cannot substitute. |

## Worktree preservation

The worktree was already substantially modified/untracked at audit start. No application code was edited in this audit. Preserve all existing changes; do not reset, clean, or overwrite them.

Observed modified paths: `.env.example`, `app/(auth)/login/page.js`, `app/api/productivity/dashboard/route.js`, `app/layout.js`, `auth.js`, `components/landing/ai-orbit-scene.js` (deleted), `components/layout/app-shell.js`, `components/layout/marketing-nav.js`, `components/ui/card.js`, `config/navigation.js`, `docs/ENVIRONMENT_VARIABLES.md`, `docs/ROADMAP.md`, `features/admin/admin-dashboard-page.js`, `features/auth/auth-card.js`, `features/dashboard/dashboard-page.js`, `features/landing/landing-page.js`, `lib/admin-guard.js`, `lib/middleware/api.js`, `models/User.js`, `proxy.js`, `services/user-service.js`, `styles/globals.css`, and `tailwind.config.js`.

Observed untracked paths: `.github/copilot-instructions.md`, `.vscode/`, `Momentum_PRD_v1.0.md`, `Next1.md`, `app/(dashboard)/ai/agent/`, `app/api/ai/agent/`, `app/api/health/`, `app/icon.svg`, `babel.json`, `components/ai/`, `components/dashboard/`, `components/landing/momentum-landscape.js`, `config/admin.js`, `execution.md`, `lib/admin-identity.js`, `lib/validation/ai-agent-schemas.js`, `models/Organization.js`, `models/Workspace.js`, `models/WorkspaceMembership.js`, `services/ai/agent-planner.service.js`, `services/workspace.service.js`, and `teammemory.md`.

## G0 assessment

| Gate item | Result | Evidence / missing work |
| --- | --- | --- |
| Initial status for all 84 requirements | **PARTIAL** | [Traceability register](../requirements/TRACEABILITY.md) records initial code evidence and explicit unknowns. Full per-acceptance validation remains open. |
| Baseline and repository constraints | **PASS, LIMITED** | Lint passed; tests are absent; build is deliberately not run with the dev server active. |
| Migration, rollback, threat/data-flow review | **NOT PASSED** | Current record ownership and partial workspace foundation identified. Disposable-DB rehearsal, counts/reconciliation, backup/restore, concurrency, and formal threat review remain open. |
| Personal and Business segment discovery | **NOT DONE** | User confirmed primary research is not collected yet and selected validation of both wedges. The secondary scan is recorded, but no interviews, observed workflows, repeat-pain evidence, or pilot intent were collected here. |
| Founder selection and Phase 1 scope approval | **PENDING** | Must be selected after reviewing segment evidence. A prior interest in selling to companies is not customer validation. |

**Decision:** G0 is **NOT PASSED**. The user explicitly approved a limited progression into shared foundation work only while both market hypotheses are still being validated. This is documented as a phase-order exception in [execution.md](../../execution.md); it does not waive G0 or authorize customer org routes, production migration, billing changes, connector access, or company content. Do not onboard company data.

## Next Phase 0 actions

1. Complete deeper route-by-route ownership and billing compatibility review with disposable DB fixtures and existing regression tests once a safe test database/tooling is available.
2. Resolve and document migration invariants, shadow compatibility, idempotent backfill, concurrent writes, rollback/roll-forward, and restore procedure.
3. Validate Personal and Business hypotheses separately with consented interviews and the synthetic prototypes; record repeated pain, baseline, buyer, and pilot intent.
4. Ask the founder to select the first validated wedge and approve a specific Phase 1 package. Only then proceed to E01/E02.
