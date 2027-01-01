# Phase 0 Desk Research — Personal and Business Wedges

**Date reviewed:** 2026-12-29
**Purpose:** Supplement the Phase 0 prototypes with public evidence; prepare customer discovery.
**Status:** Secondary research only. No user interviews, usability sessions, purchase commitments, or pilot intent were collected by this research.

## Executive readout

Public evidence supports the broad premise that people and teams struggle with time management, coordination, reporting overhead, and responsible AI adoption. It does **not** show that those users want Momentum specifically, that the proposed target buyer has budget, or that anyone would pilot or pay for it.

The market is crowded. Asana and Linear already market project planning, goals, integrations, reporting, and AI/automation capabilities. A generic “AI productivity platform” or “AI project planner” is not a defensible initial position based on this scan.

**Hypotheses worth testing, not validated recommendations:**

1. **Personal:** a realistic goal-to-week plan with useful recovery after disruption, while leaving the user in control.
2. **Business:** a narrow weekly execution/review workflow for a small software/product team that keeps task ownership, blockers, source freshness, and status evidence connected to its existing tools.
3. **Potential differentiation:** clear Personal/Business privacy boundaries plus human-reviewed, version-checked actions. Test whether buyers/users value this enough to switch or pay; incumbents already offer broad AI and work-management features.

The user's current choice is to validate both editions before selecting one. Keep that decision open until primary research supplies repeated pain and specific pilot intent.

## Evidence reviewed

### Personal time-management problem

- Aeon, Faber, and Panaccio's peer-reviewed 2021 meta-analysis reports moderate relationships between time management and job performance, academic achievement, and well-being, and a moderate negative relationship with distress. It concludes the well-being link may be stronger than the performance link.
- This supports measuring well-being and practical outcomes rather than assuming task volume is the value. It is not evidence that a particular app improves these outcomes or that users will pay for one.
- Source: [Does time management work? A meta-analysis](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0245066), PLOS ONE, published 2021-01-11.

### Team coordination and work fragmentation

- Asana's 2023 Anatomy of Work Global Index page reports a survey of 9,615 global knowledge workers and highlights meeting time, app switching, repetitive work, and goal alignment. The page reports 3.6 hours per week lost to unnecessary meetings, 10 apps used per day, and 62% of the workday lost to repetitive/mundane tasks.
- These are vendor-published, self-reported research figures. They suggest questions to ask about reporting/coordination friction, but do not establish that a small engineering team has the same problem or that Momentum is the right solution.
- Source: [The Anatomy of Work Global Index](https://asana.com/resources/anatomy-of-work), Asana, 2023 edition.

- Atlassian's State of Teams page reports a 2021 study of 1,568 knowledge workers in Australia and the U.S. It states 57% felt their team was not operating as efficiently as it should and describes shared goals, adaptive planning, reflection, and feedback as traits associated with healthier teams.
- This is older, vendor-associated survey research with limited geography. Treat it as historical context, not a current market-size or buying signal.
- Source: [The State of Teams](https://www.atlassian.com/blog/state-of-teams), Atlassian / Paper Giant, 2021.

### AI adoption and human review

- Microsoft's 2026 Work Trend Index page describes a survey of 20,000 AI users across 10 markets and separate Microsoft 365 Copilot telemetry. The survey page reports that 86% of surveyed AI users treat AI output as a starting point, not a final answer, and emphasizes organizational readiness, management practices, and clear human/AI work rules.
- This is consistent with Momentum's proposal/approval/review principle. It is not proof of demand for Momentum; the survey is vendor-sponsored, its sample is AI users, and telemetry is Microsoft-product-specific.
- Source: [2026 Work Trend Index: Agents, human agency, and the opportunity for every organization](https://www.microsoft.com/en-us/worklab/work-trend-index/agents-human-agency-and-the-opportunity-for-every-organization), Microsoft, published 2026-05-05.

### Competitive reality

- Asana's current product page markets project management, company goals/reporting, resource management, workflow automation, AI teammates, integrations, and organization administration. It states that more than 170,000 organizations use Asana.
- Linear's current product page markets intake, planning, building, review, issues/projects/initiatives, AI agent workflows, automation, integrations, an API/SDK, and MCP. It states that more than 50,000 companies use Linear.
- These are vendors' own positioning and customer-count claims, not independently audited market data. They are enough to warn against building a broad duplicate tracker or generic AI layer without a specific underserved workflow.
- Sources: [Asana product](https://asana.com/product); [Linear](https://linear.app/).

## What this evidence does and does not tell us

| Question | Current answer |
| --- | --- |
| Is time management / team coordination a plausible problem area? | Yes, supported by academic and vendor-published secondary evidence. |
| Is Momentum's exact Personal goal/recovery loop validated? | No. No user behavior was observed in this research. |
| Is Momentum's exact Business weekly-execution loop validated? | No. No buyer/team workflow or existing-tool handoff was observed. |
| Is there a buyer, budget, or willingness to pilot/pay? | Unknown. Public reports and competitor pages cannot establish this. |
| Is “AI productivity platform” enough differentiation? | No evidence for that claim; current incumbents advertise extensive AI/work-management features. |
| Which edition should launch first? | Still undecided, consistent with the user's instruction to validate both before choosing. |

## Customer discovery plan and interview prompts

Follow the execution plan's research targets separately: 15–20 individuals and 8–12 potential company buyers/users. Start with a small first batch to refine the questions, then expand. Interview both end users and the person who owns a Business buying decision; do not treat a manager's opinion as the team's evidence.

### Before showing either prototype

Ask for a recent real example, not a hypothetical:

1. “Tell me about the last time you had a goal or plan and it slipped. What happened?”
2. “What did you do next? Which tools, documents, or conversations were involved?”
3. “How often does this happen, and what is the practical consequence?”
4. “What have you tried already? Why did you keep, change, or abandon it?”
5. “How much time or money does the current workaround cost? How do you know?”

### Personal follow-ups

- What is the person's current goal and how do they decide what fits into the week?
- What commitments are fixed, and how do they react when time is disrupted?
- What would they never want an app, employer, or other person to see?
- What existing calendar/task/learning tools are essential?
- Ask the participant to complete the prototype task while thinking aloud; record confusion, missing context, trust concerns, and what they would remove.

### Business follow-ups

- Which team, role, and workflow has the problem? Ask a lead and at least one contributor independently.
- How are weekly commitments made, ownership accepted, blockers surfaced, and status reported today?
- What is the source of truth (for example Jira, Linear, GitHub, Slack, spreadsheets)? Where do updates drift or duplicate?
- Quantify the last report's preparation time, missing/stale data, blocker age, or rework using the team's own baseline.
- Who would sponsor and pay? What security, privacy, procurement, integration, and data-retention requirements block a pilot?
- Would a specific team schedule a bounded 2–4 week pilot with a named owner, agreed workflow, permitted synthetic/approved data, success baseline, and review date? A compliment or “sounds useful” is not pilot intent.
- Ask users to complete the weekly-plan/review prototype; observe whether it improves their current process or merely recreates a tracker they already use.

### Evidence notes and wedge decision

Capture only anonymized role/segment, workflow, frequency, consequence, current alternative, time/cost estimate and its source, existing budget/owner, trust/security concerns, prototype behavior, and concrete next step. Do not collect private work content or sensitive personal information in research notes.

After each batch, compare Personal and Business independently on:

- repeated, recent, costly pain (not feature enthusiasm);
- consistency across users, buyers, and current workarounds;
- measurable baseline and ability to measure an outcome;
- named champion/budget owner and a concrete pilot commitment;
- fit with existing tools and willingness to add/change workflow;
- privacy/security burden, integrations needed, and implementation cost;
- repeat-use and retention plausibility.

Choose a wedge only after this comparison. If neither has a repeatable problem and credible pilot, revise the segment/problem rather than expanding the feature list.

## G0 impact

- E00.6 synthetic Personal and Business prototypes exist; the user reports reviewing them. Specific usability observations were not provided.
- E00.7 is **NOT COMPLETE**: no primary interviews, observed workflows, repeat-pain evidence, or company pilot intent were collected. This assistant cannot contact participants or represent public-source research as interviews.
- E00.8 remains **PENDING**: no first wedge or bounded Phase 1 scope selected. The public evidence does not justify choosing one on the founder's behalf.
- **G0 remains NOT PASSED.** No market-validation-dependent claim or real company onboarding is authorized by this desk scan.

## Effort tracking research — 2027-01-01

The requested task-effort feature should distinguish a plan from an observation:

- Todoist treats duration as an estimate used for daily commitments and time-blocking, and recommends breaking work into smaller chunks rather than allowing an unbounded duration. [Todoist task duration](https://www.todoist.com/help/todoist/features/set-a-task-duration-L1kYkZv8d) and [Todoist time blocking](https://www.todoist.com/help/todoist/get-started/time-blocking-in-todoist-d6Pf1uTpc).
- Sunsama's daily planning flow asks users to give tasks an estimated planned time and arrange them in work sequence. [Sunsama daily planning](https://help.sunsama.com/docs/getting-started/basics/daily-planning-the-basics/).
- Toggl separates tracked time from reports and scopes reports to a workspace, with a default “This Week” reporting view. [Toggl tracked time and reports](https://support.toggl.com/en-us/article/where-is-my-tracked-time-1a5fjap/).

Momentum design decision for the first slice:

1. Ask for planned effort when creating a task: 1–10 hours, stored internally as minutes.
2. Keep the task description as the place for context, checklist, links and expected outcome.
3. Let the user optionally enter actual effort when completing the task; never pretend the estimate is measured time.
4. Show weekly planned hours, logged actual hours, unlogged estimate, completed-task count and the task descriptions behind the totals.
5. Future improvement: add start/stop time entries and break long work into smaller linked tasks; do not add employee surveillance or background tracking.
