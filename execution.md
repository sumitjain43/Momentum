# Momentum 2.0 — Revised Phase-wise Execution Plan

**Version:** 2.0, replacement for the uploaded "Momentum 2.0 Execution Plan"  
**Status:** Working execution plan; Phase 0 audit and desk research recorded, G0 remains open
**Source of truth:** [Momentum_PRD_v1.0.md](./Momentum_PRD_v1.0.md) (20 sections, 66 functional and 18 nonfunctional requirements)  
**Repository:** [Momentum](https://github.com/sumitjain43/Momentum)  
**Execution rule:** Complete one testable work package at a time. Mark an item complete only after its PRD acceptance criteria and dependent release gates pass.

> One product platform; separate Personal (B2C) and Business (B2B) workspaces; shared Intelligence engine. Build the common execution loop first: Capture → Clarify → Plan → Execute → Measure → Adapt.

## 1. Audit of the previous execution plan

The previous plan is substantially aligned with the PRD and retains its B2C/B2B scope, privacy principles, migration caution, approval lifecycle, pricing hypotheses and evidence-driven expansion. All 84 PRD requirement identifiers are represented individually or by ranges. Coverage on paper does not prove implementation or acceptance. This revision retains the useful content and corrects the handoff issues below.

| Finding | Severity | Evidence in uploaded plan | Correction in v2.0 |
| --- | --- | --- | --- |
| Epic identity conflict | High | Phase 3 E08 is called Business review/pilot; §14 calls E08 Workspace Bridge. BIZ-07 appears inside E07. | E08 exclusively owns Bridge; E09 exclusively owns first connector; E10 exclusively owns business pilot and release evidence. |
| Duplicated starter work | Medium | PER-07 starter in E04 and E06; PER-05 basic in surfaces while E06 owns beta. | E04 owns surfaces; E06 owns Pulse basic, Career starter, PWA acceptance and beta. |
| Planner ownership overlap | Medium | PER-02 in E03 but E05 in dependency matrix. | E03 owns calendar/constraint primitives; E05 owns planner implementation, draft proposals and recovery. |
| MVP scope creep | Medium | PER-06 basic in Phase 2 and AI Pulse follow-up in E05, though PRD puts PER-06 / advanced PER-05 in Phase 4. | Only existing habit/reminder capabilities preserved in Phase 2; new accountability and AI reports Phase 4; PER-05 basic manual review E06. |
| Missing nuance in advanced scope | Medium | BIZ-06 advanced escalation, PER-04 advanced features and AI-10 advanced no-code recipes not separately scheduled. | Explicit advanced increments with demand gates. |
| Optional extension ambiguity | Medium | Phase 5 mentions EXT-05/06, Phase 6 checklist repeats both as if required. | One conditional delivery branch: deliver only validated selected channel in Phase 5 or defer to Phase 6. No duplicate implementation. |
| Integration range ambiguity | Medium | EXT-02–04 grouped; separate connector decisions and scopes not consistently traced. | EXT-02, EXT-03 and EXT-04 separately mapped, with conditional first connector and phased read/write gates. |
| Migration and tenant gate sequencing | Critical if mishandled | Backfill and auth described broadly; Phase 1 gate might be interpreted as approval for all future Business features. | Shadow/backfill/compatibility/cutover gates; legacy routes included; Phase 1 verifies only enabled paths; Phase 3 revalidates every enabled Business path before real company content. |
| Existing billing preservation | High | New billing Phase 5; prior subscriptions must remain valid during Phase 1 entitlement work. | Shadow entitlements and reconcile existing plans early; keep current webhook/renewal/access paths intact until approved migration. |
| Pilot/validation dependency | Medium | Phase 0 exit says revise segment before Phase 1 if customer signal weak; no separate decision per edition. | B2C and B2B hypotheses evaluated independently. Shared infrastructure allowed only with validated purpose; do not block one validated wedge on the other's failed demand test. |
| NFR/metrics operationalization | High | Cross-phase table omits proposed numerical targets and per-slice evidence; analytics mostly list names. | Restore PRD target definitions as hypotheses; establish baseline, metric contracts and tests for enabled paths. |
| Repository assumptions | High | Snapshot mentions JavaScript/Mongoose/NextAuth, partial workspace models, prototype and no test script. | Treat as supplied working-tree observations, not independently verified facts. Re-audit, obtain file references, preserve unrelated changes and existing toolchain. |
| Demand/evidence gates | Medium | Phase 4 and Phase 6 contain extensive checklist, inviting completion-by-list. | One demand-justified increment at a time; mark remaining items DEFERRED with review date, owner and dependency. |

**Resolution of PRD ambiguities:** PER-04 advanced has P2 priority without an explicit phase in the PRD; this plan tentatively places it in Phase 4 after basic habits/focus, subject to demand. BIZ-06 advanced is Phase 4. EXT-05 is a Phase 5 candidate, otherwise deferred to Phase 6 (consistent with the phase overview and overarching demand gate). AI-10 starter is Phase 4; advanced visual/no-code builder is Phase 6. CORE-04 establishes memory/privacy policy in Phase 1, while actual editable AI memory is AI-05 in Phase 4. Existing working features must be audited/preserved, not removed simply because their new enhancements are later.

This is a document-level review. No new live repository inspection, test run, customer interview, integration setup, payment or code change was performed in creating v2.0. Do not describe supplied snapshot items as verified.

## 2. Operating rules and artifacts

### 2.1 Status vocabulary

- **UNVERIFIED**: no sufficient evidence; default for every PRD requirement before audit.
- **EXISTING_VERIFIED**: existing behavior passes the relevant PRD criteria; do not rebuild.
- **PARTIAL**: existing functionality meets some, not all, criteria; list the unmet checks.
- **MISSING**: no implementation located after targeted audit.
- **IN_PROGRESS**: approved work package started.
- **BLOCKED**: concrete dependency/security/decision failure; record owner and next action.
- **DEFERRED**: demand-gated feature intentionally not selected; record reason and revisit condition.
- **DONE**: completed slice has code/acceptance evidence; overall requirement becomes DONE only when all selected increments are verified. A basic slice never implies an advanced slice is complete.

For every ticket, record PRD ID and slice, epic/work-package ID, user story, requirement acceptance criteria from the PRD, existing file references, dependencies, decisions, affected routes/models, security boundaries, analytics events, tests/commands/results, migration/rollback, feature flag, owner and status. No secrets/raw customer content in reports.

### 2.2 Proposed repository documents

Create or reconcile these files during implementation (names illustrative; respect actual repo conventions):

- docs/PRD.md — unchanged source-of-truth requirements.
- docs/EXECUTION_PLAN.md — this plan.
- docs/audits/PHASE_0_AUDIT.md — initial E00.1–E00.5 repository findings and baseline; migration/discovery gates remain open.
- docs/requirements/TRACEABILITY.md — initial 84-row status and code-evidence register; acceptance testing remains open.
- docs/research/PHASE_0_DESK_RESEARCH.md — public secondary research and interview plan; not a substitute for primary customer validation.
- docs/architecture/DATA_AND_TENANCY.md and ADRs — approved ownership, APIs, migration and decisions.
- docs/releases/PHASE_1_GATE.md through PHASE_6_GATE.md — evidence and limitations per release.
- docs/analytics/EVENTS_AND_METRICS.md — event contract and definitions.
- docs/security/THREAT_MODEL.md and INCIDENT_RUNBOOK.md — scoped threat and response plan.

Do not create empty documentation to mark work complete. Keep decision log and actual evidence together. Each phase uses synthetic/staging data until the relevant gate authorizes actual pilot data.

### 2.3 Governance and scope

- Preserve existing users, settings, IDs, routes, subscriptions and legitimate app behavior. Never reset or clean an unrelated worktree.
- Start with actual audited JavaScript/TypeScript, auth and database conventions. No forced language migration, rewrite, new services or graph DB without an approved architecture decision.
- Server authenticates actor and authorizes scoped workspace/resource on every read/write/search/export/queue/cache/index/AI/tool path. Workspace route/body IDs are untrusted identifiers, not credentials.
- Default deny; separate Personal, Company and platform support/admin. No hidden surveillance, individual productivity rankings or private personal data exposure to employer.
- AI produces typed proposals and evidence; deterministic validators enforce constraints; server verifies permission/version/limits before reviewed mutation; execution verifies actual result.
- Keep manual task/planning functionality usable when AI/connectors are unavailable or budget is exhausted.
- No destructive migration, external write, paid production model usage or real customer onboarding beyond approved environment and scope.
- Phase order is default, not immutable. Any reorder must document impacted requirement/epic, dependency, rationale, risk, conditions and approver; PRD stays authoritative.

### Phase-order decision — 2026-12-29

- **Approver:** User explicitly chose “Proceed with shared foundation only” after reviewing the open G0 evidence.
- **Scope:** Begin a bounded E01/E02 shared-foundation slice while primary Personal/Business customer validation continues. First package: E01.3a, deny-by-default workspace capability policy and its focused tests.
- **Rationale:** Identity/workspace authorization is common infrastructure for either edition; a small policy contract can be built without choosing a market wedge or onboarding company data.
- **Risk and limits:** This is not a G0 pass and not approval for customer org routes, record backfill, production migration, billing changes, connector access, or real company content. No broad resource read permission is granted by the policy slice.
- **Conditions:** Use synthetic/local tests only; document dependencies and evidence; keep Business onboarding disabled. Re-review G0 before enabling any data path or moving to product MVP work.

### Autonomous build decision — 2026-12-29

- **Approver:** User directed the assistant to choose implementation decisions, continue phase by phase without further questions, review the work, and summarize the result in a Markdown file.
- **Provisional engineering focus:** Momentum Personal's goal-to-task-to-review loop with a manual fallback, because the repository already has individual user-owned productivity APIs. This is an engineering prioritization, not validated market demand or a passed G0.
- **Allowed work:** Continue safe, testable implementation using synthetic/local data and existing per-user ownership; improve the Personal UI; add tests; review and document issues.
- **Still gated:** No real customer/company data, Business API enablement, destructive migration, billing/connector writes, paid AI calls, or claims that G0/G1/G2/G3 have passed without their evidence. Do not create a test user in the configured app database unless it is positively identified as disposable; use a separate test database for login validation.
- **Credential handling:** Keep any generated test credentials in ignored local test configuration only; never commit them or print them in reports. If no isolated test database is available, document that login provisioning and authenticated end-to-end testing remain blocked rather than touching the configured database.

## 3. Delivery map and gates

| Phase | Primary epics | Product increment | Exit gate |
| --- | --- | --- | --- |
| 0 — Audit and validation | E00 | Actual app baseline, customer problems, migration plan | G0: evidence and approved bounded MVP |
| 1 — Shared platform | E01, E02 | Safe identity, tenancy, entitlements, telemetry | G1: enabled data paths isolated, legacy behavior preserved |
| 2 — Personal MVP | E03, E04, E05, E06 | Individual goal → plan → act → recover → review | G2: safe functional slice, staged beta, evidence |
| 3 — Business MVP | E07, E08, E09 (conditional), E10 | Objective → owned work → weekly plan/review | G3a: synthetic security/operational readiness; G3b: pilot value |
| 4 — Intelligence | E11 | Selected advanced B2C/B2B and AI modules | G4 per module: demand, safety, quality, cost, repeated use |
| 5 — Sellable release | E12 + conditional E13 channel slice | Paid subscriptions, organization billing, support + growth | G5: verified commercial readiness and paid/retained value |
| 6 — Expansion | E13 remaining slices | Validated ecosystem/adjacent modules | G6 per module: buyer, permissions, economics and pilot exit |

PRD indicative windows: Phase 0 weeks 1–2, Phase 1 weeks 3–6, Phase 2 weeks 7–12, Phase 3 weeks 13–20, Phase 4 months 6–8, Phase 5 months 9–12, Phase 6 year 2+. These are planning assumptions, not deadlines. Replace with estimates after E00 establishes actual code state, team availability, budget, risks and dependencies.

**Two parallel tracks throughout:** engineering can build scoped prototypes with synthetic data; product/founder discovers and validates independently. Only cross the real-user/company/payment gates after required reviews. Phase gates may allow an explicit controlled deferral, never waive tenant authorization or irreversible-action protections.

---

## 4. Phase 0 — Audit, discovery and implementation design

**Goal:** Determine what is working, partial or unsafe; choose the narrowest valuable personal and team workflows.  
**Dependencies:** Existing repository access; approved test environment. No new model provider or paid integration needed.

| Package | Task | Output / acceptance evidence |
| --- | --- | --- |
| E00.1 | Read AGENTS/repo guidance, README, environment template, deployment docs; inspect branch/worktree; list actual runtime, package scripts, routes, API handlers, models, current owner fields, auth/admin, planner, billing, background jobs, integrations and tests. | File/path references and exact observations; unrelated changes listed; no secrets. Verify supplied working-tree observations rather than assuming them. |
| E00.2 | Run available lint/typecheck/build/tests safely; document commands, exit status, failures and environment. Identify test framework; add test infrastructure only after selecting compatible tooling. | Baseline report separates pre-existing failures from introduced ones. Lint cannot certify DB/E2E/build; do not collide with an active dev process. |
| E00.3 | Map every PRD requirement to current code/tests: existing verified, partial, missing, or unverified. Inventory collections, ownership filters, indexes, user IDs, old subscriptions, transitions, sync/cache/search and admin routes. | Initial 84-row traceability register; no feature declared done from screenshots/model presence alone. |
| E00.4 | Map data flow and threat model; design personal workspace ownership/backfill, auth policy, migration stages, backup/restore, orphan and duplicate handling, roll-forward/rollback, existing billing compatibility. | ADRs, disposable test DB migration plan, data/schema invariants and required approvals. |
| E00.5 | Verify planning prototype: preview, user approval, task/calendar side effects, ownership, retries, persistence, idempotency, stale-state checks and actual result. | Gap report against CORE-08, PER-02/03 and AI-03; keep prototype behind correct scope/flag if unsafe. |
| E00.6 | UX prototypes: Personal goal-to-action/recovery; Business goal-to-weekly-review; mock actual paths, empty/error states and workspace distinction. | Usability evidence; proposed nav/interface, no misleading live-feature claims. |
| E00.7 | Customer discovery: 15–20 individuals and 8–12 company buyers/users as hypotheses; test actual workflow pain, alternatives, costs, buyer, permissions and willingness to pilot. Recruit up to 20 consumer testers and 2–3 org design partners. | Consent-based research log, two independent ICP/problem hypotheses, baseline measures and go/no-go by segment. |
| E00.8 | Founder/engineering planning: approve first scope, capacity, costs, provider terms, connector candidate, data handling and owners. Rank E01/E02 tickets; define staging/CI and release strategy. | Approved epic slice, estimates after audit, decision register, roadmap revisions documented. |

### G0 — Phase 0 sign-off

- [ ] All 84 requirements have initial status, evidence or explicit unverified reason.
- [ ] Baseline tests/commands recorded; blockers and current repo constraints identified.
- [ ] Migration/rollback and threat model reviewed; safe disposable test environment identified.
- [ ] Both customer segments assessed separately. At least repeated pain and concrete pilot intent for selected wedge; unvalidated wedge remains gated. No real company content.
- [ ] Founder selects initial workflow and approves Phase 1 scope; no destructive action or production data access implied.

**Stop condition:** If evidence is inadequate, fix discovery or code-access blocker. Do not rewrite project or start all phases.

## 5. Phase 1 — Shared SaaS foundation

**Goal:** Make Personal and Business data isolation technically sound without breaking existing customers.  
**Prerequisite:** G0 for shared foundation.  
**Epics:** E01 Tenant/Auth; E02 Entitlements and telemetry.

| Package and PRD slice | Implementation work | Testable acceptance |
| --- | --- | --- |
| E01.1 CORE-01 | Audit and preserve NextAuth/credentials/OAuth (if confirmed), verification, reset, sessions and profile; create idempotent default Personal workspace per verified user. | Repeat signup/OAuth callback creates one workspace; expired/revoked sessions fail; existing sign-in regression passes. |
| E01.2 CORE-02 | Define Organization, Workspace, Membership, Invitation, Team scopes; distinguish immutable personal ownership/org ownership; invite expiry, revoke, switcher and team memberships. | Uniqueness, single-use invite, expiry, last-owner and two-org cases; switch resets workspace-bound caches/search/context. |
| E01.3 CORE-03 | Central deny-by-default policy for actor, workspace, membership, role, resource ACL, service principal and platform vs customer admin. | Guess ID, forge role/orgId, bypass UI/direct API, revoked actor and service scope tests fail closed; no resource metadata leakage. |
| E01.4 migration | Inventory legacy user-owned collections, add compatible workspace field/backfill in disposable DB; verify deterministic personal mapping, orphan/duplicate report and count/hash reconciliation. | Dry-run and rerun idempotent; no lost IDs/history; compatibility endpoints enforce ownership; rollback/roll-forward tested; prod migration requires separate approval. |
| E01.5 CORE-02/03 + migration | Remediate every currently enabled old/new API, search, export, file, job, cache, index and admin path; only cutover to required workspace ID after compatibility and verification. | Both old and new paths checked, cross-tenant suite and regressions pass. No legacy fallback leaks; unknown owner fails safe. |
| E01.6 BIZ-01 | Organization onboarding/admin in synthetic/flagged environment, owner transfer and invitation/role actions; separate platform /admin. | Company admin only manages permitted org, cannot elevate scope or read private tasks; audit events recorded. |
| E01.7 CORE-04 | Consent, privacy controls, connector revocation contracts, export/delete request/status and ownership boundary. Define memory visibility, retention and deletion interface; actual AI memory later. | Scoped export expiry, authorization, deletion of active/derived data per policy, clear consequence/confirmation; no unsupported claims. |
| E02.1 CORE-11 foundation | Central entitlement service, payer types, AI meter and feature flags. Reconcile existing subscriptions/entitlements before enabling any new billing path. | Shadow/compare existing plans, renewal and access regression; idempotent metering and no UI-bypass escalation. Do not invalidate existing paid users. |
| E02.2 AI-11 baseline | Provider abstraction/config and model versions; per-actor/workspace/workflow budget, cooldown/limits, redacted trace and kill switch. | Budget-exceeded safe response; manual fallback; no unauthorized provider context; cost/event dedupe. |
| E02.3 NFR baseline | Request IDs, safe errors, schema validation, pagination, rate limits, TLS/encryption/secrets, audit, log redaction, alarms, restore drill, operational roles and incident playbook. | Test auth/tenant/error/secret handling and restore on synthetic data. Measure baseline performance; no empty security compliance claim. |
| E02.4 analytics | Event schema v1 and safe telemetry; signup/workspace/invite, entitlement/usage and trust events with schema, pseudonymous IDs and dedupe. | No raw task titles, notes, prompts, audio, financial records or tokens; dashboard admin counts only authorized metadata. |

### Migration checkpoints (do not skip)

1. **Inventory and dry run:** all records mapped; report invalid/ambiguous owners; no destructive fix.
2. **Compatibility:** deploy backward-compatible schema and guarded legacy/new reads; tests prove existing accounts and billing still work.
3. **Backfill:** run idempotently in disposable/staging database, compare counts/references, preserve IDs. Approved real migration only after backup/restore and operational review.
4. **Cutover:** enable migrated path for controlled cohort after parity and authorization tests; abort on discrepancy. Require workspace ID once verified; remove fallback only in separately reviewed cleanup.
5. **Recovery:** document rollback/roll-forward and reconcile concurrent writes; never restore over valid new user changes without reviewed recovery strategy.

### G1 — Foundation gate

- [ ] Existing personal account, task/goal/calendar and subscription regression checks passed for affected behavior.
- [ ] All **currently enabled** tenant paths pass negative tests: list/read/write/direct IDs/search/snippets/export/jobs/AI/index/file/signed URL/cache/service/admin.
- [ ] User-derived ownership and immutable workspace model, migration/backfill, rollback and restore evidence approved.
- [ ] Roles, invites, revoke, switch, consent, export/deletion, audit, entitlements, telemetry and budgets tested for enabled functionality.
- [ ] Synthetic Business foundation only; customer org data onboarding remains disabled until G3a. Newly added paths require repeat isolation tests, not reliance on G1 alone.

## 6. Phase 2 — Momentum Personal MVP

**Goal:** Ship a usable goal-to-execution loop that remains useful without AI.  
**Prerequisite:** G1 for any migrated/tenant-scoped functionality.  
**Scope:** Basic focus/habits, manual Pulse, career starter; no new marketplace, voice, advanced accountability, financial, autonomous automation or advanced AI-reporting products.

### E03 — Execution objects and planning primitives

| Package | Scope | Acceptance |
| --- | --- | --- |
| E03.1 CORE-05 | Goals/outcomes, measurable success criteria, owner, dates, visibility, milestone links and evidence. Preserve existing goal features. | Progress explicit, not AI-invented; history, archive and link/unlink tests. |
| E03.2 CORE-06 | Tasks/projects, status, estimate, due timezone, priority, recurrence, dependencies, evidence, history. | CRUD and valid transitions; dependency cycle rejected, recurrence retries deduped, completion history preserved. |
| E03.3 CORE-08 | Day/week calendar and local events, availability, fixed/flexible/locked intervals, buffers, plan snapshots and validator primitives. | DST/timezone, capacity/overlap, locked event, draft/version behavior and manual plan tests. No LLM scheduling authority. |

### E04 — Personal experience

| Package | Scope | Acceptance |
| --- | --- | --- |
| E04.1 CORE-07 | Universal text/link/manual capture and optional safe attachment metadata; editable classification/dedupe, preserve original source. | AI offline capture works; duplicates reviewable; attachments enabled only after file security. |
| E04.2 CORE-09 | In-app reminders/digests, quiet hours, timezone, opt-out and delivery auth. | Duplicate retry and unsubscribed delivery tests; no leakage after revocation. |
| E04.3 CORE-10 | Workspace-scoped keyword search/activity. | Hidden content absent from snippets/counts/exports; freshness state and index cleanup. |
| E04.4 CORE-12, PER-01 | Preferences and Today with three explainable priorities, day timeline, goal context, unscheduled list, capture and reorder. | Manual operation without AI; loading/error/empty/stale state; mobile/keyboard/accessibility. |
| E04.5 PER-04 basic | Self-reported habits and focus timer with persisted timestamps and optional task linkage. | Refresh/resume, skip vs failure, no diagnostic claims and no duplicate completion. |

### E05 — Adaptive planner and trusted Action Center

| Package | Scope | Acceptance |
| --- | --- | --- |
| E05.1 PER-02 | Deterministic capacity-aware planner using E03 primitives, fixed commitments, dependencies, buffers, deadlines, splits and user choice; create draft and infeasible/unscheduled reasons. | 120 min free / 180 min work schedules only feasible minutes after buffer; locks preserved; dependencies valid; manual alternative. |
| E05.2 AI-01, AI-02 | Workspace-scoped assistant and Goal Architect produce typed, editable drafts with evidence, assumptions and resource links; provider quotas. | Schema rejects invalid draft; no invented capacity, source or completion; accepted nodes created once through authorized services. |
| E05.3 AI-03 | Persist ActionProposal, immutable approved diff, reviewer/expiry, expected target/policy versions, idempotency, run/step status, read-after-write verification, partial failure and compensation. | Reject/expire/stale/revoked/over-budget cannot execute; repeat execute cannot double-write; partial and unverified outcomes shown as such; undo only if supported. |
| E05.4 PER-03 | Recovery offers defer/drop/split/renegotiate and affected goal consequences; preview, select/edit, approve through E05.3. | Overdue overload stays feasible; no locked changes; reject leaves originals; stale approval offers new draft. |
| E05.5 AI-11 continuing | Golden eval cases (synthetic/authorized), tool allowlists, injection/permission/constraint/failure tests, cost and p95 timing. | No unauthorized/wrong-target test mutation; kill switch; budget and manual fallback. |

### E06 — Personal beta and measured value

| Package | Scope | Acceptance |
| --- | --- | --- |
| E06.1 PER-05 basic | Manual daily/weekly reflection, approved plan vs actual, goal evidence, overdue trend and missing-duration labels. | Formula/date range explicit; correctable logs, no AI reporting requirement yet. |
| E06.2 PER-07 starter | Simple career roadmap grounded in target role, user evidence and goal milestones. | User corrects skill assertion; unknown/inferred labeled; no made-up resume or job chance. |
| E06.3 EXT-01 | Responsive/PWA capture and optional offline private draft, permission-safe caching. | Reconnect duplicate handling, logout/switch purge, keyboard/mobile and offline fallbacks. |
| E06.4 | Instrument and verify activation, time-to-plan, D7/D30, repeat plan, recovery, proposal outcomes and cost. Conduct end-to-end feature-flagged Personal beta. | One complete user journey with manual fallback; release checklist; cohort/qualitative feedback and pricing intent recorded. |

**Optional early calendar read-only:** If Personal validation proves real calendar availability is necessary, move E09's EXT-02 read-only slice into Phase 2 through an ADR. It remains E09 ownership and must pass authorization, source freshness, revoke and timezone tests. Do not enable external writes before Action Center + connector write-specific evidence. Otherwise use local calendar/declared availability.

### G2 — Personal MVP gate

- [ ] User can create goal, milestone/task, capture, plan, complete evidence, recover and review without AI.
- [ ] Generated drafts constrained; approval/reject/stale/replay/partial failure and verification tests pass.
- [ ] Mobile/accessibility/empty/error/offline, privacy, export/deletion and data isolation tests passed for added paths.
- [ ] Personal beta activated with consent; record repeat meaningful outcomes and willingness to pay. Targets are hypotheses, not mandatory fabrication. If usage weak, fix the core loop before expansion.

---

## 7. Phase 3 — Momentum Business MVP

**Goal:** Allow one isolated team to align outcomes, ownership, weekly plans and blockers without replacing its whole stack.  
**Prerequisites:** G1 and E03–E05 shared kernel; Business demand validation. Personal beta results inform product but are not a security dependency.  
**Scope:** Team execution only; no full CRM/HRMS/ERP, no employee scoring, no uncontrolled outbound AI or unnecessary connectors.

### E07 — Company execution primitives

| Package | Scope | Acceptance |
| --- | --- | --- |
| E07.1 BIZ-02 | Company/team objective → outcome → projects/tasks, baseline/target/unit/owner/metric evidence. | Missing owner/baseline flagged, consistent units and overrides with reason/history. |
| E07.2 BIZ-03 | Team project list/board/basic timeline, milestones, dependencies, visibility, comments and activity. | Every view uses identical server ACL; valid transitions and no dependency cycle; hidden edge redacted. |
| E07.3 BIZ-04 | Eligible assignment/acceptance policy, capacity declaration, authorized calendar free/busy (when supported). | No overload or private event content; ownership and affected-user notifications verified. |
| E07.4 BIZ-05 | Weekly team plan with objectives, owned tasks, estimates, dependencies and reviewed version; revise transparently. | Approved snapshot immutable; unassigned work flagged and completion not guessed. |
| E07.5 BIZ-06 basic | Blocker owner, affected task, severity, first seen/next review/resolution evidence. | Age formula and scope correct; no punitive employee score. Advanced escalation belongs E11. |
| E07.6 BIZ-08 | Comments, mentions, watchers, async updates, handoffs and review request. | Guest scoped; mentions do not reveal hidden records; review version immutable. |
| E07.7 BIZ-09 basic | Team outcome, owner coverage, milestone movement, overdue work, plan follow-through and blocker age. | Denominator/source/as-of/stale warning and scoped reporting; no personal data. AI report later. |

### E08 — Momentum Bridge (exclusively owns BIZ-07)

- E08.1 Build private My Day projection that reads only currently authorized company assignments and own Personal data; no cross-tenant record copies or shared AI memory.
- E08.2 Implement opt-in free/busy or declared availability projection with explicit sharing scope, not personal event names, notes, habits or goals.
- E08.3 Enforce offboarding and revocation: deny subsequent server access, cancel/re-authorize pending jobs, invalidate user/company caches and preserve personal account.
- **Acceptance:** two company spaces + one private space; company owner search/report/export/AI query cannot obtain personal content; employee sees only permitted assignments; revoked membership clears projection and access; approved share can be revoked.

### E09 — First connector (conditional owner of EXT-02 or EXT-03)

- E09.1 Select at most one pilot-required provider: EXT-02 calendar or EXT-03 project tracker/GitHub. If no demand, document manual import/entry and defer connector. Do not require E09 completion when experiment does not depend on it.
- E09.2 Verify official API/permission/terms, narrow OAuth scopes, secure token storage, revoke, sync cursor/idempotency, original IDs, links, field ownership, external version, stale status and conflicts.
- E09.3 Support read/import first. External reviewed write only when separate test/export policy and required approval, version and verification pass. No blind retries or duplicate task creation.
- **Acceptance:** connector timeout, rate limit, stale cursor, source deletion, revoke, wrong tenant and edited external record tests pass; explicit permissions; no misrepresented sync or write result.

### E10 — Business pilot and readiness

- E10.1 Complete synthetic end-to-end company journey (owner creates org, invite, objectives, assigned tasks, weekly plan, blocker, scoped report, member revocation).
- E10.2 Repeat authorization matrix for every **new** endpoint, job, report, AI retrieval, file/cache, connector and guest path. Verify no personal content exposed and audit/revocation/export/deletion complete.
- E10.3 Document pilot scope, data owner, permitted sources, security/privacy controls, support escalation, baseline and deletion/export commitments. Validate provider processing and retention terms; obtain clear customer agreement and responsible internal sign-off.
- E10.4 Only after G3a, run 2–4 week proposed pilot(s); measure actual workflow effort, repeat weekly review, ownership coverage, blocker age, milestone reliability, AI cost/trust and willingness to pay. Keep prototype and customer data separate.
- E10.5 Decide continue/pivot/pause and capture buyer evidence. No forced tracker migration or invented value claims.

### G3a — Before real company content (hard gate)

- [ ] G1 controls reverified for all enabled Phase 3 paths, including cross-tenant, old APIs, service principals, job execution, AI retrieval and free/busy.
- [ ] NFR-01–07 mandatory controls proven; NFR-08–18 applicable for actual pilot deployment verified (backup restore, availability/fallback, accessibility, telemetry, secrets, export, file/abuse as enabled).
- [ ] Organization admin distinct from platform admin; member/guest/owner transfer and cache purge verified.
- [ ] Pilot data owner, scope, terms, incident/support ownership, export/delete and source permissions approved.
- [ ] Security/privacy owner records evidence and authorizes limited customer data for this precise pilot. If gate fails, synthetic-only.

### G3b — Business value gate

- [ ] Pilot completes weekly execution loop with evidence-linked authorized report and recorded baseline.
- [ ] Buyer and users provide repeat-use, measurable-effort/value and willingness-to-pay feedback. Insufficient evidence means revise workflow, not simply add features.
- [ ] No unresolved critical security issue, unauthorized/wrong-target action, or over-budget uncontrolled workflow.


## 8. Phase 4 — Momentum Intelligence and selected integrations

**Goal:** Add advanced modules only when a selected workflow demonstrates demand and shared safety prerequisites pass.  
**Epic:** E11. Build a few independently useful slices, not all AI agents in parallel.

### Delivery ordering within E11

| Package | Requirement slices | Dependencies | Work and observable acceptance |
| --- | --- | --- | --- |
| E11.1 Intelligence platform | AI-05, AI-06, AI-11 continuing | E01–E05, approved data sources | Editable/expiring user-set, inferred and sourced memory; separately scoped Personal/Business execution graph; ACL-filtered RAG, citation and deletion/revoke. Verify cross-tenant and injection cases, “not found,” cost/latency and fallback. |
| E11.2 Personal/Business Pulse | AI-04, PER-05 advanced, BIZ-09 advanced | E06 baseline; E07 basic report; G3a for company | Opt-in proactive brief/exception with quiet hours, caps, source date/confidence; evidence-linked intelligence, transparent formulas, correction/dismiss; no hidden scores. |
| E11.3 Career and learning packs | PER-07 advanced, PER-08, PER-09, PER-11 | E06 starter; E11.1 if retrieval used | Evidence-based skill map; sourced job/internship/GSoC tracker and expiry/duplicate review; editable resume/portfolio from user facts; learning/quiz/revision/spaced repetition. No fake credentials, automatic application or job guarantee. |
| E11.4 Knowledge and tutor | PER-13, PER-12 | E11.1; file security | Personal Second Brain, notes/documents, source links, editable relations and grounded tutoring/citations; permissions and derived index deletion; manual fallback. |
| E11.5 Practice and habit extensions | PER-10, PER-04 advanced, PER-06 | E04 basic, E06 demand; privacy/consent | Text mock interview and transparent rubric, optional consented recordings only after voice/review; advanced focus summaries/routines; opt-in partner groups/share preview/revoke; no diagnosis, emotion analysis or employer rankings. |
| E11.6 Connectors by demand | EXT-02, EXT-03, EXT-04 (remaining slices); BIZ-13 | E09 or manual path, E05 Action Center | Calendar/project/read-write sync only scoped and verified; GitHub/one tracker Engineering OS; permissioned email/chat/meeting imports; sources, versions, conflicts, revoke, no automatic external sends. |
| E11.7 Business intelligence | BIZ-06 advanced, BIZ-10, BIZ-11, BIZ-12 | E07/E08, G3a and relevant connectors | Blocker escalation and ownership response; Commitment Radar source-linked drafts (blank ambiguous owner/date); decision journal versions; nonmutating what-if simulation, assumptions and approved changes. |
| E11.8 Market/Deliverable Studio | AI-07, AI-08 | permissioned sources; E11.1 if applicable | Topic/source allowlists and dated sourced briefs; label opinion and incomplete access, no private scraping/posting; editable artifacts with provenance and review, no auto-send. Start with text/report templates. |
| E11.9 Specialized agents | AI-09 | E05, E11.1, selected proven tools | Narrow planning/research/analytics/project/learning agents, output contracts, bounded runtime/steps/cost, no permission expansion; verify end state and partial failures. No unnecessary multi-agent calls. |
| E11.10 Recipes starter | AI-10 starter | E05, tested E11.6/9 as needed | Selected scheduling/webhook workflows with conditions, dry-run, policy, approval, version, pause, history and idempotent retry; preview/no mutating dry run; limits and kill switch. Full visual builder later. |
| E11.11 Multilingual/voice | AI-12; optional PER-10 voice | E04 capture; consent and evaluated provider | Opt-in mic, editable transcript, no background listening; English first and separate Hindi/Hinglish eval; decline storage and manual retry. |

**Selection rule:** Prioritize P1 slices with strongest repeat-use/paid-demand evidence. E11.1 may be split into memory and RAG increments; do not ingest documents before file/access controls. E11.6 connector can move earlier if validated and approved; record actual dependency. AI-11 evals are continuous, not only E11.

### G4 — Per-module gate

For each selected module record candidate user/buyer, repeated problem, baseline, requirement IDs, data/source permissions, dependency, acceptance cases, expected unit cost and threshold, quality/latency measurements, accessibility/consent review, fallback, feature flag, support and experiment outcome.

- [ ] Required PRD acceptance and relevant NFR tests pass; no unauthorized writes, unreliable external claims or stale source treated as fresh.
- [ ] Customer consent, scope and data handling verified for enabled source/connector.
- [ ] Successful workflow cost and quality measured; repeat use or willingness to pay supports continuing.
- [ ] Unselected modules explicitly DEFERRED. A validated subset can close this phase; do not build every line item by default.

## 9. Phase 5 — Commercial launch and growth

**Goal:** Convert proven personal and team value into a sellable product.  
**Epic:** E12 (commercial); optional E13 channel experiment if validated.  
**Prerequisites:** G2/G3b for corresponding edition, E02 entitlements, legal/payment/production readiness. Do not make one edition wait for every Phase 4 module or the other edition's outcome; commercialize whichever meets its own gates, while preserving existing users. Proposed paid-pilot validation can happen earlier through separately approved, correctly documented non-automated commercial arrangements; do not enable production billing or charge anyone without payment readiness and authorization.

| Package | Work | Acceptance |
| --- | --- | --- |
| E12.1 CORE-11 paid | Personal Free/Pro and Business subscription/payer models, seat/usage allowances, current-plan migration, trial terms, checkout, signed/idempotent webhooks, out-of-order events, renew/reconcile, failed payments, downgrade/cancel, invoices and support/refund handling. | Sandbox provider tests; duplicate webhook no double charge/credit; correct payer/seat limits and payment state; downgrade preserves records/export; existing subscribers unchanged until approved migration. |
| E12.2 BIZ-17 | Organization billing owner/admin delegation, seat controls, pooled AI budgets, audit/export, retention and connector settings. | Permissions and role separation; invoice and seat change checked; revocation, export and cancel safe. SSO/SCIM/residency only if buyer case and verified implementation. |
| E12.3 Customer onboarding/trust | Product pages and contextual onboarding, feature flags, docs distinguishing shipped vs planned, support/help, trust/data-flow/vendor/subprocessor/retention docs, incident response and security questionnaire. | Verified claims only; support staff metadata by default; privacy/legal/contract/provider review and readiness recorded. |
| E12.4 Pricing validation | Test Free ₹0, Student Pro ₹149, Personal Pro ₹299, Business ₹499/seat monthly, Enterprise custom as previous hypotheses. Evaluate actual demand, AI costs, taxes, fees, refunds and support. | Clear price, renew and cancel terms; no invented commitments or unlimited costly features; actual revenue separately from forecasts. |
| E12.5 Growth and sales | Founder-led company discovery/demo/security review/pilot/renewal; free tools (roadmap, goal planner, timetable, resume sample, meeting action extraction), referral and public templates, college/community tests. | Track activated users and meaningful outcomes, not merely downloads; no spam/fake reviews or misleading feature promises. No transfer of Personal data into company space. |
| E13.1 optional channel | EXT-05 browser/share-sheet/messaging capture or EXT-06 native/mobile/desktop candidate only if PWA/user feedback demonstrates need. Select one narrow channel and validate permission, scope, cache/session, notification consent, costs. | Release only after platform/API approval requirements, safe capture, revocation and mobile accessibility pass. If weak demand, defer E13.1 to Phase 6; do not implement again. |

### G5 — Sellable release

- [ ] Payment sandbox reconciliation, signature/replay/out-of-order cases, entitlement limit/seat, renewal, cancellation, invoice, downgrade and export verified.
- [ ] Production readiness/security, backup/restore, legal/privacy/vendor/retention/tax review, support capacity and response process approved for actual market.
- [ ] No unimplemented feature in paid plan. Verify actual pricing and customer authorization before any production charge.
- [ ] Individual/business pilot conversion, retention and variable cost evidence assessed separately. Founder decision to scale, iterate or stop; initial proposed milestones 10 paying individuals and at least one paid org pilot, not guaranteed.

## 10. Phase 6 — Evidence-driven ecosystem expansion

**Epic:** E13 remaining optional slices. **Prerequisites:** stable permission model, retained users, repeated paid value, margin/cost analysis and an approved business case per item.

| Package | Scope | Specific gate |
| --- | --- | --- |
| E13.1 deferred channels | EXT-05/EXT-06 only if deferred in Phase 5, additional channel increment based on real usage | Mobile/PWA demand, official scopes/platform policies, cache logout/revoke and cost; no duplicated implementation. |
| E13.2 Freelancer and clients | PER-14, BIZ-14 | Client milestones, project guest read/approval/approved reports, private/internal notes excluded, guest isolation, payment status sourced; no default transaction. |
| E13.3 Personal organizer | PER-15 | Journal, reading/household, self-reported wellness, budget organizer; explicit sensitive-data consent and private boundary. No medical/investment advice; legal/security review. |
| E13.4 L&D and departments | BIZ-15, BIZ-16 | Specific buyer and problem, scoped training/ops/marketing/support/sales packs; private learning untouched and no automated employment decisions. |
| E13.5 Workflow builder advanced | AI-10 advanced | Visual/no-code recipe editor, versioning, triggers, dry runs, bounded authorization, run history, revocation, rollback; untrusted recipes sandboxed/validated. |
| E13.6 Developer ecosystem | EXT-07 | Secure API/SDK/webhooks, MCP and potential ChatGPT app; granular OAuth, rate/budget limits, signed callbacks and writes via Action Center; external approval not assumed. |
| E13.7 Education | EXT-08 | Institution/learner separation, enrollment and explicit sharing consent, age/guardian/legal safeguards, no placement decision automation. |
| E13.8 Marketplace | EXT-09 | Moderated templates/agents/programs, creator rights, permission manifests, version rollback/uninstall, payments/refund/dispute, abuse and review; no arbitrary executable agent. |
| E13.9 Wearables | EXT-10 | Explicit opt-in minimal signals, scope and revoke; no employer visibility; prove device value before integration. |

### G6 — Per-bet gate

Every item needs its own brief (buyer, pain, feature/user journey, unit economics, sources/permissions, legal/security review, test/eval, launch criteria, support, stop condition). Evaluate after bounded pilot; reject/defer weak items. No implication all future bets are committed.

---

## 11. Cross-phase NFR evidence and release calendar

Retain the master PRD acceptance criteria. Security does not wait until launch.

| PRD ID | First required | Validation and recurring gate |
| --- | --- | --- |
| NFR-01 | P1 | Every enabled server/API/search/index/sync/job/report/export/AI/tool/file/cache route negative tested; repeat each new feature and G3a. Zero cross-tenant access tolerated. |
| NFR-02 | P1 | Secure sessions, CSRF where applicable, expiry/revoke, auth rate limits, operational admin MFA where supported; no tokens in logs. |
| NFR-03 | P1 | Role, resource and service scope; least privilege, share previews, private/Business boundary and revocation. Repeat with new agents/connectors. |
| NFR-04 | P1, before real files/connectors | TLS, managed at-rest encryption, secrets vault/KMS, short-lived scoped links, rotation and secret scan; no plaintext tokens. |
| NFR-05 | P1 | Restricted audit of identity/role/admin/access/export/connector/billing/AI approvals and execution as features ship; no raw secrets or private content. |
| NFR-06 | P1 | Consent, revocation, portability, data deletion and vendor processing verified before sending customer data. Retention periods approved and communicated; customer data not used for training by default. |
| NFR-07 | P2 AI, before any external AI/tool | Untrusted source separation, structured args, allowlists, server checks, budget, approved diff/version, injection/fail-closed tests. |
| NFR-08 | P1 baseline; pilot | Proposed 99.5% monthly core availability (not public SLA); observe errors, queues, fallback and backup restore. |
| NFR-09 | P1 baseline; P2 onward | Proposed p95 reads <500 ms, writes <800 ms under documented pilot load (excluding external provider calls), bounded AI draft p95 <30 s. Measure and tune, report unmet targets. |
| NFR-10 | Every user-facing slice | Target WCAG 2.2 AA where applicable; keyboard, screen reader, contrast, focus, states, reduced motion, mobile. |
| NFR-11 | P1 baseline; every AI/queue/integration release | Usage ledger, per-workflow/workspace limits, rate/concurrency/load tests, bounded retries and alarms, manual fallback. |
| NFR-12 | P1 before company content | Proposed RPO ≤24 h and RTO ≤8 h subject to restore drill; prove backup, migration rollback and documented retention conflicts. |
| NFR-13 | P1 | Redacted logs/traces, safe request/run IDs, queue/provider/error alerts, no private content in routine analytics. |
| NFR-14 | P2 calendar; every time-dependent feature | UTC canonical, IANA timezone, DST, recurrence, locale/week start; English/Hindi/Hinglish tested when released. |
| NFR-15 | P0/P1 and all releases | Dependency/secret scans, reviewed diffs, CI/branch protection, safe synthetic stage, threat model and rollback. |
| NFR-16 | P1, repeat each content type | Scoped export JSON/CSV/artifact, authorization, expiry/status, deletion/offboarding. |
| NFR-17 | P2 core; every connector/AI | Unavailable/stale banners, manual mode, safe retries, no blind replay; verify results. |
| NFR-18 | P1 rate limits; before attachments/imports/marketplace | Traffic/payload/file limits, malware/file scanning and unsafe-content controls **before enabling inputs**, report/appeal and moderation before marketplace. |

Numeric NFR targets are inherited PRD hypotheses, not measured performance, legal assurances or public SLAs. Owners must document applicable load, environment, measurement window and pass/fail before promising availability or recovery.

### Standard release evidence

- Unit, integration, E2E, negative security, regression, accessibility, migration/rollback and cost tests as applicable to enabled feature.
- Test record includes exact commands, dates, environment (synthetic/staging/prod approved), expected/actual result, relevant IDs and redacted logs.
- Feature flags and rollback safe for existing users and concurrent writes; document migration version and backup/restore.
- Quality check: no fabricated source, wrong-target or unauthorized action; verify actual end state before showing success. Budget exhausted and provider outage safe.
- Release sequence: local/synthetic → CI → staged synthetic tenant → internal dogfood → consented flagged cohort → measured pilot → production rollout. Any unresolved critical bug stops release. Security incident: disable affected tool/route, contain, preserve safe evidence, investigate, appropriate notifications, prevention and reviewed recovery.

## 12. Analytics implementation by phase

Use PRD §16 formulas, denominators and data rules; this section assigns ownership and measurement timing. Targets are proposed validation criteria, never actuals. Document event taxonomy with timestamp/schema version, pseudonymous actor, workspace class, trace IDs and safe numeric/enumerated properties. No raw task title, notes, email, document, audio, prompt, credential or financial detail. Do not combine individuals with teams.

| Phase | Measurement contract and evidence |
| --- | --- |
| 0 | Define meaningful outcome, opportunity segment, comparable workflow baseline (report preparation time, blocker age); record user research consent and current app metric gaps. |
| 1 | Server event schema v1 for account/onboarding/workspace/invite, entitlement/usage, authorization/audit/export/delete. Deduplicate events; scope dashboards; safe telemetry inspection. |
| 2 | Capture, goal/milestone, plan draft/review/approve, task/focus completion, recovery start/apply, proposal and action status, success/cost, cohort activation/time-to-plan, D7/D30 and weekly repeat. Validate no raw content. |
| 3 | Team owned work, blocker open/resolve, approved weekly plan/review, invitation-to-active, source freshness, pilot reporting minutes, milestone reliability; aggregate authorized team only. |
| 4 | Per-module adoption, correction/rejection, citation/constraint quality, tool success/partial/failure, latency, cost per successful workflow, budget and revocation; compare to relevant baseline. |
| 5 | Provider-confirmed trial/activation/cancel, separate B2C/B2B MRR/churn/NRR, conversion, expansion, variable cost/gross contribution, support; actual vs illustrative separated. |
| 6 | New module buyer/pilot outcomes, retention, scoped privacy/safety incidents, creator/developer economics where applicable. No combined misleading denominators. |

### Metric gates (from PRD; refine with actual cohorts)

| Metric | Definition / proposed target |
| --- | --- |
| North star | Weekly distinct Personal users and separately Business teams completing at least one meaningful goal-anchored outcome in accepted plan with evidence. No spam count. |
| Personal activation | New eligible signup creates/captures goal, makes/accepts plan and finishes meaningful step within 7 days ÷ new eligible signups; proposed ≥40%. |
| Time to useful plan | Median onboarding start to first feasible accepted/manual plan; report those who never activate separately; proposed ≤5 minutes. |
| D7/D30 | Cohort returns and performs meaningful action in consistent day/window; proposed D7 ≥30%, D30 ≥15%. |
| Weekly repeat | Users with plan in consecutive weeks ÷ prior-week plan users; proposed ≥40%. |
| Plan/recovery value | Committed completed items ÷ due approved snapshot (cancellations/deferred separate); recovery accept+next meaningful step in 7 days ÷ recovery users; compare own baseline. |
| Business activation | Pilot orgs with members, scoped project, owned tasks and completed review ÷ enrolled pilot orgs; proposed 2 of first 3. |
| Ownership coverage | Active eligible committed items with authorized owner ÷ eligible active items; proposed ≥90%. |
| Blocker age | Median opened→resolved duration (resolved blockers); open age separate, proposed 15% improvement vs baseline. |
| Reporting friction | Median minutes to comparable evidence-linked status report; proposed ≥25% reduction relative to pilot baseline. |
| Milestone reliability | On-time completed ÷ all due milestones including overdue unfinished; deadline changes separate; trend baseline. |
| AI proposals | Approved without edit ÷ reviewed; report edited, rejected and stale separately; diagnose, do not force acceptance. |
| AI actual action success | Verified successful authorized actions ÷ attempted; partial/failed/canceled/retries separate; proposed ≥95% selected low-risk pilot tools. Zero unauthorized/wrong-target mutations tolerated. |
| AI costs | Provider + variable tool/job cost ÷ successful workflows; per-recipe limits set before release; p95 timing under documented load. |
| Commercial | Actual normalized recurring revenue, paid conversion, retention/churn/NRR and contribution after applicable variable cost; initial targets 10 voluntary paying consumers and ≥1 paid org pilot. |
| Trust | Isolation test pass rate, revocation/deletion completion, audit and incidents. Stop affected flow on security failure. |

Use pilot results to adjust, not manipulate metrics. A small cohort is directional; record sample size, observation window, missing data and version.

## 13. Epic dependency map (canonical IDs)

| Epic | Owner responsibility | Prerequisites | Exit |
| --- | --- | --- | --- |
| E00 | Discovery & audit | Repository access | G0 |
| E01 | Tenant/auth foundation incl migration | E00/G0 | Role/ownership/compatibility tests |
| E02 | Entitlements, telemetry, cost/security baseline | E01 core scope | G1 jointly with E01 |
| E03 | Execution objects & constraints | G1 | CRUD/dependency/calendar validation |
| E04 | Personal surfaces & manual fallback | E03 | Responsive manual workflows |
| E05 | Adaptive planner & safe AI review/recovery | E02–E04 | Draft/approval/constraint/verification evidence |
| E06 | Pulse basic, Career starter, PWA, Personal beta | E04/E05 | G2 |
| E07 | Company execution | G1, E03–E05, validated B2B wedge | Scoped team planning and review |
| E08 | Workspace Bridge | E01, E03, E07 | Privacy/offboarding tested |
| E09 | First connector (conditional) | E01, E03; E05 before writes; pilot demand | Scoped read/import and selected reviewed writes verified |
| E10 | Business readiness and pilot | E07/E08; E09 *if required*, all applicable controls | G3a pre-data, G3b pilot outcome |
| E11 | Selected intelligence | E05; relevant E06/E07/E08/G3a/G3b and demand for selected edition | G4 per module |
| E12 | Commercial billing/support/GTM | E02, relevant edition G2 or G3b, production readiness | G5 |
| E13 | Expansion/conditional channel | Validated retention, safety, contribution and module dependencies | G6 per module |

**Parallelizable with coordination:** Independent UX prototypes/customer research and repo audit during Phase 0; nonmutating E03 domain tests and E04 designs once interfaces agreed; independent Personal and Business pilot preparation after shared foundation; separately bounded E11 modules only after common permission/proposal interfaces and approval. Avoid concurrent conflicting migrations, schema ownership edits or shared authorization changes. Do not select parallel agents by default for overlapping files. Assign work packages with file boundaries and merge/test owner if using parallel developers.

## 14. Implementation protocol for Codex

### Copy-ready starting instruction (Phase 0 only)

Read the master PRD and this revised execution plan. Perform E00.1–E00.5 repository audit before modifying feature code. Inspect repository guidance and current worktree; preserve unrelated changes. Report actual technology, routes, models, data ownership, auth/admin, AI planner/proposal, billing/entitlements, integration and testing baseline with exact file references. Compare all 84 PRD IDs; classify existing verified, partial, missing or unverified; give evidence, missing acceptance criteria and next action. Use synthetic/disposable test data. Do not expose secrets, reset the worktree, modify live databases, make external paid calls or deploy. Propose additive migration and tenant test strategy; identify blocking decisions. Separate product discovery tasks E00.6–E00.8 that require founder/customer input. Stop at G0 review; do not jump to Phase 1 without approval.

### Reusable next-work-package instruction

Implement only selected package [ID] after verifying dependency and gate evidence. Read its exact PRD acceptance criteria and actual repository patterns. Reuse existing complete components; if partial, implement missing criteria only. First report file scope, tests and risks; make small additive changes, no unrelated edits. Add unit/integration/E2E or security tests appropriate to actual behavior, run safe baseline and new validation, record command/result and limitations. Review migrations/rollback and feature flag; ensure current data ownership, session/role, source permissions, rate/cost, stale/conflict, idempotency and error/fallback safeguards where applicable. Update traceability with exact code/test evidence. Stop before next package and summarize blockers; never mark DONE based on lint or UI appearance only.

### Phase handoff report template

- Phase, epic/package, requirement slices; owner and status.
- Existing baseline and implementation changes with file paths.
- Requirements completed (tests and acceptance evidence), partial/deferred/blocked with reason.
- Validation commands, results, synthetic/staging data boundaries, baseline vs new issues.
- DB migration / compatibility / rollback / feature flags.
- Security and privacy review, enabled paths, unsupported claims and known limitations.
- Metrics/result, customer evidence, next dependency.
- Gate decision: PASS / FAIL / CONDITIONAL (only non-safety deferrals with documented owner) / NOT RUN; who reviewed, date and next action.

## 15. Immediate execution queue

1. [ ] **IN PROGRESS — E00.1–E00.3:** initial repo/test baseline and 84-row register recorded in `docs/audits/PHASE_0_AUDIT.md` and `docs/requirements/TRACEABILITY.md`; deeper route-level acceptance verification remains open.
2. [ ] **IN PROGRESS — E00.4–E00.5:** workspace ownership/migration and planner gaps documented; disposable-DB rehearsal and migration/rollback design remain open.
3. [ ] **IN PROGRESS — E00.6–E00.8:** both synthetic UX prototypes are available at `/admin/prototypes`; public desk research is recorded in `docs/research/PHASE_0_DESK_RESEARCH.md`, but interviews/pilot intent are not collected; first-wedge/G0 approval remains pending.
4. [x] **COMPLETE — E01.3a (bounded slice):** added the deny-by-default workspace capability policy and focused tests. No API consumes it yet; resource/team ACLs and integration remain open. No Business route/data enabled; G0 remains open.
5. [ ] **PARTIAL — E01.2 foundation:** added `WorkspaceInvitation` persistence with hashed tokens, pending-email uniqueness and expiry indexing, plus pure token usability tests. Invite/revoke/accept routes and membership transaction remain open.
6. [ ] **PARTIAL — E02.1/E02.2 foundation:** added central entitlement snapshots, idempotent AI usage events, daily budget enforcement and read-only entitlement status API; legacy billing remains unchanged. Reconciliation, provider abstraction, kill switch and operational evidence remain open.
7. [ ] E01.4–E01.7: staged backfill and guarded legacy endpoints, admin separation, consent/export/deletion, approved migration.
8. [ ] **PARTIAL — E01.4 migration audit:** added admin-only, read-only ownership dry-run for tasks, goals, habits and calendar records. No backfill or destructive migration is enabled; live counts/reconciliation/rollback remain pending.
6. [ ] E02: safe entitlements, billing compatibility, observability, AI budget baseline and G1.
7. [x] **PARTIAL SAFETY REMEDIATION — AI-03:** planner calendar writes now use deterministic per-user/task/local-day IDs and reconcile exact duplicate retries. This is not a persisted Action Center or DB concurrency proof; AI-03 remains partial and G2 is not passed.
8. [ ] E03 → E04 → E05 → E06: first complete Personal slice and G2; do not on-board real company content.
9. [ ] E07 → E08 → E09 if required → E10 G3a/G3b: Business MVP and pilot.
10. [ ] Select E11 based on evidence, commercialize the validated edition through E12, then evaluate E13 later.

**Do not start by building an agent marketplace, all connectors, native clients, Education or finance/health packs.** These are demand-gated options, not prerequisites for a successful initial release.

## 15A. Remaining code implementation phases

This is the current code-only sequence for the remaining register. It does not turn research, provider credentials, production operations or customer evidence into code-complete claims.

| Code phase | Scope | Exit gate |
| --- | --- | --- |
| C0 — Core contract and DB integration | Disposable MongoDB integration suite; workspace authorization on every enabled route; migration/rollback rehearsal; request/audit IDs; API negative matrix. | Cross-tenant read/write/search/export/job tests pass; rollback is demonstrated on synthetic data. |
| C1 — Personal execution loop | Task/goal/project linkage, planned effort, actual time logs, weekly planned-vs-actual reporting, recurrence, dependencies, capacity/buffer planning, recovery, undo and evidence. | User can capture → plan → work → complete → review one week; stale/conflict/retry cases pass. |
| C2 — Personal AI safety and quality | Action Center persistence/concurrency, calendar lifecycle, compensation, grounded knowledge retrieval, memory controls, prompt-injection golden tests, cost/latency budgets and manual fallback. | Every tool mutation is approved, authorized, version-checked, auditable and verified at end state. |
| C3 — Business execution | Organization onboarding, role/resource ACLs, team task ownership, projects/objectives, weekly plans, blockers, reviews, private My Day bridge and aggregate Pulse. | Synthetic organizations pass isolation/offboarding/free-busy/privacy tests and complete a weekly review. |
| C4 — Selected integrations and platform | One demand-selected OAuth connector, sync/conflict/revoke worker, email/chat/meeting ingestion contract, developer API rate limits/retries/SDK contract, client portal and L&D completion. | Provider sandbox tests pass; revoked/stale/conflicting data fails safely; no unapproved external write. |
| C5 — Production readiness | Encryption/KMS/secret rotation, backups/restore, load and p95 measurements, accessibility audit, CI/security scans, attachment malware scanning, observability and incident/rollback runbooks. | Measured NFR evidence exists for the enabled slice; unresolved critical findings block release. |
| C6 — Conditional expansion | Native client, Education isolation, moderated marketplace and wearable/household adapters only after a demand/permission/economics decision. | Each module has a separate approved buyer, permission, safety, cost and pilot gate. |

The effort-tracking feature implemented in this work belongs to **C1** and is intentionally estimate-plus-user-entered-actual, not background time surveillance.

### Current sequence status — 2027-01-01

- **C0 in progress / code foundation implemented:** API guard contract, workspace capability matrix, disposable Mongo test guard, and synthetic reversible ownership rollback helper are present and tested.
- **C0 database gate remains open:** no `MONGODB_TEST_URI` is configured, so cross-tenant DB tests and live migration/restore rehearsal have not run. The configured application database was not contacted.
- **C1 complete for this code slice:** personal projects, task links, time-entry history, weekly reporting, capacity/buffer planning and recovery undo passed unit, lint, production-build, disposable-Mongo, authenticated API, ownership, idempotency, and stale-undo acceptance checks.
- **C2 complete for this code/evidence slice:** persistent calendar proposal draft→execute lifecycle, atomic Action Center review/claim, immutable approved diff, revoke and execution-time budget fail-closed checks, task/calendar allowlists, stale/version checks, audit, post-write verification, guarded compensation metadata, grounded source prompts, prompt-injection golden tests, memory expiry/privacy controls, budget-keyed provider calls, kill switch and manual fallback passed unit, disposable-Mongo concurrency, lint and production-build validation. Real provider samples, broader planner constraints and G2/beta evidence remain open.
- **C3 in progress for a synthetic Business slice:** least-privilege workspace capabilities, active-member/resource scoping, protected internal ownership fields, aggregate Pulse, private My Day bridge, opt-in declared/free-busy availability and member revocation with project/availability purge are implemented. Disposable-Mongo isolation/offboarding passed; complete weekly-review/onboarding UI and connector-backed availability remain next. No real company data is enabled.
- **C4 progressed — contract and sandbox slice:** connector scopes/capability gates, read-only cursor/conflict/revoke sync contracts, signed OAuth state/sandbox authorization, normalized email/chat/meeting ingestion with dedupe, developer API rate limiting/version metadata and durable webhook retry/idempotency, approved-deliverable portal sharing, and role-scoped L&D assignments are implemented. Real provider token exchange/adapters, SDK/MCP packaging and external data remain disabled.
- **C5 code slice extended:** provider payment-event dedupe/order protection, failed/refunded payment reconciliation, renewal state handling, idempotent checkout/invoices, user-scoped support cases, owner-only Business workspace billing/seat entitlements, backup/restore manifest validation, p95 performance budgets, accessibility/security contracts, and redacted audit metadata are implemented. Real payment sandbox reconciliation, tax/legal/support approval, restore/load/accessibility drills and production billing approval remain disabled.
- **C6 started — conditional registry:** permission-scoped feature-gated entries and install/revoke state exist for the candidate browser, native, developer, education, marketplace and wearable modules. No deferred module is enabled by default; actual expansion remains behind demand, permission and economics gates.
- **Next phase:** collect C5 external operational/commercial evidence and choose at most one C6 module only after its buyer, permission, economics and disposable-pilot gate is approved. Broader PRD criteria remain tracked as partial/missing in the requirement register.

## 16. Full requirement traceability register (initial)

This register lists every PRD ID exactly once. "Primary" refers to the scheduled implementation owner/slice; additional slices are shown under follow-up. At plan authoring, all statuses were **UNVERIFIED**. The initial repository inspection now has code-presence classifications and evidence in `docs/requirements/TRACEABILITY.md`; no requirement is `DONE`, and acceptance testing remains open. Update status incrementally with exact code/test evidence. No requirement is removed; advanced conditional items may be deferred. Exact acceptance criteria remain in the master PRD.

| PRD ID | Title | Primary phase/package | Follow-up / recurring | Initial status |
| --- | --- | --- | --- | --- |
| CORE-01 | Identity and onboarding | P1 E01.1 | — | UNVERIFIED |
| CORE-02 | Workspaces and membership | P1 E01.2 / E01.5 | P3 E08 / E10 revocation & bridge | UNVERIFIED |
| CORE-03 | Role and resource permissions | P1 E01.3 / E01.5 | Every new endpoint or tool | UNVERIFIED |
| CORE-04 | Privacy, consent and portability | P1 E01.7 | P4 E11.1 actual memory; every new resource | UNVERIFIED |
| CORE-05 | Goals and outcomes | P2 E03.1 | — | UNVERIFIED |
| CORE-06 | Tasks and projects | P2 E03.2 | — | UNVERIFIED |
| CORE-07 | Universal inbox | P2 E04.1 | — | UNVERIFIED |
| CORE-08 | Calendar and planning primitives | P2 E03.3 | — | UNVERIFIED |
| CORE-09 | Notifications | P2 E04.2 | — | UNVERIFIED |
| CORE-10 | Search and activity | P2 E04.3 | — | UNVERIFIED |
| CORE-11 | Entitlements and billing | P1 E02.1 (foundation) | P5 E12.1 paid billing; existing billing compatibility P1 | UNVERIFIED |
| CORE-12 | Preferences and accessibility | P2 E04.4 | — | UNVERIFIED |
| PER-01 | Momentum Today | P2 E04.4 | — | UNVERIFIED |
| PER-02 | Adaptive planner | P2 E05.1 | — | UNVERIFIED |
| PER-03 | Recovery Mode | P2 E05.4 | — | UNVERIFIED |
| PER-04 | Focus and habits | P2 E04.5 basic | P4 E11.5 advanced (proposed, demand-gated) | UNVERIFIED |
| PER-05 | Personal Pulse | P2 E06.1 basic | P4 E11.2 AI | UNVERIFIED |
| PER-06 | Private accountability and routines | P4 E11.5 | — | UNVERIFIED |
| PER-07 | Career goal and skills roadmap | P2 E06.2 starter | P4 E11.3 advanced | UNVERIFIED |
| PER-08 | Job and opportunity tracker | P4 E11.3 | — | UNVERIFIED |
| PER-09 | Resume and portfolio assistant | P4 E11.3 | — | UNVERIFIED |
| PER-10 | Interview practice | P4 E11.5 | E11.11 voice optional | UNVERIFIED |
| PER-11 | Learning paths and revision | P4 E11.3 | — | UNVERIFIED |
| PER-12 | Grounded tutor | P4 E11.4 | — | UNVERIFIED |
| PER-13 | Personal knowledge / Second Brain | P4 E11.4 | — | UNVERIFIED |
| PER-14 | Freelancer workspace pack | P6 E13.2 | — | UNVERIFIED |
| PER-15 | Personal organizer packs | P6 E13.3 | — | UNVERIFIED |
| BIZ-01 | Company onboarding and admin | P1 E01.6 | — | UNVERIFIED |
| BIZ-02 | Objectives and key results | P3 E07.1 | — | UNVERIFIED |
| BIZ-03 | Projects and work views | P3 E07.2 | — | UNVERIFIED |
| BIZ-04 | Ownership and capacity negotiation | P3 E07.3 | — | UNVERIFIED |
| BIZ-05 | Weekly team plan | P3 E07.4 | — | UNVERIFIED |
| BIZ-06 | Blocker intelligence | P3 E07.5 basic | P4 E11.7 advanced | UNVERIFIED |
| BIZ-07 | Momentum Bridge | P3 E08.1–3 | — | UNVERIFIED |
| BIZ-08 | Collaboration and review | P3 E07.6 | — | UNVERIFIED |
| BIZ-09 | Team/portfolio Pulse | P3 E07.7 basic | P4 E11.2 AI / advanced | UNVERIFIED |
| BIZ-10 | Commitment Radar | P4 E11.7 | — | UNVERIFIED |
| BIZ-11 | Decision journal | P4 E11.7 | — | UNVERIFIED |
| BIZ-12 | Scenario simulator | P4 E11.7 | — | UNVERIFIED |
| BIZ-13 | Engineering OS | P4 E11.6 | — | UNVERIFIED |
| BIZ-14 | Client delivery portal | P6 E13.2 | — | UNVERIFIED |
| BIZ-15 | Learning and development | P6 E13.4 | — | UNVERIFIED |
| BIZ-16 | Department workflow packs | P6 E13.4 | — | UNVERIFIED |
| BIZ-17 | Organization controls and commercial admin | P5 E12.2 | SSO/SCIM/residency only with verified buyer need | UNVERIFIED |
| AI-01 | Provider-agnostic AI assistant | P2 E05.2 | — | UNVERIFIED |
| AI-02 | Goal Architect | P2 E05.2 | — | UNVERIFIED |
| AI-03 | Action Center | P2 E05.3 | Every new write tool and pilot | UNVERIFIED |
| AI-04 | Proactive Chief of Staff / Pulse | P4 E11.2 | — | UNVERIFIED |
| AI-05 | Context memory and Execution Graph | P4 E11.1 | — | UNVERIFIED |
| AI-06 | Knowledge search/RAG | P4 E11.1 | — | UNVERIFIED |
| AI-07 | Market Intelligence Agent | P4 E11.8 | — | UNVERIFIED |
| AI-08 | Deliverable Studio | P4 E11.8 | — | UNVERIFIED |
| AI-09 | Specialized agents and orchestration | P4 E11.9 | — | UNVERIFIED |
| AI-10 | Workflow recipes and builder | P4 E11.10 starter | P6 E13.5 advanced | UNVERIFIED |
| AI-11 | Quality, cost and evaluation | P1 E02.2 baseline | P2 E05.5; all releases/model changes | UNVERIFIED |
| AI-12 | Voice and multilingual capture | P4 E11.11 | — | UNVERIFIED |
| EXT-01 | Responsive web/PWA quick capture | P2 E06.3 | — | UNVERIFIED |
| EXT-02 | Calendar connectors | P3 E09 conditional | Optional P2 read-only if approved; P4 E11.6 if deferred/extended | UNVERIFIED |
| EXT-03 | Project tracker or GitHub connector | P3 E09 conditional | P4 E11.6 if deferred/extended | UNVERIFIED |
| EXT-04 | Email/chat/meeting input | P4 E11.6 | — | UNVERIFIED |
| EXT-05 | Browser/share-sheet/messaging capture | P5 E13.1 conditional | P6 E13.1 only if deferred/next increment | UNVERIFIED |
| EXT-06 | Native/mobile/desktop | P5 E13.1 conditional | P6 E13.1 only if deferred/next increment | UNVERIFIED |
| EXT-07 | Developer API, MCP and ChatGPT app | P6 E13.6 | — | UNVERIFIED |
| EXT-08 | Education edition | P6 E13.7 | — | UNVERIFIED |
| EXT-09 | Marketplace | P6 E13.8 | — | UNVERIFIED |
| EXT-10 | Wearables/household routines | P6 E13.9 | — | UNVERIFIED |
| NFR-01 | Tenant isolation, deny by default | P1 G1 | Repeat for every applicable newly enabled path; §11 evidence/gate | UNVERIFIED |
| NFR-02 | Identity and session security | P1 E01 | Repeat for every applicable newly enabled path; §11 evidence/gate | UNVERIFIED |
| NFR-03 | Least privilege and data sharing | P1 E01 | Repeat for every applicable newly enabled path; §11 evidence/gate | UNVERIFIED |
| NFR-04 | Encryption and secrets | P1 E02 | Repeat for every applicable newly enabled path; §11 evidence/gate | UNVERIFIED |
| NFR-05 | Auditability | P1 E01–02 | Repeat for every applicable newly enabled path; §11 evidence/gate | UNVERIFIED |
| NFR-06 | Consent and privacy | P1 E01.7 | Repeat for every applicable newly enabled path; §11 evidence/gate | UNVERIFIED |
| NFR-07 | Prompt injection and tool safety | P2 E05 before AI | Repeat for every applicable newly enabled path; §11 evidence/gate | UNVERIFIED |
| NFR-08 | Reliability and recovery | P1 E02.3 | Repeat for every applicable newly enabled path; §11 evidence/gate | UNVERIFIED |
| NFR-09 | Performance | P1 E02.3 baseline | Repeat for every applicable newly enabled path; §11 evidence/gate | UNVERIFIED |
| NFR-10 | Accessibility and usability | P0 E00.6 UX / every UI | Repeat for every applicable newly enabled path; §11 evidence/gate | UNVERIFIED |
| NFR-11 | Capacity and cost | P1 E02.2 | Repeat for every applicable newly enabled path; §11 evidence/gate | UNVERIFIED |
| NFR-12 | Data durability | P1 E01.4 / E02.3 | Repeat for every applicable newly enabled path; §11 evidence/gate | UNVERIFIED |
| NFR-13 | Observability | P1 E02.3 | Repeat for every applicable newly enabled path; §11 evidence/gate | UNVERIFIED |
| NFR-14 | Localization/time | P2 E03.3 | Repeat for every applicable newly enabled path; §11 evidence/gate | UNVERIFIED |
| NFR-15 | Secure development | P0 E00 / P1 E02 | Repeat for every applicable newly enabled path; §11 evidence/gate | UNVERIFIED |
| NFR-16 | Data portability | P1 E01.7 | Repeat for every applicable newly enabled path; §11 evidence/gate | UNVERIFIED |
| NFR-17 | Graceful degradation | P2 E04/E05 | Repeat for every applicable newly enabled path; §11 evidence/gate | UNVERIFIED |
| NFR-18 | Abuse and content handling | P1 E02.3 | Repeat for every applicable newly enabled path; §11 evidence/gate | UNVERIFIED |

**End state:** The master PRD defines what Momentum should be. This plan defines when, by whom (work-package responsibility), in what order and with what proof it should be implemented. Customer discovery, security, existing data compatibility and actual outcomes determine progression.
