"use client";

import { useEffect, useState } from "react";
import { CalendarClock, CheckCircle2, Clock3, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function getDefaultDateTime() {
  const date = new Date();
  const roundedMinutes = Math.ceil((date.getMinutes() + 1) / 15) * 15;
  date.setMinutes(roundedMinutes, 0, 0);
  return {
    date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`,
    time: `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`
  };
}

function formatTime(value) {
  return new Date(value).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function TaskPlanningAgent() {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [windowMinutes, setWindowMinutes] = useState("480");
  const [plan, setPlan] = useState(null);
  const [selectedTaskIds, setSelectedTaskIds] = useState([]);
  const [approved, setApproved] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const defaults = getDefaultDateTime();
    setDate(defaults.date);
    setTime(defaults.time);
  }, []);

  function getRequestWindow() {
    const start = new Date(`${date}T${time}:00`);
    const dayStart = new Date(`${date}T00:00:00`);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);
    if (Number.isNaN(start.getTime())) throw new Error("Choose a valid date and start time.");
    return {
      dayStart: dayStart.toISOString(),
      dayEnd: dayEnd.toISOString(),
      startAt: start.toISOString(),
      windowMinutes: Number(windowMinutes)
    };
  }

  async function createDraft(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setApproved(null);
    try {
      const response = await fetch("/api/ai/agent/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...getRequestWindow(), idempotencyKey: `planner:${date}:${time}:${windowMinutes}` })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "The planning draft could not be created.");
      const nextPlan = payload.data;
      setPlan(nextPlan);
      setSelectedTaskIds(nextPlan.items.map((item) => item.taskId));
    } catch (requestError) {
      setPlan(null);
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function approvePlan() {
    if (!selectedTaskIds.length) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/ai/agent/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...getRequestWindow(),
          proposalId: plan.proposalId,
          expectedItems: plan.items
            .filter((item) => selectedTaskIds.includes(item.taskId))
            .map(({ taskId, title, start, end }) => ({ taskId, title, start, end }))
        })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "The selected tasks could not be scheduled.");
      setApproved(payload.data);
      setPlan(null);
      setSelectedTaskIds([]);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function toggleTask(taskId) {
    setSelectedTaskIds((current) => current.includes(taskId) ? current.filter((id) => id !== taskId) : [...current, taskId]);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Personal planning · local calendar</p>
        <h1 className="mt-1 text-3xl font-semibold">Plan tasks with your calendar</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Momentum drafts a schedule from your open tasks and existing Momentum calendar events. Nothing is added until you review and approve it.
        </p>
      </div>

      {error ? <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div> : null}

      {approved ? (
        <Card>
          <CardContent className="flex items-start gap-3 p-5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" />
            <div>
              <p className="font-medium">
                {approved.replayed ? "This schedule was already added to your calendar" : "Approved schedule added to your calendar"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {approved.replayed
                  ? "It was not added again."
                  : `${approved.created.length} task${approved.created.length === 1 ? "" : "s"} added${approved.unscheduled.length ? ` · ${approved.unscheduled.length} could not be scheduled` : ""}.`}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" />Create a draft</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={createDraft} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="grid gap-1.5 text-sm">
              <span>Day</span>
              <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
            </label>
            <label className="grid gap-1.5 text-sm">
              <span>Start time</span>
              <Input type="time" value={time} onChange={(event) => setTime(event.target.value)} required />
            </label>
            <label className="grid gap-1.5 text-sm">
              <span>Planning window</span>
              <select
                className="h-10 rounded-md border bg-background px-3 text-sm"
                value={windowMinutes}
                onChange={(event) => setWindowMinutes(event.target.value)}
              >
                <option value="120">2 hours</option>
                <option value="240">4 hours</option>
                <option value="360">6 hours</option>
                <option value="480">8 hours</option>
              </select>
            </label>
            <div className="flex items-end">
              <Button type="submit" className="w-full" disabled={busy || !date || !time}>
                <CalendarClock className="h-4 w-4" /> {busy ? "Working..." : "Build schedule draft"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {plan ? (
        <Card>
          <CardHeader>
            <CardTitle>Review your proposed schedule</CardTitle>
            <p className="text-sm text-muted-foreground">
              {plan.availableTaskCount} open task{plan.availableTaskCount === 1 ? "" : "s"} checked against existing calendar events.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {plan.items.length ? (
              <div className="space-y-2">
                {plan.items.map((item) => (
                  <label key={item.taskId} className="flex cursor-pointer items-start gap-3 rounded-lg border p-3">
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 accent-primary"
                      checked={selectedTaskIds.includes(item.taskId)}
                      onChange={() => toggleTask(item.taskId)}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{item.title}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1"><Clock3 className="h-3 w-3" />{formatTime(item.start)}–{formatTime(item.end)}</span>
                        <span>{item.durationMinutes} min</span>
                        <span className="capitalize">{item.priority} priority</span>
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border p-4 text-sm text-muted-foreground">
                No open tasks fit this window. Add tasks or choose a longer window.
              </p>
            )}

            {plan.unscheduled.length ? (
              <div className="rounded-lg border border-dashed p-4">
                <p className="mb-2 text-sm font-medium">Not included in this draft</p>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {plan.unscheduled.map((item) => <li key={item.taskId}>{item.title} — {item.reason}</li>)}
                </ul>
              </div>
            ) : null}

            <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">Only checked tasks will be added after you approve.</p>
              <Button onClick={approvePlan} disabled={busy || !selectedTaskIds.length}>
                <CheckCircle2 className="h-4 w-4" /> Approve {selectedTaskIds.length} task{selectedTaskIds.length === 1 ? "" : "s"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
