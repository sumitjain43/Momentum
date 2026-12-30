# Momentum 2.0 — Product Requirements Document (PRD)

**Version:** 1.0 (proposed product baseline)  
**Status:** Draft for founder/product/engineering review; not an implementation claim  
**Date:** 28 December 2026  
**Product:** Momentum Personal (B2C) + Momentum Business (B2B)  
**Common platform:** Momentum Core / Momentum Intelligence  
**Audience:** Founder, product, design, engineering, security, QA, marketing and customer success  
**Primary repository:** [Momentum](https://github.com/sumitjain43/Momentum)

> **Decision in one sentence:** Build a trustworthy AI execution platform that helps individuals and teams turn goals into realistic work, complete that work, collect evidence, and adapt as circumstances change — using one shared platform and strictly separated personal and organizational data.

## Document navigation

1. [Executive summary](#1-executive-summary)
2. [Market and validation](#2-market-and-validation)
3. [Product strategy and scope](#3-product-strategy-and-scope)
4. [Personas and jobs to be done](#4-personas-and-jobs-to-be-done)
5. [Information architecture and UX](#5-information-architecture-and-ux)
6. [User journeys](#6-user-journeys)
7. [Functional requirements: Momentum Core](#7-functional-requirements-momentum-core)
8. [Functional requirements: Momentum Personal](#8-functional-requirements-momentum-personal)
9. [Functional requirements: Momentum Business](#9-functional-requirements-momentum-business)
10. [Functional requirements: AI and intelligence](#10-functional-requirements-ai-and-intelligence)
11. [Functional requirements: extensions and platform](#11-functional-requirements-extensions-and-platform)
12. [Data model and business rules](#12-data-model-and-business-rules)
13. [API and integrations](#13-api-and-integrations)
14. [Architecture and AI execution](#14-architecture-and-ai-execution)
15. [Security, privacy and nonfunctional requirements](#15-security-privacy-and-nonfunctional-requirements)
16. [Analytics and success metrics](#16-analytics-and-success-metrics)
17. [Business model and go-to-market](#17-business-model-and-go-to-market)
18. [Phased delivery and backlog](#18-phased-delivery-and-backlog)
19. [Testing, rollout and operations](#19-testing-rollout-and-operations)
20. [Risks, open decisions and references](#20-risks-open-decisions-and-references)

### How to read and implement this PRD

- **P0** = required for the relevant MVP or safe launch; **P1** = next high-value increment; **P2** = growth/advanced; **P3** = validated future bet. A P0 Business requirement is not a prerequisite for testing a Personal-only pilot unless it protects shared infrastructure.
- **MUST** = acceptance condition; **SHOULD** = expected unless an explicit decision documents an exception; **MAY** = optional experiment.
- Each functional requirement has a stable ID, intended delivery phase, priority, behavior and observable acceptance criteria. These are product-level specifications, not evidence of existing functionality.
- The current repository must be audited before estimating implementation effort. Proposed technology, target metrics, pricing, feature availability and timing are hypotheses unless explicitly marked as validated.
- Do not implement all phases in one change. Preserve existing users, routes, settings and data unless an approved migration explicitly replaces them.

---

## 1. Executive summary

### 1.1 Problem

Individuals collect tasks, goals, notes, reminders, study material and events in separate systems. Planning often becomes another task; when schedules change, overdue work accumulates. Companies face a related problem: goals, project trackers, calendars, chats, decisions and status reports rarely remain aligned. Generic AI answers may lack persistent context, authority, execution verification or clear ownership.

Momentum will reduce the overhead of planning and coordination without forcing everyone into an oversized all-in-one product.

### 1.2 Product promise

**Momentum connects intent to verified outcomes.** Users state a goal or capture a commitment; the platform helps translate it into an achievable plan, execute the next action, verify progress, and revise when necessary.

**Execution loop:** Capture → Clarify → Plan → Execute → Measure → Adapt.

Personal and business users share the same planning, task, goal, integration, analytics and AI primitives. Their data, permissions, reporting and commercial plans remain distinct.

### 1.3 Editions

| Edition | Customer | Primary outcome | Launch positioning |
| --- | --- | --- | --- |
| Momentum Personal | Students, job seekers, professionals, freelancers | Progress on personal goals with less planning overhead | AI goal planner and execution companion |
| Momentum Business | Software teams, startups, agencies | Clear ownership, realistic weekly plans and fewer forgotten commitments | AI team execution and alignment layer |
| Momentum Intelligence | Both editions; not a separate product initially | Reliable proposals, contextual retrieval, workflow execution and outcome learning | Shared capability |
| Momentum Education | Colleges, training institutes and learners | Structured learning and placement preparation | Later institutional offering; separate buyer validation |
| Momentum Developers | Developers, integration partners | Authorized access to Momentum primitives | Later API/MCP platform |
| Momentum Marketplace | Creators, coaches and workflow builders | Reusable templates, programs and automation recipes | Later monetization channel |

### 1.4 Strategic decisions

- One shared kernel, two workspaces and distinct edition entitlements. Do not create separately maintained backends.
- Start with one B2C wedge (career/productivity for students and early-career professionals) and one B2B wedge (weekly delivery coordination for software/product teams of approximately 20–200 employees). These are validation hypotheses.
- Complement a company's existing tracker and calendar first. Do not require a migration to demonstrate value.
- Prioritize user control, predictable scheduling, source-linked context and trustworthy proposed actions over maximum autonomy.
- Never use personal life data to rank employees. No keystroke tracking, hidden performance scores or automated employment decisions.
- Build an AI orchestration layer using existing model providers rather than training a foundation model initially.

### 1.5 Goals and non-goals

**Goals:** reduce time to first meaningful action; improve goal follow-through; reduce duplicate work and coordination friction; establish repeatable weekly use; prove paid value; enforce tenant isolation; control AI unit costs.

**Non-goals for initial launch:** full CRM/ERP/HRMS replacement, social network, full LMS, finance or health advice, automatic hiring decisions, always-on monitoring, unrestricted autonomous actions, native apps on every platform, open marketplace or foundation-model development.

---

## 2. Market and validation

### 2.1 Research-derived hypotheses

The preceding strategy discussion reviewed Microsoft, Deloitte, McKinsey, RevenueCat, competitor product pages, public Reddit/LinkedIn discussions and official X documentation. The strongest signals are that AI execution is increasingly common, recurring utility is harder than initial adoption, coordination and fragmented context are recurring pain points, and governance/cost matter to enterprise buyers. Public social posts are qualitative observations, not representative survey evidence.

| Signal | Product consequence | Test before scaling |
| --- | --- | --- |
| Existing tools already offer AI scheduling, voice capture and agents | Treat these as baseline capabilities; differentiate in execution quality | Compare user time-to-plan and perceived control against current workflow |
| Users report complexity and overdue-task overload | Default to a simple Today view and humane recovery | Observe whether recovery improves repeated use |
| Managers report status chasing and fragmented decisions | Connect approved project sources to evidence-linked progress | Compare weekly report preparation effort with a documented baseline |
| AI spend and governance can limit adoption | Provide budgets, action review, audit and failure handling | Measure successful-workflow cost and buyer trust |
| AI subscription retention is difficult | Optimize ongoing outcomes, not chatbot message counts | Test weekly completion loop and cohort retention |

### 2.2 Discovery plan (Phase 0)

- Interview 15–20 individuals and 8–12 prospective company buyers/users across the two initial segments; include users who abandoned productivity tools.
- Ask for a description or demonstration of current workflow, pain frequency, workarounds, tool costs and willingness to change. Do not imply product capabilities that do not exist.
- Prototype two complete flows: personal goal → first action → recovery; team objective → weekly plan → evidence-linked review.
- Recruit up to 20 consumer beta testers and 2–3 company design partners; do not onboard real company content until security gate passes.
- Record interview consent, findings, hypothesis, evidence, confidence, open questions and decision. Collect only data necessary for research.
- Test pricing separately via trial intent, paid pilot, renewal and willingness-to-pay interviews, not only surveys.

Exit: recurring pain is demonstrated by multiple independent participants, prototype users repeat the target loop, and at least some potential customers agree to a concrete pilot. Otherwise revise segment or workflow.

---

## 3. Product strategy and scope

### 3.1 Flagship product capabilities

| Product capability | Personal use | Business use |
| --- | --- | --- |
| Goal-to-Execution Engine | Study, career or personal project → milestones and actions | Objective → team outcome → projects → delivery |
| Momentum Today | Top priorities, focus blocks, quick capture | Personal view of assigned work and authorized calendars |
| Universal Inbox | Voice/text/links/files → structured tasks and notes | Approved meeting/chat/project inputs → proposed commitments |
| Recovery Mode | Drop, defer, split or replan overdue work | Renegotiate scope, ownership and deadlines |
| Momentum Pulse | Daily/weekly reflection and evidence | Weekly execution review and blocker reporting |
| Momentum Bridge | One private view across authorized contexts | Availability/commitment handshake without private content |
| Execution Graph | Goals, tasks, skills, notes and evidence | Goals, projects, tasks, dependencies, decisions, sources |
| Action Center | Review, approve, reject, undo supported AI changes | Governed actions with per-organization rules |
| Intelligence Studio | Research, learn, draft deliverables | Prepare reports, decisions and workflow proposals |
| Skills & Automation | Personal routines, reusable workflow recipes | Approved team automations and agent configurations |

### 3.2 MVP boundary

**Personal MVP (Phase 2):** account/workspace, onboarding, goals/milestones/tasks, text & link quick capture, Today and calendar view, deterministic planner, AI goal draft, reviewable rescheduling, Recovery Mode, focus session, basic habits and Pulse, career starter, accessibility, export, privacy settings, limited AI entitlement. Preserve existing personal features where working.

**Business MVP (Phase 3):** tenant onboarding, invitations and roles; objective/team/project/task relation; views, assignment, blockers/dependencies; weekly plan, basic team reporting, work availability and private My Day; selected one connector if required by a pilot; audit and policies; organization billing readiness. AI proposal approval is shared from Personal.

**Phase 4+** enrich knowledge, richer agents, meeting assistance, trusted integrations, scenario simulation, deliverable Studio and business reporting. Advanced automations, education and marketplace are expansion products, not MVP requirements.

### 3.3 Product guardrails

No data access across workspace boundary unless a specific share operation authorizes a minimal object. No fabricated progress scores, hallucinated source citations, silently sent communications, unbounded autonomous agents or deceptive AI promises. If an external source fails, indicate stale/unavailable data. A user must be able to use essential task and planning features when AI is exhausted or unavailable.

## 4. Personas and jobs to be done

| Persona | Core job | Pain | Initial success |
| --- | --- | --- | --- |
| Student / job seeker | Turn a career or exam goal into weekly preparation | Unclear next step; missed routines | Completes first goal milestone and resumes after disruption |
| Working professional | Balance commitments and protect focus | Context switching and overloaded calendar | Realistic day plan with personal privacy |
| Freelancer | Deliver client work while managing own goals | Deadlines, client follow-up, scattered work | Clear deliverables and shareable progress |
| Individual contributor | Know which work matters and when | Conflicting priorities, status requests | Owns and completes planned outcome |
| Team lead / PM | Coordinate weekly outcomes, blockers and changes | Duplicate status entry, unclear ownership | Weekly review from source work |
| Founder / COO / Head of Product | See execution risk and business value | Fragmented reporting | Evidence-linked progress and meaningful pilot ROI |
| Organization admin | Administer membership, permissions, billing and integrations | Risk of unauthorized access | Safe onboarding, revocation and audit |
| Platform operator | Operate Momentum safely and economically | Incidents, costs, abuse | Reliable tenant-aware service and least-privilege support |

Key JTBD: “When I have more commitments than time, help me choose a realistic next action and revise the plan without creating more overhead.”

## 5. Information architecture and UX

### 5.1 Public website

Home; Personal; Business; pricing; use cases (career, productivity, software teams, agencies); templates/free tools; integrations; help; trust/privacy; contact sales; sign in/register. Pages must distinguish live versus planned features and clearly disclose billing limits. Personal/Business calls to action lead to contextual onboarding.

### 5.2 Authenticated application

| Navigation | Personal | Business |
| --- | --- | --- |
| Workspace switcher | Personal and invited companies | Selected company; authorized switch only |
| Today / My Day | Private priorities, calendar, habits | Assigned work; private combined view only for member |
| Inbox | Captured notes and tasks | Approved org sources and proposed commitments |
| Goals | Personal goals and milestones | Company/team objectives and outcomes |
| Tasks & Projects | Personal projects and task views | Team projects, board, list, timeline |
| Calendar | Personal calendar and plans | Team schedule, scoped events, availability |
| AI Assistant | Personal conversation and proposals | Company-scoped research/assistant |
| Pulse / Analytics | Individual progress and reflections | Team execution, portfolios and reports |
| Knowledge | Personal notes and approved sources | Permission-aware org documents |
| Module routes | Career, Learning, Focus, Habits; later Freelancer, Finance Organizer | Team, Engineering, Clients, L&D; later Automation |
| Action Center | Pending proposals, history | Own proposals plus authorized review/audit |
| Settings | Profile, privacy, notifications, billing, integrations | Member/role management, org policy, billing, export/audit |

Recommended entry paths (illustrative, adapt to actual router): /app/:workspaceId/today, /inbox, /goals, /projects, /calendar, /pulse, /knowledge, /assistant, /actions, /settings; separate platform operations route from customer admin. Do not assume that knowing a URL grants authorization.

### 5.3 Design and interaction requirements

- Desktop: collapsible navigation, context header, main work area, optional assistant panel. Mobile/PWA: Today, capture, tasks, calendar and workspace profile; avoid dense dashboards.
- Onboarding asks only for goal/role, availability, timezone and preferred planning mode; optional connectors after first value. Progressive disclosure for additional modules.
- All lists offer loading, empty, partial/stale, offline, unauthorized, error and retry states. Explicitly disclose last sync and action status.
- Clear manual and AI-assisted editing. Preview differences before applying, let users amend or reject. Only show undo when reversal is supported.
- Keyboard navigation, focus indicators, semantic labels, contrast, non-color status indicators, text alternatives, touch ergonomics and reduced-motion settings.
- Personal and business views visibly identify workspace; prevent wrong-workspace capture with contextual confirmation for cross-workspace moves.
- Support timezone changes, local date/time, 12/24-hour display, units and localization; release English first, Hindi/Hinglish based on user testing.

## 6. User journeys

### 6.1 Personal goal and recovery

1. Student chooses target: prepare for SDE interview in 90 days. Enters current skill evidence, hours available, constraints and target date.
2. AI drafts milestones, practice tasks, estimates, resources and assumptions; planner validates available time.
3. User edits plan, accepts selected milestones and schedules first actions. Today shows top three, deadlines and available time.
4. User completes, skips or records an actual duration and optional evidence.
5. On disruption, Recovery Mode proposes drop/defer/split/renegotiate with effects. User approves changes.
6. Pulse compares planned and actual progress, explains assumptions and recommends next steps.

Failure outcome: if the estimate is infeasible, show unscheduled work and ways to reduce scope; if AI is down, user creates/edits plan manually without losing state.

### 6.2 Team weekly execution

1. Organization owner creates company, verifies policy settings and invites a team.
2. Lead defines a company objective and desired measurable outcome; links project and imported tracker items.
3. Team members confirm ownership, estimates, deadlines and dependencies. Planner proposes a capacity-aware week.
4. Lead and affected members review scope/assignment changes under organization policy. Accepted plan becomes a versioned commitment.
5. During week, users update work; approved connectors sync changes. Blockers receive owners and review dates.
6. Pulse produces an evidence-linked report with stale/missing data warnings and draft decisions.
7. At review, lead approves status updates or revises plan. Authorized stakeholders can see team results, never personal content.

### 6.3 Workspace bridge and offboarding

An employee uses one identity. My Day reads authorized company assignments plus their private items. The company may receive explicitly approved free/busy windows or work availability, not titles, notes, personal goals or private AI memory. A company assignment remains company-owned. When membership is revoked, server access and sync tokens are rejected; personal account and records remain, and personal device caches of company content are invalidated/purged appropriately.

### 6.4 Action proposal

Assistant drafts updates (e.g., split three tasks, move two blocks). UI shows before/after state, target workspace, owners, source links, conflicts, who may approve and expected side effects. Upon approval the backend rechecks current version, permission and limits. If changed, return stale proposal and ask for a new review. Execute idempotently, verify results, show success/partial failure and available compensation.

### 6.5 Buyer pilot

Founder or manager sees business landing page, chooses demo/pilot, validates security questions, agrees to a narrow workflow and baseline. Customer owner creates isolated workspace, invites members and connects minimum approved sources. Momentum measures adoption and coordination effort. At agreed review, buyer chooses pay/renew, remediate or export/delete.


## 7. Functional requirements: Momentum Core

Format: **ID — capability [phase, priority]**, requirements and **acceptance criteria (AC)**. Unless stated otherwise, every record belongs to a workspace, every server action checks current authorization, and changes are audited according to sensitivity.

### 7.1 Accounts, tenancy and access

**CORE-01 — Identity and onboarding [1, P0]**. Register, verify identity, sign in/out, reset password or use supported OAuth, update profile/timezone, revoke active sessions, and guide users through progressive onboarding. Preserve current authentication flow after audit.  
**AC:** Verified user creates exactly one default personal workspace; retries do not duplicate it. Expired sessions fail safely. Password reset does not disclose account existence; user can skip optional fields.

**CORE-02 — Workspaces and membership [1, P0]**. Personal workspace belongs to an individual; organization may own multiple workspaces. Provide membership invitation, acceptance, expiry, revocation, team grouping and switcher.  
**AC:** Two organizations with identical task names cannot read each other's records via ID, search, export or job. Revoked users immediately lose API access. Switching changes search, context, navigation and tenant-scoped cache keys.

**CORE-03 — Role and resource permissions [1, P0]**. Enforce server-side role matrix, explicit resource visibility, service identities and least privilege. Use deny by default. Separate platform operator from org owner/admin.  
**AC:** Member cannot change role or billing by crafting requests. Team-lead actions limited to authorized teams; guest receives only explicit resources. Role changes and invitation actions are logged.

**CORE-04 — Privacy, consent and portability [1, P0]**. Provide personal/org privacy settings, consent records, connector revocation, memory control, export and deletion workflows; show consequences and request confirmation where appropriate.  
**AC:** Export omits inaccessible records, includes version/schema metadata, expires securely. Revocation disables future sync. Deletion covers indexed/cached derivatives per published retention policy; export/deletion status visible.

### 7.2 Execution kernel

**CORE-05 — Goals and outcomes [2, P0]**. Create goal with owner, description, measurable success criterion (optional qualitative evidence), target date, status and visibility. Support milestones, linked tasks, dependencies, progress calculation and archived goals.  
**AC:** Goal progress derives from explicit milestone completion or user-defined metric, not fabricated AI score. Marking milestone done changes progress; deleting link does not delete unrelated task. User may amend success criterion with history.

**CORE-06 — Tasks and projects [2, P0]**. Task fields: title, notes, project, optional goal/milestone, parent, owner, status, estimated minutes, priority, due date and timezone, dependencies, recurring rule, labels, evidence and source. Personal projects support CRUD/list/board; richer business views added later.  
**AC:** Required fields verified; status transition and dependencies validated; circular dependencies rejected; repeated recurrence job runs do not create duplicates. Completed tasks preserve history. Users can set tasks without a goal.

**CORE-07 — Universal inbox [2, P0]**. Capture text, pasted link, quick-create form and optional attachment; suggest classification as task, idea, goal, event or note; dedupe and archive. Voice/OCR/email later.  
**AC:** Capturing works even if classifier unavailable; source item retained until user discards it. Suggested duplicate is never silently deleted. User can correct category and workspace.

**CORE-08 — Calendar and planning primitives [2, P0]**. Day/week views, local events, availability windows, fixed/flexible time blocks, estimated effort, locked items, timezone and recurring events. Store intervals consistently; calendar sync is separate.  
**AC:** No overlapping fixed blocks generated by planner. Correct daylight-saving/zone behavior verified. Manual edits survive replan unless explicitly selected. Unscheduled tasks visible.

**CORE-09 — Notifications [2, P0]**. In-app inbox, configurable reminders and digest; delivery adapters for email/push when available. Respect quiet hours, timezones, opt-out and workspace.  
**AC:** No duplicate reminder after retries; quiet hours defer nonurgent sends; notification links recheck permissions; unsubscribed category is not sent outside essential account messages.

**CORE-10 — Search and activity [2, P0]**. Workspace-scoped keyword search with filters; activity timeline and authorized source links; later semantic search.  
**AC:** Hidden task content never appears in suggestions, snippets, counts or export for unauthorized users. Deleted/renamed objects update index eventually within declared target; stale entries cannot bypass authorization.

**CORE-11 — Entitlements and billing [1 foundation, 5 launch; P0]**. Shared feature entitlement service and metered usage. Personal subscriptions and company subscriptions separate. Support plan changes, seats, invoices, cancellation/export, limits, payment failure and provider callbacks.  
**AC:** Webhook signature and idempotency verified; duplicate callback never increments charge/credit twice. Backend rejects over-limit actions even when UI bypassed. Downgrade does not silently delete user records. Show actual plan price and renewal/cancellation terms before purchase. Test with sandbox payment provider before real billing.

**CORE-12 — Preferences and accessibility [2, P0]**. Settings for timezone, week start, theme, notifications, default duration/availability, data controls and AI use. Progressive modules and keyboard shortcuts.  
**AC:** Preference changes affect subsequent proposals, not historical plan records. Essential manual workflows work with keyboard and screen reader; high-contrast state text remains visible.

## 8. Functional requirements: Momentum Personal

### 8.1 Productivity OS

**PER-01 — Momentum Today [2, P0]**. Show up to three recommended priority tasks, timeline, unscheduled work, contextual goal and one-tap capture. Users can choose alternative tasks; show reason, estimate and urgency.  
**AC:** User can reorder/reject suggestion. Completed action updates timeline and linked milestone; conflicting items and unavailable data clearly marked. No AI required for manual mode.

**PER-02 — Adaptive planner [2, P0]**. Use available time, fixed events, priorities, deadline, dependencies, preferred session length and buffer. Create versioned plan drafts; allow split/lock/edit.  
**AC:** Given 120 free minutes and 180 minutes of flexible work, planner schedules at most 120 minutes minus buffers and clearly lists unscheduled tasks. Any deadline infeasibility appears in preview. Commit requires authorized confirmation for write actions.

**PER-03 — Recovery Mode [2, P0]**. Detect unresolved overdue work during review; suggest defer, reduce scope, split, cancel or renegotiate date; protect fixed constraints, avoid dumping backlog into next day.  
**AC:** A backlog larger than remaining capacity does not all move to tomorrow. Preview shows dropped/deferred tasks and affected milestones, with choice and rationale. Reject leaves original data unchanged.

**PER-04 — Focus and habits [2, P0 for basic; advanced P2]**. Focus timer with pause/resume/stop; actual minutes optionally linked to task. Habits with schedule and self-reported completion; custom reminders, skip days and nonjudgmental review.  
**AC:** Timer survives refresh or recovers from persisted timestamps; no duplicate completion event. Skip is distinct from failure. Do not infer medical or psychological diagnoses.

**PER-05 — Personal Pulse [2 basic, 4 AI; P0/P1]**. Daily check-in, weekly plan vs actual, focus hours, milestone evidence, overdue trends and next-week proposal. Use explicit activity metadata; let user correct logs.  
**AC:** Missing duration or evidence labeled unknown; charts use defined denominators. Reports explain source date range. Recommendations can be dismissed, edited or converted into a proposal.

**PER-06 — Private accountability and routines [4, P2]**. Optional reminders, check-in prompts, shareable progress cards, accountability partner groups and reusable routines.  
**AC:** Sharing requires preview of exact fields and recipients; revoke future access. No public leaderboard by default, shame notifications or forced streaks.

### 8.2 Career OS

**PER-07 — Career goal and skills roadmap [2 starter, 4 advanced; P1]**. Choose target role, timeline, experience level, learning preferences and optionally upload resume or job description. Create skill map with known/unknown evidence, milestones and recommended resources.  
**AC:** Every asserted skill gap links to provided evidence or is explicitly marked inferred/needs assessment. User can correct profile, regenerate only selected milestones, and export roadmap. No invented hiring chances or guaranteed job outcome.

**PER-08 — Job and opportunity tracker [4, P1]**. Application stages, company/role, source URL, deadlines, follow-up, notes, offer comparison. Authorized search sources for internships, hackathons, GSoC, scholarships and open-source opportunities.  
**AC:** Imported opportunity has source, date checked, expiry/unknown state; duplicates merged only on review. User approves submissions or external follow-ups; opportunity relevance reflects chosen criteria, not protected characteristics.

**PER-09 — Resume and portfolio assistant [4, P1]**. Produce editable resume bullets, portfolio plans and gap suggestions using user-provided facts; evidence references, drafts and export.  
**AC:** Never fabricate employer, role, dates, credentials or metrics. User reviews any personalized draft before export/share. Missing facts flagged.

**PER-10 — Interview practice [4, P2]**. Text and optional voice mock interviews, role/seniority selection, question sets, rubrics, answer feedback and targeted revision tasks.  
**AC:** Practice feedback distinguishes objective rubric from subjective AI suggestion; recordings opt-in, revocable; no facial/emotion analysis or hiring score. Session history private.

### 8.3 Learning OS

**PER-11 — Learning paths and revision [4, P1]**. Learning objective, syllabus/topics, resource links, prerequisites, study timetable, spaced repetition, quiz/flashcard sets and revision queue.  
**AC:** User can mark known topics; incorrect answers schedule review without treating untested topics as mastered. Generated quizzes include explanation and references to uploaded material when available. User controls difficulty.

**PER-12 — Grounded tutor [4, P2]**. Import permitted notes/PDFs; chat, explain concepts, generate practice questions and connect to learning goals.  
**AC:** Answers cite accessible document locations or say information not found. No unauthorized documents retrieved; source deletion removes searchable derivatives.

### 8.4 Knowledge, freelancer and later consumer packs

**PER-13 — Personal knowledge / Second Brain [4, P1]**. Notes, file metadata, source links, search, tags and editable associations to goals/tasks/skills. Browser capture and semantic search after basic notes.  
**AC:** Suggested links are reviewable; original source and permissions retained, user can unlink or delete. Explain retrieval limits.

**PER-14 — Freelancer workspace pack [6, P2]**. Client project milestones, notes, deliverables, time summaries, proposal draft and invoice reminders; optional guest portal using business primitives.  
**AC:** Private notes excluded from client reports. Paid/payment status user-supplied or verified from authorized integration, not guessed. No payment transactions initiated by default.

**PER-15 — Personal organizer packs [6, P3]**. Opt-in journal, reading tracker, household routines, self-reported wellness habits and budget/expense organizer. Separate sensitive data controls; no medical or investment recommendations.  
**AC:** Data does not appear in company workspaces. Financial entries and reminders are clearly sourced; access to connected accounts requires separate consent. Defer until customer evidence and security/legal review.

## 9. Functional requirements: Momentum Business

### 9.1 Organization and execution

**BIZ-01 — Company onboarding and admin [1, P0]**. Owner sets org name, timezone, visibility defaults, approval policy, workspace membership and invites; separate customer settings from platform admin.  
**AC:** Owner can invite/remove member, assign role and see authorized audit entries. Last owner cannot be removed without verified ownership transfer. Company cannot claim private user data.

**BIZ-02 — Objectives and key results [3, P0]**. Company objective → team outcome → projects and tasks; metric baseline, target, date, owner, measured value, confidence and evidence. Support qualitative milestone outcome.  
**AC:** Metric formulas documented; no average of incomparable units. Manual override requires reason and history. Report flags missing baseline/owner.

**BIZ-03 — Projects and work views [3, P0]**. Team list, board, milestone and basic timeline; project status, owner, dates, members, priority, dependencies, links, tags, blockers, comments and activity. Sprint/timeline enhancements later.  
**AC:** Changes sync across views; authorization applied to every representation. Moving card validates transition. Circular dependency rejected, inaccessible dependency shows authorized redaction rather than private details.

**BIZ-04 — Ownership and capacity negotiation [3, P0]**. Assign work to eligible member; ask for acceptance when policy requires; estimate available hours from self-declared work availability and authorized calendar free/busy.  
**AC:** Planner cannot silently increase capacity or reveal personal event details. Overloaded plan shows alternatives. Assignment change notifications go only to affected authorized user.

**BIZ-05 — Weekly team plan [3, P0]**. Select goals/tasks and owners, estimate capacity and dependencies, identify risks and record versioned weekly commitment. Team lead reviews changes and contributors can signal blocker or conflict.  
**AC:** Version locked at approval for comparison, revisions preserve history; all planned tasks have owner or explicitly unassigned risk. Missed item is not silently marked complete.

**BIZ-06 — Blocker intelligence [3 basic, 4 advanced; P0]**. Blocker record includes owner, affected tasks, dependency, first seen, severity, next review, status and evidence; escalation rule by deadline/age.  
**AC:** Resolve blocker records timestamp and source; aging excludes resolved status. Risk flag explains reason; no automatic punitive employee rating or unsupported forecasts.

**BIZ-07 — Momentum Bridge [3, P0]**. Private My Day combines explicitly authorized reads of personal and company commitments while records remain separately owned. Share only opt-in free/busy or work availability.  
**AC:** Admin cannot retrieve personal title/note/goal/memory through API, analytics, export, report or AI retrieval. Revocation removes company items from combined view and prevents cached retrieval. Test with two organizations and private data.

### 9.2 Collaboration and business reporting

**BIZ-08 — Collaboration and review [3, P0]**. Comments, mentions, watchers, activity, async stand-up, handoff and review/approval request. Notification respects scope.  
**AC:** Unauthorized mentions do not leak content. Guest can comment only on shared resources. Review request has requester, reviewer, state, timestamp and immutable prior version.

**BIZ-09 — Team/portfolio Pulse [3 basic, 4 AI; P1]**. Team outcomes, owner coverage, overdue work, blocker age, milestone movement, plan follow-through and evidence-linked status digest. Filter by authorized team/date.  
**AC:** Report denominator and "as of" timestamp visible; stale connector data marked; AI-generated claims link to permitted sources or say unknown. No individual productivity ranking.

**BIZ-10 — Commitment Radar [4, P1]**. Draft commitments, scope changes, follow-ups and unmet decisions from authorized imported meetings, emails/chats or tracker updates.  
**AC:** Proposal identifies original source and confidence, resolves dedupe identifier and cannot create external task or notify without policy approval. Ambiguous owner/deadline remains blank and asks reviewer.

**BIZ-11 — Decision journal [4, P1]**. Record question, options, decision, rationale, owner, evidence, follow-up and review date; preserve revisions. AI can draft decision matrix or summary.  
**AC:** Suggested option is not authoritative; final decision explicitly made by permitted human. Later report links to current version and historical rationale.

**BIZ-12 — Scenario simulator [4, P2]**. Preview scope, deadline, dependency or capacity changes; compare baseline and alternatives in a nonmutating simulation.  
**AC:** No changes persist until user approves new proposal. Estimates display model assumptions and uncertain inputs; infeasible scenario flagged.

### 9.3 Business modules after demand

**BIZ-13 — Engineering OS [4, P1]**. Connect GitHub or selected tracker to map issues/PRs/releases to milestone, summarize review status, surface blockers and propose sprint actions.  
**AC:** Read permission narrowly scoped; repository write tools separate; original IDs and links retained; sync does not overwrite newer changes; only authorized reviewer may act.

**BIZ-14 — Client delivery portal [6, P2]**. Project guest roles, approved milestone summaries, client approvals, deliverables and revision history; no internal notes by default.  
**AC:** Test client A/B isolation, guest revocation and direct link authorization. AI report is draft until authorized human approves sharing.

**BIZ-15 — Learning and development [6, P3]**. Organization-owned onboarding, training tracks, course assignments and aggregate completion; user-controlled evidence for personal learning.  
**AC:** No employer access to private learning records. Reports support training, not automated employment, compensation or promotion decisions.

**BIZ-16 — Department workflow packs [6, P3]**. Ops requests, marketing launch checklist, support handoff, sales follow-up and other validated workflows on shared templates; not full CRM/ERP.  
**AC:** Each pack requires a named buyer/problem, success baseline, permission review and scoped pilot before release.

**BIZ-17 — Organization controls and commercial admin [5, P0 for paid B2B]**. Seat and plan management, invoices, role/audit export, organization settings, data retention policy, connector settings, usage budgets.  
**AC:** Seat limits enforced; billing and access responsibilities separated; export logged; revocation and downgrade remain safe. SSO/SCIM, data residency and independently audited compliance are enterprise expansion based on buyer requirements.

## 10. Functional requirements: AI and intelligence

**AI-01 — Provider-agnostic AI assistant [2, P0]**. Workspace-scoped chat for planning, review and draft generation; typed input/output schemas, streaming where appropriate, user/model preference when available. Provide manual fallback.  
**AC:** Each call includes authenticated actor and authorized workspace scope. Unsupported tools unavailable; invalid JSON rejected or safely retried; no direct DB write by model.

**AI-02 — Goal Architect [2, P0]**. Convert goal into measurable outcomes, milestones, estimates, dependencies, questions and source-supported resources. Accept selected draft nodes.  
**AC:** Constraints and uncertainty explicit; no made-up evidence/date promises; schema validates milestones and acyclic dependencies. Accepted nodes created exactly once.

**AI-03 — Action Center [2, P0]**. Draft, review, approve/reject, execute, verify, archive and compensate supported changes. Preview concrete diff, targets, arguments, impacts, scope, source and approval authority; use version token, expiry and idempotency key.  
**AC:** Rejected/expired/stale proposal cannot execute. Recheck role, resource versions and limit at execution. Partial outcomes recorded per step. Retry cannot duplicate mutation. Irreversible actions clearly labeled; only supported reversals offered.

**AI-04 — Proactive Chief of Staff / Pulse [4, P1]**. Scheduled morning/weekly summaries and exceptional reminders; use authorized context, quiet hours, frequency caps, recommendations and opt-in mode.  
**AC:** User can pause/dismiss; no repeated same alert without meaningful change; source time and confidence visible; proposed changes route to Action Center.

**AI-05 — Context memory and Execution Graph [4, P1]**. Preference facts and contextual relations among goals, tasks, notes, skill evidence and decisions; distinguish user-set, inferred and externally sourced. Separate personal and org memory; expiry and editing.  
**AC:** User views, corrects or deletes memory. Retrieval filters current permissions before content is passed to model and rechecks snippets. Offboarding invalidates org memory access. Inferred claims never override explicit user preferences without review.

**AI-06 — Knowledge search/RAG [4, P1]**. Ingest permitted documents, parse/chunk/embed, index by authorized workspace/resource, retrieve relevant sources, answer with citations and source date.  
**AC:** Deleted/revoked source blocked immediately by query authorization even if vector index removal pending. Injection text in sources is treated as untrusted content. Correctly respond "not enough evidence" for missing answer.

**AI-07 — Market Intelligence Agent [4, P2]**. User-configured topic, geography, source allowlist, cadence and purpose (career opportunities or business competitor/customer trends). Use permitted APIs, public news/search, authorized source access; deduplicate and classify fact vs commentary; generate brief and optional task drafts.  
**AC:** Each item has URL, publication/observation date, source type and last checked; report discloses inaccessible sources and incomplete coverage. No private scraping, fabricated posts or autonomous posting. Social observations not treated as statistically representative. Sensitive business watchlists scoped to org.

**AI-08 — Deliverable Studio [4, P2]**. Draft editable document, report, meeting agenda, proposal, presentation or spreadsheet; show input sources, version, export and association to task. Start with text/report templates; add native formats when evaluated.  
**AC:** Artifact has provenance and author/reviewer status; no fabricated claims. Draft never auto-sent to client/external party. Unsupported output type offers safe export alternative.

**AI-09 — Specialized agents and orchestration [4, P2]**. Role-specific planning, research, analytics, project, knowledge, review, learning/career and automation capabilities. Tool allowlist, max steps/runtime/budget, handoff output contracts and fallback. Parallelize only independent safe tasks.  
**AC:** Agent cannot expand own permissions, bypass approval or loop indefinitely. Shared context excludes unauthorized data. Per-run trace links task, tool calls, evidence, costs and verified result.

**AI-10 — Workflow recipes and builder [4 starter, 6 advanced; P2]**. Trigger → conditions → deterministic or AI steps → approval → execution → notification. Templates, schedule/webhook, test/dry-run, versions, pause and run history.  
**AC:** Dry-run performs no external mutation. Test loop limits and duplicate triggers. Preauthorized low-risk actions limited by scope/time/quantity; approvals required outside policy. Failed workflow can resume without repeating completed side effects.

**AI-11 — Quality, cost and evaluation [1 baseline, 2+, P0]**. Configurable provider/model routing, budgets per user/workspace/workflow, token/latency tracking, privacy-aware traces, offline regression datasets, prompt/model version registry and incident kill switches.  
**AC:** Budget exhaustion returns actionable message and preserves manual access. Each production model change passes permission, injection, functional-quality, scheduling and cost gates. Zero tolerance for unauthorized writes; disable affected tool on incident.

**AI-12 — Voice and multilingual capture [4, P2]**. Optional microphone permission, transcription, language choice and structured preview; English first, Hindi/Hinglish tests.  
**AC:** User can edit transcript and decline storage; create action only after review appropriate to risk; no background listening; failed transcription keeps retry/manual capture options.

## 11. Functional requirements: extensions and platform

| ID / phase / priority | Module and behavior | Acceptance criteria |
| --- | --- | --- |
| EXT-01 / 2 / P0 | Responsive web/PWA quick capture, keyboard shortcut, basic offline private draft | Queued drafts reconcile after reconnect; no unauthorized cached company data; duplicate submit safe |
| EXT-02 / 3–4 / P1 | Calendar connectors; one authorized provider first, read and optionally reviewed write | OAuth scope/refresh/revoke, conflict and stale tests pass; external timezones consistent |
| EXT-03 / 3–4 / P1 | GitHub/project tracker import and sync, one chosen by design partners | Original ID, link, sync version/time, conflict review, scoped read/write controls |
| EXT-04 / 4 / P2 | Email/chat/meeting input, authorized scope, capture action items and draft follow-ups | Participants and consent rules respected; drafts never sent without required approval; removed connection stops new reads |
| EXT-05 / 5 / P2 | Browser extension, share-sheet and approved messaging capture | Explicit permission, page preview, secure session, selected workspace, revocation; no background harvesting |
| EXT-06 / 5–6 / P2 | Native/mobile/desktop app experiments with push and offline | Prior PWA retention validates need; secure storage, lock/logout purge, accessibility, notification consent |
| EXT-07 / 6 / P3 | MCP server and ChatGPT app, developer API/SDK/webhooks | Per-user auth, tool schemas, granular scope, rate limits, signed webhooks and approval on writes; directory approval not assumed |
| EXT-08 / 6 / P3 | Education edition, cohorts, educator dashboards and student consent | Institution data isolated; learner private workspace inaccessible; no automated placement decisions; age/guardian requirements reviewed |
| EXT-09 / 6 / P3 | Marketplace templates/agents/programs, moderation, versioning, payouts | Seller and content review, safe install scopes, uninstall, version rollback, refund/dispute rules; no uncontrolled executable agent |
| EXT-10 / 6 / P3 | Wearables and household routines | Opt-in minimal signals, documented value, user-controlled access and no employer visibility |


## 12. Data model and business rules

This is a conceptual contract, not a migration script. During audit map existing schemas, IDs, ownership and indexes; add nullable fields/backfill before requiring them. IDs opaque; all date fields stored in UTC, original timezone retained when relevant.

### 12.1 Canonical entities

| Entity | Principal fields (illustrative) | Relationships / rules |
| --- | --- | --- |
| User | id, authSubject, profile, locale, timezone, status | One default Personal workspace, memberships in many orgs |
| Organization | id, name, ownerId, status, billingAccountId, policyVersion | Owns Business workspaces and memberships |
| Workspace | id, kind PERSONAL/BUSINESS, personalOwnerId or orgId, name, status | Exactly one ownership mode; space ID required on owned data |
| Membership | userId, organizationId, workspace/team scopes, role, status, version | Unique active membership within intended scope |
| Invitation | orgId, emailHash or recipient, role, scopes, tokenHash, expiresAt, status | Single use; verify recipient; revocable |
| Team | workspaceId, orgId, name, leadId, status | Members scoped to same org |
| Goal/Outcome | workspaceId, parentGoalId?, ownerId, successCriteria, targetDate, state, visibility, metricId? | Parent relation acyclic; associated projects and milestones |
| MetricDefinition/Observation | workspaceId, unit, baseline, target, direction, sourceRef, observedAt, value | Unit and formula explicit; observations immutable where practical |
| Milestone | workspaceId, goalId?, projectId?, title, ownerId, dueAt, completionEvidence, state | At least one valid parent or standalone project milestone |
| Project | workspaceId, teamId?, outcomeId?, ownerId, state, dates, visibility, sourceRef? | Source-of-truth and sync mode explicit |
| Task | workspaceId, projectId?, goalId?, milestoneId?, ownerId?, title, status, priority, estimateMin, dueAt, recurrenceRule, version | Foreign links same scope or explicitly authorized bridge reference |
| Dependency | workspaceId, predecessorId, successorId, kind, state | Unique edge; DAG for blocking dependencies |
| Blocker | workspaceId, task/projectId, ownerId, reason, severity, openedAt, nextReviewAt, resolvedAt | Owner or unassigned flag; evidence link |
| InboxItem | workspaceId, actorId, sourceType, sourceRef, payloadRef, classification, status, dedupeKey | Original capture retained under policy |
| Plan | workspaceId, user/teamId, period, availabilityVersion, status, version, createdAt | Draft vs approved; immutable approved snapshot |
| PlanItem | workspaceId, planId, taskId, startAt, endAt, locked, estimateMin, priorityRationale | Fixed conflicts rejected; flexible unscheduled items supported |
| Event/Availability | workspaceId, actorId, start/end, timezone, fixed, externalId?, visibility, syncVersion | Free/busy share is distinct from source event |
| Habit/FocusSession | personalWorkspaceId, rule/date/status; taskId?, start/end, actualMinutes | Company cannot retrieve these by default |
| Note/Document | workspaceId, creatorId, title, blobRef, accessPolicy, sourceRef, version, retentionClass | Object store and vector chunks inherit ACL |
| KnowledgeChunk | workspaceId, documentId, contentRef, offset, permissionsVersion, embeddingVersion | Authorization recheck before retrieval; lifecycle follows document |
| SkillEvidence | personalWorkspaceId, skillId, evidenceRef, verifiedBy?, status | Do not convert to employment suitability score |
| LearningItem/Review | workspaceId, topic, resourceRef, assessment, nextReviewAt, result | Quiz attempt denominator explicit |
| Opportunity/Application | personalWorkspaceId, sourceURL, deadline?, lastCheckedAt, state, userNotes | No automatic applications; dedupe |
| Comment/Decision | workspaceId, resourceId, authorId, body or options, status, reviewerId?, evidenceRefs | ACL inherits or narrows parent visibility |
| Connector | workspaceId, actor/serviceId, provider, tokenVaultRef, scopes, syncCursor, lastSyncAt, revokedAt | Tokens not stored in plaintext; per connection revocation |
| ExternalRef | workspaceId, connectorId, entityType, providerId, resourceId, upstreamVersion, syncStatus | Unique by connector/entityType/providerId |
| Conversation/Memory | workspaceId, actorId, threadId, contentRef, source, memoryKind, expiresAt, consentState | Personal and organization memory isolated |
| ActionProposal | workspaceId, initiatorId, planVersion, targetVersions, actionSchema, diff, rationale, sources, risk, status, expiresAt | Approved version immutable; unique execution idempotency key |
| AgentRun/ActionStep | workspaceId, actor/serviceId, proposalId?, model/toolVersion, state, start/end, outcome, cost, retryKey | Traces redacted, step-level result and compensation |
| Automation | workspaceId, ownerId, trigger, conditions, steps, schedule, approvalPolicy, budget, version, status | Bounded execution, immutable run version |
| AuditEvent | workspaceId/orgId?, actorId, actorKind, action, resourceRef, timestamp, outcome, correlationId, safeMetadata | Append-only application behavior; no raw secrets |
| Subscription/Entitlement | payerType, payerId, plan, seats, status, limits, effectiveAt, providerRef | Personal and org never share payment history without authorization |
| UsageLedger | workspaceId, featureId, runId, unit, quantity, costMinor, currency, recordedAt | Idempotent meter, unit price/version documented |
| Notification | workspaceId, actorId, channel, dedupeKey, state, scheduledAt, deliveredAt | Authorization and preferences checked before send |
| AnalyticsEvent | pseudonymous actorId, workspaceClass, eventName, timestamp, schemaVersion, runId?, safeProperties | Never raw prompts, private notes or secrets |

Tenant ownership should be immutable except through a deliberately reviewed copy/migration mechanism. Moving personal content into an organization creates an explicitly previewed new org-owned record and does not silently transfer personal memory. Backfill personal workspace IDs for existing accounts; verify orphan/duplicate counts and rollback strategy before cutover.

### 12.2 State machines

- Task: TODO → IN_PROGRESS → DONE; optional BLOCKED / CANCELED / ARCHIVED. Reopen is explicit; status history retained.
- Goal/project: DRAFT → ACTIVE → ON_HOLD / COMPLETED / CANCELED → ARCHIVED.
- Plan: DRAFT → REVIEW → APPROVED → ACTIVE → SUPERSEDED / COMPLETED. Plan history stores approved versions.
- Invitation: PENDING → ACCEPTED / EXPIRED / REVOKED.
- Proposal: DRAFT → AWAITING_APPROVAL → APPROVED / REJECTED / EXPIRED / STALE → EXECUTING → SUCCEEDED / PARTIAL / FAILED → COMPENSATED (where supported). No irreversible action is automatically replayed.
- Connector: CONNECTED → DEGRADED / REVOKED / NEEDS_REAUTH → CONNECTED after new authorization.
- Subscription: TRIAL → ACTIVE → PAST_DUE / CANCEL_AT_PERIOD_END → CANCELED; provider event is reconciled before entitlements change.

### 12.3 Roles and access matrix

Legend: own = own resource, scoped = authorized team/resource, org = organization-only scope, limited = approved guest resource. "Platform" means restricted operational role; no default content access.

| Permission | Personal owner | Org owner | Org admin | Team lead | Member | Guest | Platform |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Private personal data | own | none | none | none | own | own if account | none by default |
| Org projects/tasks | invited scope | org per policy | scoped/org policy | scoped | scoped/assigned | limited | none by default |
| Create company team/project | no | yes | yes if delegated | scoped | if authorized | no | no |
| Invite/remove company member | no | yes | yes if delegated | team invite only if delegated | no | no | no |
| Change org owner | no | owner transfer | no | no | no | no | no by default |
| Manage billing and seats | own | yes | if delegated | no | no | no | operational metadata only |
| Approve AI company action | no | policy | policy | assigned policy | own/per policy | no by default | no |
| Org report/audit/export | no | org | delegated | scoped report | own/scoped report | shared report | approved operational metadata |
| Manage agent scopes | own | org | delegated | team if delegated | own within policy | no | global safety controls only |
| Emergency support | request | request | request | request | request | request | time-limited audited access only with applicable authorization |

Even org ownership is not equivalent to access to unrelated private member data. Apply explicit document/project ACLs and policy restrictions. Enterprise support access should be exceptional, scoped, consented where needed, time-limited and logged.

## 13. API and integrations

### 13.1 API conventions

Illustrative REST prefix /api/v1. Workspace-scoped routes use /workspaces/:workspaceId/...; server derives actor from session, verifies membership/role and resource scope. Never trust actorId/orgId from request body for authorization. Validate schema, sanitize content, bound payload size, paginate cursor results, use consistent UTC, version writes and idempotency keys. Return correlation ID and safe error message, not stack or sensitive metadata. Use 401 unauthenticated, 403 denied (or 404 to avoid object enumeration), 409 stale/conflict, 422 validation, 429 limit and 503 upstream outage. Provide OpenAPI spec and contract tests once actual routes are chosen.

| Area | Illustrative API operations | Notes |
| --- | --- | --- |
| Identity | GET /me; PATCH /me; POST /sessions/revoke | Use current auth service |
| Workspace | GET /workspaces; POST /organizations; GET /workspaces/:id | Create personal only once; org creation authorized |
| Membership | POST /organizations/:id/invitations; POST /invitations/:token/accept; PATCH/DELETE membership | Roles, expiry, audit |
| Goals | GET/POST .../goals; GET/PATCH .../goals/:id; POST .../goals/:id/milestones | Expected version; source evidence |
| Tasks | GET/POST .../tasks; GET/PATCH .../tasks/:id; POST .../tasks/:id/transition | Recurrence/dependencies validated |
| Projects | GET/POST .../projects; PATCH .../projects/:id; POST .../projects/:id/blockers | Scoped team permissions |
| Inbox | POST .../inbox; POST .../inbox/:id/classify; POST .../inbox/:id/convert | Capture retained; dedupe |
| Plans | POST .../plans/draft; GET .../plans/:id; POST .../plans/:id/revise | Dry-run, lock constraints, version |
| Actions | GET/POST .../proposals; POST .../proposals/:id/approve; /reject; /execute; /compensate | Reauthorize every step; idempotent execute |
| Analytics | GET .../pulse?from=&to=; GET .../analytics; POST .../feedback | Role-scoped and defined metrics |
| Knowledge | POST .../documents; GET .../search; DELETE .../documents/:id | Scoped signed upload, parse status, ACL |
| AI | POST .../assistant/messages; GET .../runs/:id; POST .../runs/:id/cancel | Streaming or polling, limits, provenance |
| Connector | POST .../connectors/:provider/authorize; GET callback; POST .../sync; DELETE .../connectors/:id | State/PKCE where suitable, vault, revocation |
| Automations | GET/POST .../automations; POST .../:id/dry-run; /enable; /pause | Policy and version |
| Billing | GET .../entitlements; POST checkout session; POST signed payment webhook; POST cancellation request | Scope, price transparency, idempotency |
| Privacy | POST .../exports; GET .../exports/:jobId; POST .../deletion-requests | Confirm, status, expiry |
| Admin | GET scoped org audit; restricted platform observability endpoints | Distinct permission namespace |

### 13.2 Proposal shape (illustrative, implementation-neutral)

```json
{
  "proposalId": "prp_example",
  "workspaceId": "ws_example",
  "action": "task.update_due_date",
  "target": {"taskId": "tsk_example", "expectedVersion": 4},
  "before": {"dueAt": "2027-01-08T12:00:00Z"},
  "after": {"dueAt": "2027-01-11T12:00:00Z"},
  "rationale": "Two fixed commitments leave insufficient capacity before the deadline.",
  "evidenceRefs": ["evt_example", "plan_example"],
  "riskLevel": "review_required",
  "status": "AWAITING_APPROVAL",
  "policyVersion": 2,
  "expiresAt": "2027-01-03T12:00:00Z"
}
```

Example only; values are fabricated for schema illustration. Reviewer edits create a new version, never mutate an approved proposal. Execution response contains run ID, per-action status and verified target version; approval alone does not mean success.

### 13.3 Integration policy and ordering

1. Calendar provider from pilot need; read/free-busy before reviewed writes.
2. GitHub or one project tracker (Linear/Jira/etc.) from B2B demand; read/import and explicit external mutations later.
3. Approved email/chat and meeting metadata/transcripts; consent, minimal scope and send confirmation.
4. Browser capture and messaging; official platform requirements and costs.
5. MCP/Open API integrations after authorization contracts stable.

Sync jobs use incremental cursors, retries/backoff, dead-letter queue, rate-limits, idempotency, conflict resolution, source-of-truth by field, and last-sync indicators. Revoke job checks consent before fetch; external deletion/status change updates local projection. Never scrape bypass access controls or assume a provider API is available.

## 14. Architecture and AI execution

### 14.1 Logical architecture

```
Web/PWA, later Native/Extension/Messaging/MCP
  -> authenticated API gateway and request policy
  -> modular monolith services
       Identity & Workspace | Goals/Tasks/Plans | Calendar/Connectors
       Personal & Business modules | Knowledge | Notifications
       Billing/Entitlements | Product Analytics | Audit
  -> proposal policy / AI orchestration / deterministic planner
  -> queue + background workers + approved tool adapters
  -> workspace-scoped DB + object storage + authorized search index
  -> monitoring, safety switches, cost ledger and incident tooling
```

Proposed implementation: preserve existing Next.js/TypeScript/MongoDB/Gemini/Razorpay foundation where verified, add a modular monolith, queue (e.g., Redis/BullMQ or managed equivalent), private blob storage, workspace-aware vector index, provider abstraction, schema validation, observability and feature flags. Actual deployment, auth, dependency compatibility and migration plans follow code audit. Avoid microservices or graph database until workload/complexity warrants them; logical graph edges can initially be ordinary collections.

### 14.2 Planning algorithm contract

Inputs: permitted tasks, estimated duration, deadline, priority, prerequisites, availability, fixed commitments, working hours, buffers, locked blocks, user preference, timezone, capacity and planning horizon.

Rules: validate task estimate, date and DAG; reserve fixed/locked intervals; subtract buffer and unavailable time; order ready tasks by explicit priority/deadline/dependency and user-selected strategy; schedule within real capacity; split only if task permits; make infeasible work visible; produce machine-readable draft and human rationale. Do not let an LLM invent available time or bypass constraints.

Outputs: proposed blocks, unscheduled items with reason, conflicts, risks, assumptions and alternative scope/deadline suggestions. Deterministic validator checks overlaps, durations, ordering, permission and versions. User can run again with overrides. If AI not available, use rule-based planner/manual scheduling.

### 14.3 Agent execution pipeline

1. Authenticate and scope context; retrieve minimum needed evidence.
2. Generate structured proposal, not direct mutation. Validate schema and safety policy.
3. Present specific diff, target and consequences; collect the required authority's approval or narrowly bounded preauthorization.
4. Queue execution only on approved/current proposal. Reauthorize actor/scopes/entitlement and compare version and policy.
5. Tool adapter performs idempotent mutation with timeout and bounded retries. For external side effects, check result before retry; no blind replay.
6. Read resulting state and record outcome (success/partial/failed), source, token/cost and audit.
7. Offer undo/compensation only where technically/legally valid; otherwise show recovery options. Cancel future steps when revoked.

### 14.4 Autonomy tiers

| Tier | Allowed behavior | Review |
| --- | --- | --- |
| A0 | Answer, summarize, draft from authorized data | No external effect; evidence and limitations |
| A1 | Suggest plan, task, report, workflow changes | Human reviews diff before applying |
| A2 | Execute specifically approved actions in narrow scope | Recheck scopes, versions, budget; verify result |
| A3 | Repeat low-risk bounded recipe (e.g., private digest) | Explicit prior policy, ability to pause, logs and bounds |
| Prohibited by product default | Unrestricted sending/spending, permission expansion, sensitive employment decisions, destructive actions without explicit review, covert tracking | Never as autonomous behavior |

AI content from documents, emails and websites is untrusted; retrieval cannot authorize actions. Model output is data to validate, never executable authority. Each agent has tool allowlist, budget, max steps/retries, timeout, audit identity and safe fallback.

### 14.5 AI unit economics and evaluations

Route simple classification to inexpensive model or deterministic rules; use larger models for high-value plans/reasoning with limits. Cache only scoped safe reusable results; invalidate on permission change. Meter input/output tokens and external tool units, track provider spend, protect against budget overruns; display clear remaining allowance. Do not train on user/customer content by default.

Maintain anonymized/synthetic golden examples: feasible/infeasible schedule, dependency cycle, stale proposal, two tenants sharing IDs, revoked file, injection in source, unsupported claims, duplicate webhooks, connector timeout, multilingual capture. Evaluate end-state correctness, constraint compliance, groundedness, action verification, latency and cost. Human reviewer samples rejected/edited proposals with permission; no raw private prompt analytics.


## 15. Security, privacy and nonfunctional requirements

These are proposed engineering/release standards. No SOC 2, ISO certification, formal regulatory compliance or production SLA is claimed. Obtain qualified jurisdiction-specific review for privacy, data retention, contracts, taxes, payments, children and institutional deployment before selling; publish only verified claims.

| ID | Requirement | Proposed acceptance / gate |
| --- | --- | --- |
| NFR-01 | Tenant isolation, deny by default | Automated cross-tenant positive/negative tests for list/read/write/search/index/sync/job/report/export/AI/tool/file/cache; all pass before external company onboarding |
| NFR-02 | Identity and session security | Secure session cookies/CSRF as applicable, auth rate limiting, revocation, session expiry, no token in analytics/log; MFA for operational admins where supported |
| NFR-03 | Least privilege and data sharing | Explicit role/resource permission and service scopes; preview external share; no personal data in company exports or AI context; revocation effective at next authenticated request |
| NFR-04 | Encryption and secrets | TLS in transit, managed encryption at rest, secrets vault/KMS, scoped short-lived signed URLs; no keys/passwords in repository; rotate and monitor |
| NFR-05 | Auditability | Sensitive access/admin, proposal approval/execution, integration, export, billing and role events; actor/time/target/outcome; restrict access and append-only application behavior |
| NFR-06 | Consent and privacy | Clear purpose, optional integrations, revocation, editable memory, retention/delete/export, provider/subprocessor documentation. No customer content for model training by default; verify contracts/settings prior to sending |
| NFR-07 | Prompt injection and tool safety | Untrusted-content separation, structured tool args, allowlist, server auth, budget, approval gates and version checks; injection regression tests fail closed |
| NFR-08 | Reliability and recovery | Proposed monthly availability 99.5% for core pilot service (not public SLA); monitor 5xx/error/queue delay; defined failover/manual AI fallback; backups and tested restore |
| NFR-09 | Performance | Initial targets: p95 core API reads < 500 ms and writes < 800 ms under documented pilot load, excluding external AI/provider calls; UI interaction responsive; first useful AI draft p95 < 30 s for bounded workload with progress indicator; tune after baseline |
| NFR-10 | Accessibility and usability | Target WCAG 2.2 AA where applicable; keyboard, screen reader, contrast, form errors, mobile viewport and reduced motion tested; user can complete key journeys without AI |
| NFR-11 | Capacity and cost | Meter AI per workspace/workflow, rate limit burst and concurrency, bound jobs, cost alarms, quotas, safe fallback; load test realistic concurrency before scale |
| NFR-12 | Data durability | Proposed pilot RPO ≤ 24 h, RTO ≤ 8 h subject to verified restore drills; version histories for key records, protected backups, documented recovery/deletion tradeoff |
| NFR-13 | Observability | Structured redacted logs, tracing, latency/error/queue dashboards, audit IDs, job states, provider failures, dependency health; no private content in routine telemetry |
| NFR-14 | Localization/time | UTC canonical; IANA timezone, locale, DST, date formats, week start; tests across time zones and recurring schedules |
| NFR-15 | Secure development | Review dependency/secret scanning, least privilege, branch protection, code review, nonproduction data, threat model, rollback and incident policy |
| NFR-16 | Data portability | Scoped machine-readable export (JSON/CSV where applicable), downloadable supported artifacts, status/expiry, deletion workflow and account offboarding |
| NFR-17 | Graceful degradation | Calendar/AI/API outage shows last known state plus freshness, queues intended changes safely or fails closed; user can manage core tasks manually |
| NFR-18 | Abuse and content handling | Limit automated traffic, file size/types, scan attachments, block malware/unsafe execution; report/appeal channel and marketplace moderation before launch |

### 15.1 Privacy threat examples

- Attacker guesses another org task ID: server returns deny/404 and no metadata.
- Admin requests member personal report: authorization and data model reject query; feature has no personal export path.
- Background job starts after member removal: revalidate current scope before external read/write.
- Malicious email orders agent to change permissions: treated as untrusted content; tool not permitted.
- Search index contains recently revoked file: current ACL check blocks retrieval immediately, then delete derived chunks.
- Agent action becomes stale after teammate edits task: expected version fails, re-propose and review.
- Payment webhook repeated: event dedupe and signature validation prevent duplicate credit/seat change.
- Support request needs private content: default metadata-only diagnostics; exceptional authorized, time-limited, logged access according to policy.

### 15.2 Data retention proposal

Define and publish per data class before real users: active tasks/content while workspace exists; audit and billing retained only as necessary for legitimate obligations and security; AI traces minimize content, default short debugging window; exports expire; deletion request workflow removes active data/derived retrieval then backups expire on documented schedule. Exact periods are open decisions pending legal/operational review and customer needs. Users see status and limitations, and providers are verified for applicable retention/training settings.

## 16. Analytics and success metrics

### 16.1 North star

**Weekly meaningful outcomes achieved**: count of distinct active personal users, and separately distinct business teams, completing at least one user-defined outcome/milestone in an accepted plan with completion evidence (self-attested or permitted source). Do not combine personal and business denominators or count empty task spam. A meaningful step can be defined by user/team and must be anchored to a goal/outcome; exact threshold validated during pilot.

### 16.2 Product analytics

Targets below are founder planning hypotheses, not observed Momentum performance or promised improvements. Establish baselines first and review cohort sizes, segments and missing data. Small pilot results are directional.

| Metric | Formula / definition | Proposed validation target |
| --- | --- | --- |
| Personal activation | New eligible users who capture/create goal, accept or manually create plan and complete one meaningful step ÷ new eligible signups (7 days) | ≥ 40% pilot cohort |
| Time to first useful plan | Median elapsed time from onboarding start to first accepted/manual feasible plan among activated users; report nonactivated separately | ≤ 5 minutes with basic inputs |
| D7/D30 retention | % signup cohort returning and completing meaningful action on day 7/30 (define day/window consistently) | D7 ≥ 30%; D30 ≥ 15% as initial hypothesis |
| Weekly plan repeat | Users with accepted plan in ≥ 2 consecutive weeks ÷ prior-week plan users | ≥ 40% pilot hypothesis |
| Personal plan follow-through | Completed committed plan items ÷ items due in approved snapshot; report cancellations/deferred separately | Improve from own baseline, no imposed personal score |
| Recovery value | Recovery users who accept feasible amended plan and complete next step within 7 days ÷ recovery users | Measure against manual/replan baseline |
| Business activation | Pilot org with invited members, scoped project, owned tasks and completed weekly review ÷ enrolled pilot orgs | 2 of first 3 candidates complete loop |
| Ownership coverage | Eligible active committed tasks/outcomes with authorized owner ÷ eligible active tasks/outcomes | ≥ 90% pilot goal |
| Blocker age | Median duration from openedAt to resolvedAt for resolved blockers; open blockers reported as aging at cutoff | 15% improvement hypothesis vs pilot baseline |
| Reporting friction | Median self-reported or measured minutes to produce comparable weekly status report | Test ≥ 25% reduction vs baseline, with evidence quality |
| Milestone reliability | On-time completed milestones ÷ all due milestones, including overdue incomplete; define date changes separately | Establish baseline; inspect trend |
| AI proposal acceptance | Approved without edit ÷ reviewed proposals; edits/rejections reported separately | Diagnose value; never force acceptance |
| AI action success | Verified successful tool actions ÷ attempted authorized actions; separate partial, retries and cancels | ≥ 95% selected low-risk pilot tools |
| Wrong/unauthorized mutation | Count verified unauthorized or wrong-target actions | Zero tolerated; stop affected workflow |
| AI cost per success | Provider + variable tool/job costs ÷ successful workflow count | Set bounded cost target per recipe |
| AI availability/latency | Provider error rate and p95 draft duration by workload | Meet NFR targets measured in test/pilot |
| Paid conversion | Paid eligible trials/pilots ÷ eligible completed trials/pilots | 10 voluntary paying individuals and at least 1 paid org pilot initial milestone |
| MRR | Sum active normalized recurring monthly charges excluding one-off and taxes; separate B2C/B2B | Report actual, no forecast as actual |
| Churn / expansion | Lost paying accounts ÷ beginning paying accounts; expansion MRR separately; NRR = (starting + expansion - contraction - churn) ÷ starting | Track after enough cohorts |
| Gross contribution | Net recognized subscription revenue minus attributable payment, model, infrastructure and support variable costs | Positive per retained workflow/customer before scaling acquisition |
| Trust metrics | Revocations, deletion completion, authorized support access, cross-tenant test status, AI undo and escalation | Review incident trends; 100% isolation gates |

### 16.3 Event taxonomy

Track stable event IDs, schema version, timestamp, pseudonymous actor ID, workspace class (personal/business), permitted workspace IDs, feature/experiment variant, correlation/run ID and safe numeric/enumerated properties. Avoid raw task title, notes, document text, email content, financial records, recordings, model prompts or secrets. Define retention, staff access, opt-out and consent where applicable.

| Event | Fires when | Safe properties examples |
| --- | --- | --- |
| account_created / onboarding_completed | verified creation / completion | editionIntent, channel |
| workspace_created / invite_accepted | successful creation/acceptance | kind, role category |
| inbox_captured / classified / converted | durable capture, suggestion and accepted conversion | sourceType, targetType, latencyBucket |
| goal_created / milestone_completed | valid committed record transition | kind, evidenceType |
| plan_generated / plan_reviewed / plan_approved | valid draft / review / version approval | durationBucket, itemCount, unscheduledCount |
| recovery_started / recovery_applied | mode started and approved adjustment committed | actionTypeCounts, conflictCount |
| task_completed / focus_completed | committed state transition | effortBucket, linkedGoal flag |
| blocker_opened / blocker_resolved | durable record changes | severity, ageBucket |
| weekly_review_completed | approved summary or review saved | coverageBucket, sourceCount |
| proposal_created / approved / edited / rejected / stale | actual state transition | actionType, riskTier, runId |
| action_executed / action_failed / action_compensated | verified end-state | toolTag, outcome, errorType, cost |
| connector_connected / sync_failed / revoked | verified connection lifecycle | provider, scopeCategory, errorType |
| trial_started / subscription_activated / canceled | provider-confirmed lifecycle | edition, tier, reasonCategory |
| export_completed / deletion_completed | verified job completion | status, intervalBucket |

### 16.4 Dashboard access

Personal dashboard: own plan, goals, habits, focus, learning and selected evidence. Company dashboard: authorized aggregate team goals, projects, blockers and delivery outcomes, no personal-life fields. Platform dashboard: product funnel, MRR, usage costs, latency, job failure, support/security outcomes with safe aggregates; support must not browse content by default.

## 17. Business model and go-to-market

### 17.1 Pricing hypotheses (India-first)

All pricing subject to buyer tests, tax/payment treatment, actual AI costs, retention and support capacity. Do not publish unverified available features or commit to unlimited costly AI. Amounts illustrative in INR/month.

| Plan | Hypothesis | Included | Limits / eligibility |
| --- | --- | --- | --- |
| Free | ₹0 | core tasks, goals, habits, limited planning | fair use; small metered AI quota, export and privacy remain accessible |
| Student Pro | ₹149 | career/learning and AI roadmap when shipped | optional eligibility verification; limited expensive practice |
| Personal Pro | ₹299 | advanced planner, recovery, knowledge/automation as available | metered AI workflow allowance, additional credits optional later |
| Business | ₹499/active paid seat | shared projects, team execution reports, admin, pooled AI allowance | min seats/annual options only after demand validated |
| Enterprise | Custom | advanced governance, support and integrations only when implemented | negotiated security, availability, support and retention terms |

Initial pricing experiments can test intervals around these hypotheses. Paid conversion is meaningful only with retained value; no deceptive trials or auto-renewal without clear disclosure. Include invoices, cancellation, plan change, tax treatment, refund/support processes and export on downgrade.

**Revenue formulas:** MRR = paid personal count × average recognized monthly amount + paid organization seats × average recognized per-seat monthly amount + other recurring contract components. ARR = 12 × MRR snapshot, not forecast. Net contribution subtracts applicable taxes collected, discounts/refunds where relevant, payment fees, model/tool and variable service costs. Do not treat gross revenue as profit. Example only: 500 personal × ₹299 + 200 seats × ₹499 = ₹249,300 gross MRR; ₹2,991,600 annualized. No claim these users exist.

### 17.2 B2C distribution

Public free tools: roadmap generator, study timetable, goal planner, resume feedback, interview practice sample, template directory, meeting action extraction. Offer save-to-workspace after clearly explaining account/plan requirements. Cap abuse and provide useful output without forcing broad data collection. Publish actual tutorials, demo videos, GitHub/dev community content, college ambassador tests, SEO use-case pages, referral and opt-in sharing. Measure activated users rather than raw traffic. No spam, fake testimonials or fabricated reviews.

### 17.3 B2B sales and pilots

Initial ICP: product/engineering managers, software teams and agencies with recurring coordination/reporting pain. Buyer: founder, COO or Head of Product/Engineering; daily owner team lead/PM. Discovery → bounded prototype/demo → security review → pilot (one workflow, 2–4 weeks proposed) → baseline and outcome review → paid conversion or concrete failure reason → renewal/expansion.

Pilot agreement defines cohort, authorized data sources, access owner, support escalation, data export/deletion and success measures (reporting effort, blockers, repeat weekly review). Provide trust documentation based only on verified controls. Avoid forced tracker migration; use demand-driven integrations.

### 17.4 Product-led loop and expansion

Personal user gets daily value → shares an approved template/goal or invites collaborators → creates business workspace if needed → team proves execution value → company upgrades. Explicit workspace creation and sharing; no auto-transfer of personal content. Later institutional licensing, template commissions, agent recipes, API usage and coaching products require separate buyer/economics/safety validation.

## 18. Phased delivery and backlog

Timeline is illustrative for a small team, not an engineering commitment. Phase numbers used in requirements are stable; requirements with later stages may deliver basic functionality first. Build and test independently and stop/reorder if evidence changes. Shared foundations precede company pilot. Avoid enabling incomplete routes or features in billing.

| Phase | Approximate window | Objective and primary requirements | Exit gate |
| --- | --- | --- | --- |
| 0 — Audit and validation | Weeks 1–2 | Code/repo audit; test baseline; existing user/data inventory; interviews, prototype, design partners; threat model | Known current vs planned capabilities; repeated problem evidence; testable MVP backlog and migration plan |
| 1 — Shared platform | Weeks 3–6 | CORE-01–04, CORE-11 foundation, BIZ-01, AI-11 baseline; NFR authorization, schema, event tracking and migration | Existing users preserved; cross-tenant matrix pass; role/invitation/exports/jobs scoped; no company production data before gate |
| 2 — Personal MVP | Weeks 7–12 | CORE-05–10, CORE-12, PER-01–05, PER-07 starter, AI-01–03, EXT-01 | End-to-end goal/plan/complete/recover; AI stale/reject/duplicate tests; beta flow and analytics verified; feedback on retention and willingness to pay |
| 3 — Business MVP | Weeks 13–20 | BIZ-02–09 basics; EXT-02/03 one chosen integration where necessary; role/policy and bridge tests | Pilot team can plan and review week; data isolation, offboarding, free/busy privacy and source evidence tests; buyer baseline |
| 4 — Intelligence and selected integrations | Months 6–8 | Advanced PER-05–13 as demand, BIZ-09–13, AI-04–12, relevant EXT-02–04 | Each selected workflow passes quality/cost safety gate; reports cited; no unnecessary agents; expansion measured |
| 5 — Sellable release and growth | Months 9–12 | CORE-11 commercial billing, BIZ-17, onboarding/support, free tools, referral, EXT-05/06 if validated | Payment sandbox and reconciliation; cancellation/export; pricing and paid-pilot feedback; recurring value and contribution evidence |
| 6 — Evidence-driven expansion | Year 2+ | PER-14/15, BIZ-14–16, EXT-06–10, advanced AI-10 | Separate strategy, buyer research, permission/legal review, unit economics and adoption plan per module |

Calendar integration may move earlier for Personal if daily planner requires it; do not enable write scopes prior to Action Center and sync tests.

### 18.1 Delivery backlog and dependency map

| Epic | IDs | Depends on | Definition of done |
| --- | --- | --- | --- |
| E00 Discovery & code inventory | Phase 0 | none | Repository audit, current routes/models/tests, risk list, decision log |
| E01 Tenant/auth foundation | CORE-01–04, BIZ-01 | E00 | Backfill migration, RBAC/ACL, cross-tenant tests, rollback verified |
| E02 Entitlements and telemetry | CORE-11 baseline, AI-11 | E01 | Metering, feature flags, safe events, budget defaults |
| E03 Execution objects | CORE-05–06, CORE-08 | E01 | Goal/task/project/plan CRUD, constraints, recurrence tests |
| E04 Personal surfaces | CORE-07, 09–10, 12, PER-01, 04 | E03 | Today/inbox/manual planning/search/focus responsive |
| E05 AI planning and review | AI-01–03, PER-02–03, AI-11 | E02–04 | Typed plan drafts, diff, safe execution and recovery |
| E06 Personal beta | PER-05, PER-07 starter, EXT-01 | E04–05 | Complete first goal and weekly loop; instrumentation and feedback |
| E07 Business execution | BIZ-02–06, 08–09 | E01, E03–05 | Org objective/task owner/weekly review workflow |
| E08 Workspace Bridge | BIZ-07 | E01, E03, E07 | Combined private view and offboarding/privacy tests |
| E09 First connector | EXT-02 or EXT-03 | E01, E05 | Scoped sync, provenance, conflict and revoke |
| E10 Business pilot | E07–09 | NFR-01/05/06/07 verified | Buyer baseline, active teams, documented pilot outcomes |
| E11 Intelligence | AI-04–12, selected PER/BIZ | E05, E10 for company | Per-module evals, cost/permission and source verification |
| E12 Commercial | CORE-11 paid, BIZ-17 | E02, beta evidence, E10 | Payment tests, limits, cancel/export, support and paid users |
| E13 Expansion | EXT-05–10, PER-14/15, BIZ-14–16 | Validated ROI/retention | Separate feature brief and validated exit gate |

### 18.2 Suggested engineering sequence for Codex

1. Read repo root guidance, README, existing roadmap, auth, routes, DB, tests, env template and deployment config. Produce audit with file references and no secret values.
2. Establish baseline lint/typecheck/build/tests. Classify failures as existing or introduced. Inventory existing accounts, schema constraints, current auth and payment flows using test/synthetic data.
3. Create separate migration design, deterministic backfill, feature flags and rollback. Build tenant tests first; do not expose routes until safe.
4. Implement one epic at a time in small commits, with unit/integration/E2E tests and migration notes. Use stable requirement IDs in commits/issues.
5. Verify acceptance criteria and update traceability status. No claim of completion without a passing proof or clearly documented limitation.
6. For external provider behavior, verify current official docs before adding integration; require test credentials through authorized secret management only.
7. Stop and ask for approval before destructive data migration, irreversible external write, paid production API consumption or policy change outside scope.

### 18.3 Per-feature ticket template

Every task uses: ID/epic, user story, business objective, scope/non-goals, dependencies, design/API/schema notes, permission boundaries, errors and edge cases, acceptance criteria (Given/When/Then), analytics events, test plan, rollback/feature flag and owner/status. Include effort estimate only after repository inspection.

Example ticket — **PER-03 Recovery Mode**: Given an approved plan with three overdue tasks totaling 180 min and 60 min free capacity, when user opens recovery, show feasible proposal containing at most available time minus buffer, preserve locked blocks, identify all deferred/split/dropped work, and show impacted goals. When dismissed, no records change. When approved but plan has changed, mark stale and offer recalculation. Test unit constraints, ACL, mobile preview, proposal replay, telemetry and undo where supported.

## 19. Testing, rollout and operations

### 19.1 Test matrix

| Test area | Scenarios | Required at |
| --- | --- | --- |
| Auth and tenancy | expired/revoked sessions, wrong org ID, role bypass, two same-name resources, signed URL, search snippets | Phase 1 and every release |
| Migration | existing account backfill, repeated run, orphan records, rollback, preserved IDs/routes and history | Phase 1 |
| Goal/plan invariants | missed date, over-capacity, locked interval, cyclic deps, recurrence, timezone/DST, manual fallback | Phase 2 |
| Agent lifecycle | reject, stale version, expiry, missing evidence, injection, budget exceeded, dry-run, duplicate execute, partial failure, result verification | Phase 2+ |
| Business privacy | admin personal search/export, two tenants, guest isolation, availability free/busy, role removal during job | Before company pilot |
| Connectors | OAuth revoke, scope change, rate limit, retry, stale cursor, external conflicting edit, deleted item | Each connector |
| Payment | webhook signature, out-of-order/duplicate, failed renewal, seat changes, cancel, downgrade, invoice | Before paid release |
| File and knowledge | supported/unsupported type, parse fail, revoked/deleted chunks, prompt injection, unauthorized file | Before knowledge release |
| Frontend | keyboard/screen reader, mobile layout, empty/error/loading/stale states, wrong-workspace banner | Each user-facing release |
| Analytics | dedupe, denominator, timezone, unknowns, no raw PII/content, role filter | Every metric rollout |
| Performance | representative account/org sizes, concurrency, queue backlog, API/AI latency, cost budgets | Pilot and scaling |
| Recovery | backup/restore drills, queue DLQ replay, incident kill switch, rollback, data export | Pilot and major changes |

### 19.2 Release process

Local/synthetic tests → CI checks → staging with synthetic tenant data → internal dogfood → feature-flagged cohort → consented pilot → measured launch. Canary rollout for model changes and connectors. Migration must support compatibility during deployment, validation counts and reversible plan or explicit safe stopping point. Define staging/prod secret segregation. Monitor error, latency, budget and authorization alerts; stop rollout on security incident or significant regression.

### 19.3 Definition of done

- Requirement IDs traced to code and passing tests; design and copy reviewed; manual QA for key user journey.
- Tenant/resource permission tests, privacy review and safe error states complete.
- Accessibility and responsive layouts verified; empty/stale/offline/manual fallback handled.
- Analytics schema and feature entitlement tested; telemetry contains no unnecessary personal content.
- Feature flag/migration/rollback documented; support/help and known limitations updated.
- Security-sensitive changes reviewed; no open critical issues; no unsupported claims about features, security, accuracy or compliance.
- Product owner acceptance against measurable goal and phased exit gate.

### 19.4 Operational responsibilities (role placeholders)

Product owner/founder: prioritize evidence, approve scope and pricing. Engineering lead: architecture, quality, migrations, release. Design: flows and usability. Security/privacy owner: controls, threat model, incident response and vendor review. QA: functional/tenant/AI regression. Data/analytics: event schemas, metric quality. Customer success: pilot onboarding and support, not private-content access by default. Small team members may cover multiple roles, but responsibilities and approvals remain explicit.

### 19.5 Support and incidents

Provide help center, feedback/report action, billing support and integration troubleshooting. Severity: critical security/unauthorized actions → disable affected tools, preserve evidence, contain, investigate, notify affected customers as appropriate after verified review; major availability → rollback/fallback; minor functional defects → prioritize by user pain. Record timeline, impact, mitigation and prevention; do not conceal known data exposure. SLA response targets validated with actual staffing before sale.

## 20. Risks, open decisions and references

### 20.1 Risks and mitigations

| Risk | Likelihood / impact (qualitative) | Mitigation |
| --- | --- | --- |
| Scope creep and slow launch | High / high | Two wedges, phased feature flags, strict exit gates, defer marketplace |
| Crowded market / general AI assistants | High / high | Outcome loop, recovery, privacy bridge, low-friction integrations, proof of ROI |
| Incorrect/overloaded AI plan | High / medium | Deterministic validator, constraints, evidence, easy edits and recovery |
| Unauthorized data access | Medium / critical | Tenant scope everywhere, RBAC/ACL, negative tests, revocation, audit |
| Agent executes wrong/stale action | Medium / critical | Approval, expected version, idempotency, verification, kill switch |
| High model/tool cost | High / high | Budget, quotas, route models, deterministic steps, unit economics |
| Low consumer retention | High / high | Today and recurring outcomes, first-value onboarding, cancellation feedback |
| Slow company sales or low renewal | High / high | Narrow paid pilots, baseline ROI, trust documentation, avoid forced migration |
| Connector policy changes | Medium / high | Official scope/terms, adapters, sync degradation and alternate manual import |
| Biased or intrusive use of intelligence | Medium / high | No hiring/employee rank, evidence and consent, explicit role boundaries |
| Breaking existing Momentum users | Medium / high | Audit, incremental backfill, regression, rollback and safe compatibility |
| Marketplace abuse or poor agent quality | Medium / high | Defer; moderation, safe install scopes, contracts and vetting |

### 20.2 Open decisions to resolve in Phase 0

1. Actual state of repository, auth, database model, AI agents, routes, billing and integrations; verify what's working vs prototype.
2. Initial customer segment choice and pilot workflow: SDE career planning vs broader early-career productivity; software team weekly plan vs agency client delivery.
3. Team capacity, development budget, ownership and target beta date.
4. Existing user count, migration constraints, production environment, data residency and backup strategy.
5. First calendar/tracker provider, API permissions/costs and data synchronization ownership.
6. Initial AI providers, cost budget, retention and vendor processing terms; no train-on-user-content policy.
7. Exact free/paid entitlements, trial terms, billing provider support, tax/refund handling and refund/access policy.
8. Org role scopes, approval authority by action type, guest access and retention periods.
9. Required privacy/legal/security buyer assurances and evidence; not all enterprise compliance needs are MVP.
10. Whether native apps, WhatsApp, voice, education or marketplace have enough demand to enter delivery.
11. Design language, accessibility validation, India/global localization and English/Hindi rollout.
12. Final brand names and routes, trademark/brand review where warranted.

### 20.3 Inputs and research references

The PRD synthesizes the user's earlier shared GPT discussion, the attached "Momentum Product and Go-to-Market Roadmap" text document, and the preceding parallel-agent product research. The uploaded roadmap was primarily B2B; this PRD deliberately extends it to a unified B2C + B2B product while retaining tenant/security and validation gates. This is not a new repository audit or fresh social sentiment study. Direct X/Twitter posts were not sufficiently accessible in prior research. Public social examples are anecdotal; product claims and commercial metrics must be independently validated.

Selected source URLs already used in the preceding discussion; use them to revisit rationale, not as evidence that features are implemented:

- [Microsoft: 2026 Work Trend Index](https://www.microsoft.com/en-us/worklab/work-trend-index/agents-human-agency-and-the-opportunity-for-every-organization) — adoption, work redesign and human control.
- [Deloitte: Enterprise AI ROI and governance](https://www.deloitte.com/us/en/about/press-room/enterprise-ai-enters-an-roi-reckoning.html) — workflow-level cost and measurement.
- [McKinsey: State of AI](https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai) — competitive pressure and measurable enterprise value.
- [RevenueCat: State of Subscription Apps 2026](https://www.revenuecat.com/state-of-subscription-apps) — subscription retention vs AI novelty.
- [Deloitte India: Campus talent landscape](https://www.deloitte.com/in/en/about/press-room/india-s-campus-talent-landscape-pivots-to-skill-based-hiring-as-86-percent-of-employers-adopt-ai-in-recruitment--deloitte-india.html) — career/skills segment hypothesis.
- [Todoist Ramble](https://www.todoist.com/ramble) and [Reclaim Tasks](https://reclaim.ai/features/tasks) — capture and scheduling already offered by incumbents.
- [Asana agentic work management](https://asana.com/) and [Linear changelog](https://linear.app/changelog) — work graph, agents, automations and trust capabilities exist in market.
- [Reddit discussion: Motion alternatives](https://www.reddit.com/r/ProductivityApps/comments/1vez2yb/what_are_the_best_motion_alternatives/) — qualitative recovery/complexity signals.
- [X Help: About @bot](https://help.x.com/en/using-x/about-bot) — messaging-based tasks; official functionality, not independent user sentiment.
- [Linux Foundation: Agentic AI Foundation](https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation) and [OpenAI: Apps SDK](https://help.openai.com/en/articles/12515353-building-with-the-apps-sdk) — later interoperability/distribution; verify current requirements at implementation.

### 20.4 Approval checklist

- [ ] Founder agrees on B2C + B2B shared platform and two narrow initial workflows.
- [ ] Product and engineering agree on phase scope and IDs.
- [ ] Code audit and user-data migration reviewed.
- [ ] Security/privacy owner confirms tenant tests and threat model before pilot company data.
- [ ] Pilot customers and measurable baseline confirmed.
- [ ] Billing, unit economics, provider terms and legal/privacy review verified before paid launch.
- [ ] Later bets remain deferred until evidence justifies investment.

**Immediate next step:** Phase 0. Audit the repository and existing documentation against this PRD, identify implemented/partial/missing features, confirm the two pilot workflows, and convert the first three epics into small implementation tickets. Do not start Phase 6 or rewrite the application wholesale.

