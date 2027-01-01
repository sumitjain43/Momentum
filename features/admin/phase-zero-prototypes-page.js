"use client";

import { useState } from "react";
import { AlertTriangle, ArrowRight, Check, Clock3, LockKeyhole, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const recoveryOptions = [
  {
    id: "split",
    label: "Split the session",
    detail: "Move two 25-minute practice blocks to tomorrow.",
    impact: "Keeps the interview goal on track; adds one day to the original schedule."
  },
  {
    id: "defer",
    label: "Defer the mock interview",
    detail: "Move the mock interview to Friday and keep the study block.",
    impact: "Preserves practice time; the final review moves one day later."
  },
  {
    id: "reduce",
    label: "Reduce this week's scope",
    detail: "Keep one focused practice block and drop the second session.",
    impact: "Lowers this week's workload; the goal target remains unchanged."
  }
];

const scenarios = [
  { id: "sample", label: "Sample journey" },
  { id: "empty", label: "Empty state" },
  { id: "error", label: "Service unavailable" }
];

function ScenarioPicker({ value, onChange, label }) {
  return (
    <fieldset className="flex flex-wrap items-center gap-2">
      <legend className="sr-only">{label}</legend>
      {scenarios.map((scenario) => (
        <Button
          key={scenario.id}
          type="button"
          size="sm"
          variant={value === scenario.id ? "secondary" : "outline"}
          aria-pressed={value === scenario.id}
          onClick={() => onChange(scenario.id)}
        >
          {scenario.label}
        </Button>
      ))}
    </fieldset>
  );
}

function SandboxNotice() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" />
      <div>
        <p className="font-medium">Synthetic research prototype</p>
        <p className="mt-1 text-muted-foreground">
          All names and work are sample data. Buttons only change this page&apos;s local preview; nothing is saved or sent.
        </p>
      </div>
    </div>
  );
}

function PersonalPrototype({ scenario }) {
  const [recoveryChoice, setRecoveryChoice] = useState(recoveryOptions[0].id);
  const [previewApplied, setPreviewApplied] = useState(false);
  const [manualPlan, setManualPlan] = useState(false);

  if (scenario === "empty") {
    return (
      <Card>
        <CardHeader>
          <Badge tone="muted" className="w-fit">Personal · private workspace</Badge>
          <CardTitle>No goals captured yet</CardTitle>
          <p className="text-sm text-muted-foreground">
            Start with one outcome. Momentum should let you set it up manually before asking for optional AI or calendar access.
          </p>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-dashed p-5">
            <p className="font-medium">Your first step could be small</p>
            <p className="mt-1 text-sm text-muted-foreground">Example: prepare for an SDE interview in 90 days.</p>
            <p className="mt-4 text-xs text-muted-foreground">This prototype does not create or save a goal.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (scenario === "error") {
    return (
      <Card>
        <CardHeader>
          <Badge tone="muted" className="w-fit">Personal · private workspace</Badge>
          <CardTitle>Keep planning if a service is unavailable</CardTitle>
          <p role="alert" className="flex items-center gap-2 text-sm text-destructive">
            <AlertTriangle className="h-4 w-4" /> Calendar suggestions could not be refreshed.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Your existing plan stays visible. Continue with tasks you enter yourself; no schedule changes are applied.
          </p>
          <Button type="button" variant="outline" onClick={() => setManualPlan(true)}>
            Continue with a manual plan
          </Button>
          {manualPlan ? (
            <div role="status" className="rounded-lg border p-4 text-sm">
              Manual mode is ready in this preview. Existing commitments remain locked; suggested times are not available.
            </div>
          ) : null}
        </CardContent>
      </Card>
    );
  }

  const selectedRecovery = recoveryOptions.find((option) => option.id === recoveryChoice);

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <Badge tone="muted" className="w-fit">Personal · private workspace</Badge>
            <CardTitle>Prepare for an SDE interview in 90 days</CardTitle>
            <p className="text-sm text-muted-foreground">Target: complete three mock interviews by March 31, 2027.</p>
          </div>
          <div className="rounded-lg bg-muted/60 px-3 py-2 text-sm">
            <span className="block text-xs text-muted-foreground">Weekly capacity</span>
            <span className="font-medium">6 hours entered by you</span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span>Goal progress</span>
              <span>1 of 3 mock interviews</span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-muted"
              role="meter"
              aria-label="Goal progress"
              aria-valuemin={0}
              aria-valuemax={3}
              aria-valuenow={1}
            >
              <div className="h-full w-1/3 rounded-full bg-primary" />
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {[
              ["Practice system design", "Today · 10:00–10:50", "50 min"],
              ["Review project story", "Today · 11:00–11:30", "30 min"],
              ["Mock interview", "Friday · 14:00", "60 min"]
            ].map(([title, time, duration]) => (
              <div key={title} className="rounded-xl border p-4">
                <p className="font-medium">{title}</p>
                <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock3 className="h-4 w-4" /> {time}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{duration} · sample plan</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recovery Mode</CardTitle>
          <p className="text-sm text-muted-foreground">
            A 50-minute practice block was missed. Compare alternatives before choosing what happens next.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2 md:grid-cols-3">
            {recoveryOptions.map((option) => (
              <label
                key={option.id}
                className={`cursor-pointer rounded-xl border p-4 transition focus-within:ring-2 focus-within:ring-ring ${
                  recoveryChoice === option.id ? "border-primary bg-primary/5" : "hover:bg-muted/40"
                }`}
              >
                <input
                  type="radio"
                  name="personal-recovery-option"
                  className="sr-only"
                  checked={recoveryChoice === option.id}
                  onChange={() => {
                    setRecoveryChoice(option.id);
                    setPreviewApplied(false);
                  }}
                />
                <span className="block font-medium">{option.label}</span>
                <span className="mt-2 block text-sm text-muted-foreground">{option.detail}</span>
              </label>
            ))}
          </div>
          {selectedRecovery ? (
            <div className="rounded-xl border bg-muted/30 p-4" aria-live="polite">
              <p className="text-sm font-medium">Previewed impact</p>
              <p className="mt-1 text-sm text-muted-foreground">{selectedRecovery.impact}</p>
              <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                <LockKeyhole className="h-3.5 w-3.5" /> No locked commitment changes in this option.
              </p>
            </div>
          ) : null}
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" onClick={() => setPreviewApplied(true)}>
              Preview this choice <ArrowRight className="h-4 w-4" />
            </Button>
            {previewApplied ? (
              <span role="status" className="text-sm text-muted-foreground">
                Preview selected locally; no goal or calendar record changed.
              </span>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function BusinessPrototype({ scenario }) {
  const [reviewed, setReviewed] = useState(false);
  const [manualPlan, setManualPlan] = useState(false);
  const [showSample, setShowSample] = useState(false);

  if (scenario === "empty" && !showSample) {
    return (
      <Card>
        <CardHeader>
          <Badge tone="muted" className="w-fit">Business · sample workspace only</Badge>
          <CardTitle>No team objectives yet</CardTitle>
          <p className="text-sm text-muted-foreground">
            A team lead starts with a measurable outcome, then invites owners to review a proposed week.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            No company data is connected. This example uses a fictional team and cannot create an organization.
          </p>
          <Button type="button" variant="outline" onClick={() => setShowSample(true)}>
            Preview a fictional team
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (scenario === "error" && !manualPlan) {
    return (
      <Card>
        <CardHeader>
          <Badge tone="muted" className="w-fit">Business · sample workspace only</Badge>
          <CardTitle>Tracker sync is unavailable</CardTitle>
          <p role="alert" className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-4 w-4" /> Last successful sync: yesterday at 16:20.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Keep the last synced items labeled as stale. You can still draft a weekly plan manually without changing the source tracker.
          </p>
          <Button type="button" variant="outline" onClick={() => setManualPlan(true)}>
            Continue with a manual weekly plan
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      {scenario === "error" ? (
        <div role="status" className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
          Manual draft mode · tracker data remains stale and no external updates will be sent.
        </div>
      ) : null}
      {scenario === "empty" ? (
        <div role="status" className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
          Fictional sample loaded locally for review; no organization or records were created.
        </div>
      ) : null}

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <Badge tone="muted" className="w-fit">Business · Northstar sample team</Badge>
            <CardTitle>Reduce release cycle time to five days</CardTitle>
            <p className="text-sm text-muted-foreground">Target: 5 days by March 31, 2027 · baseline: 8 days</p>
          </div>
          <div className="rounded-lg bg-muted/60 px-3 py-2 text-sm">
            <span className="block text-xs text-muted-foreground">Team plan</span>
            <span className="font-medium">{reviewed ? "Reviewed · sample v1" : "Draft · needs review"}</span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-xl border p-4">
              <p className="text-sm text-muted-foreground">Outcome owner</p>
              <p className="mt-1 font-medium">Northstar engineering team</p>
            </div>
            <div className="rounded-xl border p-4">
              <p className="text-sm text-muted-foreground">Committed work</p>
              <p className="mt-1 font-medium">6 items · 2 need owner confirmation</p>
            </div>
            <div className="rounded-xl border p-4">
              <p className="text-sm text-muted-foreground">Availability</p>
              <p className="mt-1 font-medium">Declared team capacity only</p>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border">
            <div className="hidden grid-cols-[minmax(0,1.4fr)_minmax(100px,0.8fr)_minmax(100px,0.7fr)] gap-3 bg-muted/40 px-4 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground sm:grid">
              <span>Work item</span><span>Owner</span><span>Status</span>
            </div>
            {[
              ["Add release health check", "Ari · accepted", "Ready"],
              ["Reduce CI queue time", "Mina · confirm", "Needs review"],
              ["Document rollback steps", "Sam · accepted", "Ready"]
            ].map(([task, owner, status]) => (
              <div key={task} className="grid gap-1 border-t px-4 py-3 text-sm sm:grid-cols-[minmax(0,1.4fr)_minmax(100px,0.8fr)_minmax(100px,0.7fr)] sm:gap-3">
                <span className="font-medium">{task}</span>
                <span className="text-muted-foreground"><span className="sm:hidden">Owner: </span>{owner}</span>
                <span><span className="text-muted-foreground sm:hidden">Status: </span>{status}</span>
              </div>
            ))}
          </div>
          <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
            <div>
              <p className="font-medium">Blocker · CI queue is delaying verification</p>
              <p className="mt-1 text-muted-foreground">Owner and next review date need confirmation; no individual score is shown.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Weekly review</CardTitle>
          <p className="text-sm text-muted-foreground">A team summary should show evidence, denominator, and freshness.</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["4 / 6", "commitments completed"],
              ["2", "items need owner review"],
              ["3 days", "median blocker age · sample"]
            ].map(([value, label]) => (
              <div key={label} className="rounded-xl border p-4">
                <p className="text-2xl font-semibold">{value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Sample data as of Friday, March 12. Team aggregate only; no personal goals, notes, calendar titles, or private AI memory.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" onClick={() => setReviewed(true)} disabled={reviewed}>
              {reviewed ? <Check className="h-4 w-4" /> : null}
              {reviewed ? "Sample plan reviewed" : "Review sample weekly plan"}
            </Button>
            {reviewed ? (
              <span role="status" className="text-sm text-muted-foreground">
                Review state is local to this preview; no assignment or tracker update was made.
              </span>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function PhaseZeroPrototypesPage() {
  const [edition, setEdition] = useState("personal");
  const [scenario, setScenario] = useState("sample");

  function changeEdition(nextEdition) {
    setEdition(nextEdition);
    setScenario("sample");
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6">
      <header className="space-y-2">
        <p className="text-sm text-muted-foreground">Phase 0 · E00.6</p>
        <h1 className="text-3xl font-semibold tracking-tight">Test the core Momentum loops</h1>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Compare a private Personal goal-and-recovery journey with a Business objective-and-weekly-review journey before choosing the first validated wedge.
        </p>
      </header>

      <SandboxNotice />

      <section className="space-y-4" aria-label="Prototype selection">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a prototype">
          <Button type="button" variant={edition === "personal" ? "primary" : "outline"} aria-pressed={edition === "personal"} onClick={() => changeEdition("personal")}>
            Personal · private
          </Button>
          <Button type="button" variant={edition === "business" ? "primary" : "outline"} aria-pressed={edition === "business"} onClick={() => changeEdition("business")}>
            Business · team
          </Button>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium">{edition === "personal" ? "Personal sample workspace" : "Northstar · fictional Business workspace"}</p>
            <p className="text-xs text-muted-foreground">Workspace context is visible; no workspace switch or real membership is involved.</p>
          </div>
          <ScenarioPicker
            value={scenario}
            onChange={setScenario}
            label="Choose a prototype state"
          />
        </div>
      </section>

      {edition === "personal" ? (
        <PersonalPrototype key={`personal-${scenario}`} scenario={scenario} />
      ) : (
        <BusinessPrototype key={`business-${scenario}`} scenario={scenario} />
      )}

      <footer className="flex items-start gap-2 border-t pt-4 text-xs text-muted-foreground">
        <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          This preview is available only to the configured Momentum platform admin. Its interactions use fictional examples and make no feature-data writes or calendar, tracker, or AI-provider requests; the page access check still verifies the admin account server-side.
        </p>
      </footer>
    </main>
  );
}
