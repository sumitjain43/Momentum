# PRD Requirement Traceability — Initial Audit

**Date:** 2026-12-28
**Source:** [Momentum PRD](../../Momentum_PRD_v1.0.md) and [execution plan](../../execution.md)
**Audit evidence:** [Phase 0 repository audit](../audits/PHASE_0_AUDIT.md)

## Status semantics

- **PARTIAL:** related code was located, but one or more PRD behaviors are absent or unverified. This is not acceptance.
- **MISSING:** no implementation for the requirement was located in the initial targeted inventory. Recheck the specific acceptance criteria before implementation.
- **UNVERIFIED:** implementation or infrastructure may exist, but repository inspection cannot establish it and no adequate test/evidence was found.

All rows are initial E00 findings, not security certification. Existing feature presence is not marked `EXISTING_VERIFIED` because this repository has no discovered automated test suite and the complete PRD acceptance matrix has not been exercised.

## Momentum Core

| PRD ID | Status | Initial evidence and next verification |
| --- | --- | --- |
| CORE-01 | PARTIAL | Credentials/optional Google and JWT sessions in [auth.js](../../auth.js); account bootstrap in [user-service.js](../../services/user-service.js) and [api middleware](../../lib/middleware/api.js). Verify all auth lifecycle and existing-account criteria. |
| CORE-02 | PARTIAL | Personal default workspace in [workspace service](../../services/workspace.service.js); organization/workspace/membership models exist. No invite flow, org onboarding, switcher or domain-record migration located. |
| CORE-03 | PARTIAL | Authenticated user-owned queries in [productivity service](../../services/productivity-service.js); platform admin guard exists. [Workspace capability policy](../../lib/workspace-access-policy.mjs) and [membership resolver](../../services/workspace-access.service.js) deny unknown/inactive membership, unsupported workspace kinds and unsupported capabilities; four policy tests pass. No API consumes the helper yet, and resource/team ACLs and service-principal authorization remain open. |
| CORE-04 | PARTIAL | Selected AI export/clear in [AI privacy service](../../services/ai/privacy.service.js); general export queues a request in [export route](../../app/api/export/route.js). No consent registry or complete verified export/delete lifecycle found. |
| CORE-05 | PARTIAL | User-owned [Goal model](../../models/Goal.js) and generic productivity routes/service. PRD outcome criteria, owners, milestones/evidence and history need verification/implementation. |
| CORE-06 | PARTIAL | User-owned [Task model](../../models/Task.js) and CRUD/status actions in [productivity service](../../services/productivity-service.js). Full project/dependency/recurrence/evidence criteria are not established. |
| CORE-07 | MISSING | No universal inbox/capture model or route found in initial route/model inventory. Recheck UI-only capture before implementing. |
| CORE-08 | PARTIAL | User-owned [CalendarEvent model](../../models/CalendarEvent.js), calendar API, and local planner. Locked/flexible commitments, versioned plans, full timezone/DST and capacity contract are not verified. |
| CORE-09 | PARTIAL | Notification history/preferences and reminder routes exist. Quiet-hours, delivery authorization, dedupe, revocation and delivery guarantees remain unverified. |
| CORE-10 | PARTIAL | User-scoped search in [productivity service](../../services/productivity-service.js) and search APIs. Workspace ACL, index revocation/cleanup, snippets, freshness and activity criteria need tests. |
| CORE-11 | PARTIAL | Individual Razorpay billing, subscriptions, invoices, and per-user AI limits in [subscription service](../../services/payments/subscription.service.js). No organization payer/seat entitlements; current-user billing must be preserved. |
| CORE-12 | PARTIAL | User language/timezone/theme fields and settings UI exist. Full preferences, keyboard/screen-reader/mobile/reduced-motion acceptance has no test evidence. |

## Momentum Personal

| PRD ID | Status | Initial evidence and next verification |
| --- | --- | --- |
| PER-01 | PARTIAL | Dashboard and Today-like views exist; PRD's three explainable priorities, unscheduled work, goal context and manual fallback need acceptance review. |
| PER-02 | PARTIAL | Deterministic task scheduler exists in [agent planner service](../../services/ai/agent-planner.service.js). It is not the full capacity/dependency/buffer planner. |
| PER-03 | MISSING | No Recovery Mode workflow located in initial route/service/UI inventory. |
| PER-04 | PARTIAL | Habits and habit logs exist; focus timer persistence and the full focus/habit criteria remain unverified. |
| PER-05 | PARTIAL | Reflection, score, report and analytics routes/services exist; manual review formulas, evidence, denominator and correction criteria need verification. |
| PER-06 | PARTIAL | Private habit/reminder primitives exist; no consented accountability partner/group sharing and revocation flow located. |
| PER-07 | MISSING | No career roadmap/skill evidence workflow located in initial targeted inventory. |
| PER-08 | MISSING | No sourced job/opportunity tracker located. |
| PER-09 | MISSING | No resume/portfolio assistant grounded in user-provided evidence located. |
| PER-10 | MISSING | No interview-practice workflow located. |
| PER-11 | MISSING | No learning-path, quiz, revision or spaced-repetition workflow located in the targeted route/service inventory. |
| PER-12 | PARTIAL | Generic [AI coach](../../services/ai/coach.service.js) and chat exist. Grounded document retrieval, citations, ACL filtering and derived-index deletion were not found. |
| PER-13 | PARTIAL | AI memory/timeline models and services exist. User-editable Second Brain relations, source provenance and retrieval/deletion guarantees remain unverified. |
| PER-14 | MISSING | No freelancer/client workspace pack located. |
| PER-15 | PARTIAL | Tasks/habits/routines are present; the proposed broader organizer packs and sensitive-data controls are not established. |

## Momentum Business

| PRD ID | Status | Initial evidence and next verification |
| --- | --- | --- |
| BIZ-01 | PARTIAL | Organization model and platform `/admin` exist, but no customer org creation/invite/admin lifecycle or org authorization route was located. |
| BIZ-02 | MISSING | No organization-scoped objectives/OKR model or workflow located. Personal goals do not satisfy this requirement. |
| BIZ-03 | MISSING | No organization-scoped project/work views or membership ACL located. |
| BIZ-04 | MISSING | No team assignment acceptance, availability negotiation or capacity workflow located. |
| BIZ-05 | MISSING | No versioned weekly team plan/review workflow located. |
| BIZ-06 | PARTIAL | Task status supports `blocked`; a blocker owner/severity/age/resolution lifecycle and team reporting were not located. |
| BIZ-07 | PARTIAL | Personal/org workspace primitives are present, but no private My Day bridge, free/busy sharing or offboarding/cache purge flow located. |
| BIZ-08 | MISSING | No organization-scoped collaboration/review workflow located. |
| BIZ-09 | PARTIAL | Personal analytics/reporting exist; no authorized team/portfolio Pulse with source/denominator/staleness controls was located. |
| BIZ-10 | MISSING | No source-linked Commitment Radar located. |
| BIZ-11 | MISSING | No versioned Decision Journal located. |
| BIZ-12 | MISSING | No nonmutating team scenario simulator located. |
| BIZ-13 | MISSING | No engineering tracker/GitHub integration workflow located. |
| BIZ-14 | MISSING | No client delivery portal located. |
| BIZ-15 | MISSING | No organization L&D workflow located. |
| BIZ-16 | MISSING | No department workflow packs located. |
| BIZ-17 | PARTIAL | Personal subscription/admin operations exist; organization seats, billing owners, pooled budgets and org controls do not. |

## AI and Intelligence

| PRD ID | Status | Initial evidence and next verification |
| --- | --- | --- |
| AI-01 | PARTIAL | Gemini-backed chat/coach and AI APIs exist; provider-agnostic context, evaluations, budget policy and full fallback contract are not established. |
| AI-02 | MISSING | No typed Goal Architect workflow located. |
| AI-03 | PARTIAL | Personal plan preview/approval exists in [planner UI](../../components/ai/task-planning-agent.js) and [approval API](../../app/api/ai/agent/approve/route.js). Calendar writes now use deterministic per-user/task/local-day IDs and reconcile duplicate-key retries; focused unit tests cover ID stability and result matching. No DB concurrency test, persisted proposal lifecycle, rejection, expiry, immutable reviewed diff, or full verified execution result. |
| AI-04 | PARTIAL | Briefings/reminders exist; proactive source-linked, capped and opt-in Chief-of-Staff behavior is not verified. |
| AI-05 | PARTIAL | AI memory storage exists; editable/expiring sourced/inferred memory and separate execution graphs were not established. |
| AI-06 | MISSING | No permission-aware RAG/citation pipeline located. Keyword search is not RAG. |
| AI-07 | MISSING | No allowlisted market intelligence workflow located. |
| AI-08 | MISSING | No provenance/review Deliverable Studio located. |
| AI-09 | MISSING | No scoped specialized-agent orchestration with bounded tools/runtime located. |
| AI-10 | PARTIAL | An automation API/service exists; recipe approval/versioning/dry-run/limits/revocation acceptance is not established. |
| AI-11 | PARTIAL | Per-user AI usage events and daily limit exist; workspace budgets, golden evaluations, cost-per-success and kill-switch evidence are absent/unverified. |
| AI-12 | PARTIAL | Voice parsing route/service exists; opt-in capture, editable transcript, no-background-listening and Hindi/Hinglish evaluation are not verified. |

## Extensions and Platform

| PRD ID | Status | Initial evidence and next verification |
| --- | --- | --- |
| EXT-01 | PARTIAL | Responsive Next.js web app exists; PWA install/offline cache, logout purge and reconnect dedupe were not verified. |
| EXT-02 | MISSING | Internal calendar events exist; no external calendar OAuth/sync connector located. |
| EXT-03 | MISSING | No project tracker or GitHub connector located. |
| EXT-04 | MISSING | No email/chat/meeting ingestion connector located. |
| EXT-05 | MISSING | No browser/share-sheet/messaging capture extension located. |
| EXT-06 | MISSING | No native/mobile/desktop client located. |
| EXT-07 | MISSING | No public developer API/SDK/webhook/MCP product located. |
| EXT-08 | MISSING | No Education edition or institution isolation located. |
| EXT-09 | MISSING | No moderated extension/template marketplace located. |
| EXT-10 | MISSING | No wearable/household integration located. |

## Nonfunctional Requirements

| PRD ID | Status | Initial evidence and next verification |
| --- | --- | --- |
| NFR-01 | PARTIAL | User ownership predicates are common, but organization/workspace isolation is absent from domain records and APIs. Cross-tenant negative tests do not exist. |
| NFR-02 | PARTIAL | NextAuth JWT and account-status checks exist; session revocation, MFA, CSRF coverage and auth abuse tests are not established. |
| NFR-03 | PARTIAL | Per-user resource filtering and platform-admin allowlisting exist; bounded workspace capability policy is tested but unused. Tenant resource ACLs, service scopes and sharing revocation do not. |
| NFR-04 | UNVERIFIED | Deployment docs recommend providers; actual TLS, at-rest encryption, KMS/secret rotation and file-link controls were not verified. |
| NFR-05 | PARTIAL | Activity logs/payment histories exist; protected org/security audit events and completeness/retention are not verified. |
| NFR-06 | PARTIAL | Selected AI export/clear exists; general consent, purpose/retention controls, provider terms and complete deletion are not established. |
| NFR-07 | UNVERIFIED | AI APIs and provider integration exist; no prompt-injection/tool authorization evaluation suite was found. |
| NFR-08 | UNVERIFIED | No measured availability, alerting, queue reliability or restore evidence found. |
| NFR-09 | UNVERIFIED | No documented load test or p95 latency measurements found. |
| NFR-10 | UNVERIFIED | UI exists, but no accessibility audit or automated/manual acceptance evidence found. |
| NFR-11 | PARTIAL | Per-user AI daily quota exists; org/workflow budgets, queue bounds and load/concurrency evidence are absent. |
| NFR-12 | UNVERIFIED | Backup, restore, RPO/RTO and migration recovery were not demonstrated. |
| NFR-13 | PARTIAL | Request logging/logger exists; redaction, traces, provider/queue alerts and data handling were not validated. |
| NFR-14 | PARTIAL | User timezone and local scheduling exist; UTC/DST/recurrence/localization behavior lacks test evidence. |
| NFR-15 | UNVERIFIED | Lint is configured and passed. CI, branch protection, dependency/secret scanning, threat model and rollback process were not verified. |
| NFR-16 | PARTIAL | AI export and an export-request endpoint exist; complete portable archive, secure download expiry and deletion/offboarding proof are unverified. |
| NFR-17 | PARTIAL | Planner has a manual/deterministic path; provider outage, stale connector, safe retry and end-to-end degraded-mode behavior are unverified. |
| NFR-18 | UNVERIFIED | Task attachments accept URL metadata; malware/content scanning, payload limits, moderation and report/appeal controls were not verified. |

## Audit limitation

The `MISSING` statuses mean no matching implementation was located in the initial targeted inventory, not that every UI or historical branch was exhaustively searched. Replace or refine each status only with code references and evidence from the exact PRD acceptance criteria. No row is `DONE`.
