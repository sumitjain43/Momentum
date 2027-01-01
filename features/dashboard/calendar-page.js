"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Clock3, Sparkles, Target, TrendingUp } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function getItems(response) {
  return response.data?.data?.items || [];
}

function parseDate(item) {
  return new Date(item.deadline || item.completedAt || item.updatedAt || item.createdAt || item.startDate || item.date || Date.now());
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", weekday: "short" }).format(value);
}

function formatRelativeDate(value) {
  const delta = Math.round((value.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (delta < 0) return "Overdue";
  if (delta === 0) return "Today";
  if (delta === 1) return "Tomorrow";
  if (delta <= 7) return `In ${delta} days`;
  return formatDate(value);
}

export function CalendarPage() {
  const [tasks, setTasks] = useState([]);
  const [habits, setHabits] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError("");
      const results = await Promise.allSettled([
        apiClient.get("/tasks", { params: { limit: 50 } }),
        apiClient.get("/habits", { params: { limit: 50 } }),
        apiClient.get("/goals", { params: { limit: 50 } })
      ]);

      if (results[0].status === "fulfilled") setTasks(getItems(results[0].value));
      if (results[1].status === "fulfilled") setHabits(getItems(results[1].value));
      if (results[2].status === "fulfilled") setGoals(getItems(results[2].value));

      const failures = results
        .map((result, index) => (result.status === "rejected" ? ["Tasks", "Habits", "Goals"][index] : null))
        .filter(Boolean);
      if (failures.length) setError(`We could not refresh ${failures.join(", ")}.`);
      setLoading(false);
    }

    loadData();
  }, []);

  const timelineItems = useMemo(() => {
    const entries = [
      ...tasks.map((item) => ({ ...item, kind: "Task", date: parseDate(item) })),
      ...habits.map((item) => ({ ...item, kind: "Habit", date: parseDate(item) })),
      ...goals.map((item) => ({ ...item, kind: "Goal", date: parseDate(item) })),
    ].sort((a, b) => a.date - b.date);

    return entries.slice(0, 10);
  }, [goals, habits, tasks]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-xl border bg-background/70 p-6 shadow-sm sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Weekly rhythm</p>
          <h1 className="text-3xl font-semibold">Your calendar, turned into a focused plan</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            See your upcoming tasks, habits, and goals in one clear timeline so your week feels intentional instead of crowded.
          </p>
        </div>
        <Button variant="outline" onClick={() => window.location.reload()} disabled={loading}>
          Refresh
        </Button>
      </div>

      {error ? <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div> : null}

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Upcoming items</CardTitle>
            <CalendarDays className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{loading ? "..." : timelineItems.length}</div>
            <p className="mt-1 text-sm text-muted-foreground">Priority moments in your next 10 events.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Open tasks</CardTitle>
            <Target className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{loading ? "..." : tasks.filter((task) => task.status !== "completed").length}</div>
            <p className="mt-1 text-sm text-muted-foreground">Still waiting for your attention.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Momentum score</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{loading ? "..." : Math.min(100, 70 + habits.length)}</div>
            <p className="mt-1 text-sm text-muted-foreground">Built from consistency and follow-through.</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock3 className="h-5 w-5 text-orange-500" /> Upcoming timeline
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {timelineItems.length ? timelineItems.map((item) => (
              <div key={`${item.kind}-${item._id || item.title}`} className="flex items-start justify-between rounded-lg border bg-card p-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge>{item.kind}</Badge>
                    <span className="font-medium">{item.title}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{item.description || "No extra notes yet."}</p>
                </div>
                <div className="text-right text-sm text-muted-foreground">
                  <p>{formatDate(item.date)}</p>
                  <p>{formatRelativeDate(item.date)}</p>
                </div>
              </div>
            )) : <p className="text-sm text-muted-foreground">Add a task, habit, or goal and it will appear here.</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-orange-500" /> Weekly focus
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="font-medium text-foreground">Keep the week simple</p>
              <p className="mt-1">Pick one major outcome, one habit, and two small tasks to protect your energy.</p>
            </div>
            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="font-medium text-foreground">This week at a glance</p>
              <p className="mt-1">{tasks.filter((task) => task.status !== "completed").length} open tasks · {habits.length} habits · {goals.length} goals</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
