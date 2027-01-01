# Momentum Product and Go-to-Market Roadmap

This roadmap turns the ideas in [Next1.md](../Next1.md) into a focused product plan for selling Momentum to companies. It prioritizes customer validation and a useful team workflow over building all ideas at once.

## Product decision

### Category

**AI-powered Team Execution and Alignment Platform (B2B SaaS).**

Momentum helps a company connect objectives to team plans and owned work, surface blockers early, and improve follow-through. It is not an employee-surveillance or HR-scoring product.

### Initial customer hypothesis

- **Initial segment to validate:** product and engineering teams at software companies with roughly 20–200 employees.
- **Economic buyer:** founder, COO, or Head of Product/Engineering.
- **Daily users:** team leads and individual contributors.
- **Company administrator:** manages only their own company's workspace, people, roles, and billing.

This is a starting hypothesis, not a proven market choice. Interview prospective buyers and users before committing to a broader industry or pricing model.

### Problem and product promise

Teams often have company goals, project work, calendars, and status updates spread across different tools. Momentum's proposed wedge is a weekly execution loop:

1. Connect company and team outcomes to projects and owned tasks.
2. Help each team make a realistic weekly plan around existing commitments.
3. Make blockers, ownership, and next actions visible.
4. Summarize progress with links to the underlying work.
5. Let people review and approve AI-proposed changes before anything is written or sent.

**Positioning to test:** “Momentum helps growing product teams turn goals into realistic weekly plans and resolve blockers sooner, without another status-reporting burden.”

### Product boundary and differentiation

- Start as an **execution layer** that can work alongside a company's existing project tracker; do not require a Jira/Linear/other-tool migration to prove value.
- Differentiate through goal-to-work traceability, plan-versus-actual learning, blocker follow-up, and user-approved AI actions—not by claiming to replace every productivity tool.
- Keep personal goals and memories private to the individual. Company reporting must not silently expose personal data.
- Do not add keystroke tracking, hidden employee scores, or opaque productivity rankings.
- Treat any AI analysis as a suggestion with evidence and uncertainty, not as an authoritative employee or business judgment.

## Scope decisions for the original ideas

| Idea area from `Next1.md` | Product decision |
| --- | --- |
| AI Agent and personal automation | Core direction. Begin with a draft, preview, approval, and execution history. |
| Life dashboard | Reframe as a team execution dashboard. Exclude personal health, relationships, and private life data from employer views. |
| Decision maker | Later: compare work options using stated criteria and source evidence; the human decides. |
| Skill gaps, interviews, learning | Defer as an optional talent-development/L&D module; validate whether the same buyer wants it. |
| Digital twin and knowledge graph | Keep individual memory user-controlled. Add company knowledge search only with explicit source permissions and tenant boundaries. |
| Habit recovery and accountability | Reframe as optional team rituals and check-ins, never individual surveillance or forced streaks. |
| Meeting/email assistant and voice | Later integrations. Drafts and external actions require scoped permission and confirmation. |
| Project manager and GitHub | Core-adjacent. Start by connecting goals and plans to existing project work; deepen only after validation. |
| Creator/coach marketplace and college product | Separate business models and buyers; do not include in the first company MVP. |
| Finance organizer | Consumer-oriented and sensitive. Exclude from the company product. |
| Productivity experiments | Later: opt-in, aggregate experiments with correlation caveats and privacy controls. |
| Opportunity finder | Defer; it serves an individual career use case rather than the initial company buyer. |
| Developer API/platform | Long-term, after stable tenant permissions, API governance, and customer demand. |

## B2B foundations and trust requirements

These are launch requirements, not optional future polish:

- Model organizations, workspaces, memberships, and invitations explicitly.
- Scope every company-owned record, API query, search, export, background job, and report to the authenticated organization.
- Enforce tenant isolation on the server and add tests proving one company's members cannot read or modify another company's records.
- Separate **Momentum platform superadmin** from **customer organization owner/admin**, team lead, and member roles. The platform `/admin` must not become the customer company's settings page.
- Provide role changes, revocation, audit history for sensitive administrative actions, and a way to export or delete organization data.
- Integrations must use the smallest useful permission scope, be revocable, and identify which data they access.
- Do not use customer content to train models by default. Document data flows, retention, subprocessors, and deletion behavior before selling.
- Make security and compliance claims only when they have actually been implemented and verified.

## Phased execution

Every phase should have a working increment, focused validation, and an exit gate. Reorder or stop work when customer evidence contradicts the hypothesis.

### Phase 0 — Validate the customer and problem

**Work**
- Interview buyers and daily users from the proposed segment.
- Map how goals, tasks, calendars, blockers, and reports are handled today.
- Identify the current workaround, switching cost, purchasing owner, and data/security objections.
- Test the positioning and a clickable prototype before expanding the codebase.

**Deliverables:** one validated initial customer profile, a prioritized painful workflow, a prototype, and a small set of design partners willing to pilot.

**Exit gate:** several target teams confirm the same recurring problem and agree to test the proposed workflow. If they do not, revise the segment or problem before Phase 1.

### Phase 1 — Build the B2B foundation

**Work**
- Add organization/workspace membership, invitations, and role-based access.
- Establish tenant scoping across data models, APIs, search, reporting, and background work.
- Separate platform administration from customer organization settings.
- Add organization onboarding and basic audit events for access and admin changes.

**Deliverables:** a company can create a workspace, invite a team, assign roles, and safely keep its data separate.

**Exit gate:** cross-tenant access tests pass for reads, writes, search, exports, and admin actions.

### Phase 2 — Ship the Team Execution MVP

**Work**
- Build the hierarchy: company objective → team outcome → project → owned task.
- Add deadlines, priorities, status, blockers, weekly plans, and calendar visibility.
- Keep a usable personal task view while connecting it to team commitments.
- Add a low-friction weekly update with links to source work rather than asking users to duplicate it.

**Deliverables:** one team can plan and review its week in Momentum, with clear owners and blockers.

**Exit gate:** pilot users can complete the weekly workflow without spreadsheets or a forced migration from their existing tracker.

### Phase 3 — Add the trusted AI execution assistant

**Work**
- Draft a plan from authorized task, deadline, and calendar data.
- Explain why tasks were prioritized and show conflicts or missing information.
- Require review before creating events, changing tasks, sending messages, or triggering an automation.
- Recheck data before execution; if the proposal changed, ask the user to review a fresh draft.
- Record what the agent proposed, what the user approved, and what actually happened.

**Deliverables:** a useful planning agent with explicit consent, stale-plan protection, and an execution history.

**Exit gate:** measure proposal acceptance, edits, conflict rate, failed actions, and user trust; do not expand autonomy until these are understood.

### Phase 4 — Add outcome reporting and selected integrations

**Work**
- Report team-level goal progress, overdue work, blocker age, and plan follow-through.
- Show source evidence and avoid hidden individual productivity scores.
- Choose the first calendar/project integration from design-partner demand; add email, chat, or GitHub only where a clear workflow requires it.
- Make every connection opt-in and revocable.

**Deliverables:** managers can see team execution health without collecting extra status reports.

**Exit gate:** teams use the reports to take concrete actions and continue using Momentum alongside their existing tools.

### Phase 5 — Make it sellable and run paid pilots

**Work**
- Add organization billing, seat management, plan limits, invoices, and clear cancellation/data-export flows.
- Prepare onboarding, support, privacy documentation, data retention controls, and a security questionnaire.
- Pilot with a few design partners and review activation, recurring usage, outcome improvements, willingness to pay, and renewal intent.
- Test pricing with buyers; begin with a simple per-seat or team plan hypothesis rather than inventing a complex enterprise tier.

**Deliverables:** a repeatable pilot-to-paid process and a product package a company can evaluate and purchase.

**Exit gate:** at least some pilots convert or give specific, actionable reasons why they will not. Fix those reasons before scaling sales.

### Phase 6 — Expand based on paid demand

Only prioritize adjacent modules when existing customers request them and the buyer, workflow, and return are clear. Candidates include learning/skill development, meeting assistance, automation templates, deeper GitHub/project workflows, and a developer API.

Keep the marketplace, college placement product, consumer finance tools, and broad personal-life assistant as separate bets with separate validation—not automatic additions to the B2B core.

## Measures of product value

Establish baselines with each pilot; do not claim improvement before measuring it.

- **Adoption:** invited-to-active users, active teams, and repeated weekly plan usage.
- **Execution:** percentage of outcomes with owners, overdue-work trends, blocker age, and plan follow-through.
- **Friction:** time spent producing status updates, duplicate task entry, and integration failures.
- **AI quality:** proposal acceptance/edit/rejection rates, stale-plan conflicts, action failures, and explicit trust feedback.
- **Commercial value:** pilot conversion, willingness to pay, retention, expansion, and support effort.
- **Trust:** permission revocations, data access/audit events, cross-tenant test results, and deletion/export completion.

## Current state

Momentum already has individual productivity features and a personal task-planning-agent prototype. These are useful starting assets, but they do **not** make the product B2B-ready: organization tenancy, company roles, tenant-wide authorization, and company billing must be built and verified before customer-company data is onboarded.

## Longer-term and separate bets

- Mobile and desktop clients, browser extension, and wearable companions.
- Family/team plans beyond the initial company segment.
- Consumer career, study, health, finance, and personal-life assistants.
- Creator/coach marketplace and college placement product.
- Public APIs, SDKs, webhooks, and integration marketplace.

These remain ideas, not commitments, until the core product has repeatable customer value.
