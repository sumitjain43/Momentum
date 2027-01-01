"use client";

import { useEffect, useMemo, useState } from "react";
import { BarChart3, CheckCircle2, Flame, Target, TrendingUp } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ActivityHeatmap, ActivityHistory, BadgeShowcase, buildActivity } from "@/components/activity/activity-widgets";
import { Progress } from "@/components/ui/progress";

function getItems(response) {
  return response.data?.data?.items || [];
}

export function AnalyticsPage() {
  const [tasks, setTasks] = useState([]);
  const [habits, setHabits] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [workSummary, setWorkSummary] = useState(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError("");
      const results = await Promise.allSettled([
        apiClient.get("/tasks", { params: { limit: 50 } }),
        apiClient.get("/habits", { params: { limit: 50 } }),
        apiClient.get("/goals", { params: { limit: 50 } }),
        apiClient.get("/analytics/work-hours")
      ]);

      if (results[0].status === "fulfilled") setTasks(getItems(results[0].value));
      if (results[1].status === "fulfilled") setHabits(getItems(results[1].value));
      if (results[2].status === "fulfilled") setGoals(getItems(results[2].value));
      if (results[3].status === "fulfilled") setWorkSummary(results[3].value.data?.data?.summary || null);

      const failures = results
        .map((result, index) => (result.status === "rejected" ? ["Tasks", "Habits", "Goals", "Work hours"][index] : null))
        .filter(Boolean);
      if (failures.length) setError(`The analytics feed could not load ${failures.join(", ")}.`);
      setLoading(false);
    }

    loadData();
  }, []);

  const stats = useMemo(() => {
    const completedTasks = tasks.filter((task) => task.status === "completed").length;
    const openTasks = tasks.filter((task) => task.status !== "completed").length;
    const activeHabits = habits.filter((habit) => habit.status === "active").length;
    const activeGoals = goals.filter((goal) => goal.status === "active").length;
    const completionRate = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;
    return { completedTasks, openTasks, activeHabits, activeGoals, completionRate };
  }, [goals, habits, tasks]);


    const allActivity = [...tasks, ...habits, ...goals];
  const activity = buildActivity(allActivity);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-background/70 p-6 shadow-sm">
        <p className="text-sm text-muted-foreground">Performance snapshot</p>
        <h1 className="text-3xl font-semibold">See what is working and where your energy is going</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          This view turns your routine into clear signals: completion, consistency, and momentum.
        </p>
      </div>

      {error ? <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div> : null}

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completion rate</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{loading ? "..." : `${stats.completionRate}%`}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Open tasks</CardTitle>
            <Target className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{loading ? "..." : stats.openTasks}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active habits</CardTitle>
            <Flame className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{loading ? "..." : stats.activeHabits}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active goals</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{loading ? "..." : stats.activeGoals}</div>
          </CardContent>
        </Card>
      </div>

      <ActivityHeatmap items={allActivity} title="actions" />

      <Card>
        <CardHeader><CardTitle>Weekly work hours</CardTitle></CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div><p className="text-sm text-muted-foreground">Planned</p><p className="text-2xl font-semibold">{workSummary ? `${(workSummary.plannedMinutes / 60).toFixed(1)}h` : "..."}</p></div>
          <div><p className="text-sm text-muted-foreground">Logged actual</p><p className="text-2xl font-semibold">{workSummary ? `${(workSummary.loggedMinutes / 60).toFixed(1)}h` : "..."}</p></div>
          <div><p className="text-sm text-muted-foreground">Completed task work</p><p className="text-2xl font-semibold">{workSummary ? workSummary.completedTasks : "..."}</p></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-orange-500" /> Progress overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Task completion rate</span>
              <span>{stats.completionRate}%</span>
            </div>
            <Progress value={stats.completionRate} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border bg-muted/30 p-4">
              <p className="font-medium text-foreground">Consistency</p>
              <p className="mt-1 text-sm text-muted-foreground">You are tracking {stats.activeHabits} active habits and {stats.activeGoals} active goals.</p>
            </div>
            <div className="rounded-lg border bg-muted/30 p-4">
              <p className="font-medium text-foreground">Execution</p>
              <p className="mt-1 text-sm text-muted-foreground">{stats.completedTasks} tasks completed and {stats.openTasks} still waiting to be done.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
