"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, CheckSquare, Flame, Goal, Plus, RefreshCw, Trash2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { SubscriptionStatusCard } from "@/components/subscription/subscription-status-card";

const emptyForm = {
  task: { title: "", priority: "medium", deadline: "" },
  habit: { title: "", type: "daily", target: 1 },
  goal: { title: "", priority: "medium", deadline: "", progress: 0 }
};

function getItems(response) {
  return response.data?.data?.items || [];
}

function messageFor(error, fallback) {
  return error?.message || fallback;
}

function formatDate(value) {
  if (!value) return "No date";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(value));
}

export function GoalPage() {
  const [tasks, setTasks] = useState([]);
  const [habits, setHabits] = useState([]);
  const [goals, setGoals] = useState([]);
  const [forms, setForms] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");

  const stats = useMemo(() => {
    const completedTasks = tasks.filter((task) => task.status === "completed").length;
    const activeHabits = habits.filter((habit) => habit.status === "active").length;
    const activeGoals = goals.filter((goal) => goal.status === "active").length;
    const completionRate = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;
    return { completedTasks, activeHabits, activeGoals, completionRate };
  }, [goals, habits, tasks]);

  async function loadDashboard() {
    setError("");
    setLoading(true);
    const results = await Promise.allSettled([
      apiClient.get("/tasks", { params: { limit: 50 } }),
      apiClient.get("/habits", { params: { limit: 50 } }),
      apiClient.get("/goals", { params: { limit: 50 } })
    ]);

    if (results[0].status === "fulfilled") setTasks(getItems(results[0].value));
    if (results[1].status === "fulfilled") setHabits(getItems(results[1].value));
    if (results[2].status === "fulfilled") setGoals(getItems(results[2].value));

    const failures = results
      .map((result, index) => (result.status === "rejected" ? `${["Tasks", "Habits", "Goals"][index]}: ${messageFor(result.reason, "Could not load.")}` : null))
      .filter(Boolean);
    if (failures.length) setError(failures.join(" "));
    setLoading(false);
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  function updateForm(type, field, value) {
    setForms((current) => ({
      ...current,
      [type]: { ...current[type], [field]: value }
    }));
  }

  async function createItem(type, endpoint, payload) {
    setSaving(type);
    setError("");
    try {
      await apiClient.post(endpoint, payload);
      setForms((current) => ({ ...current, [type]: emptyForm[type] }));
      await loadDashboard();
    } catch (saveError) {
      setError(`${type} could not be saved: ${messageFor(saveError, "Request failed.")}`);
    } finally {
      setSaving("");
    }
  }

  async function createTask(event) {
    event.preventDefault();
    const { title, priority, deadline } = forms.task;
    await createItem("task", "/tasks", { title, priority, deadline: deadline || null });
  }

  async function createHabit(event) {
    event.preventDefault();
    const { title, type, target } = forms.habit;
    await createItem("habit", "/habits", { title, type, target: Number(target) || 1 });
  }

  async function createGoal(event) {
    event.preventDefault();
    const { title, priority, deadline, progress } = forms.goal;
    await createItem("goal", "/goals", { title, priority, deadline: deadline || null, progress: Number(progress) || 0 });
  }

  async function updateItem(endpoint, payload) {
    setError("");
    try {
      await apiClient.patch(endpoint, payload);
      await loadDashboard();
    } catch (updateError) {
      setError(updateError.message);
    }
  }

  async function deleteItem(endpoint) {
    setError("");
    try {
      await apiClient.delete(endpoint);
      await loadDashboard();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-muted-foreground">Welcome back</p>
          <h1 className="text-3xl font-semibold">Today's command center</h1>
        </div>
        <Button variant="outline" onClick={loadDashboard} disabled={loading}>
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {error ? <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div> : null}

      <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-1">
        {[
          ["Active Goals", stats.activeGoals, Goal]
        ].map(([label, value, Icon]) => (
          <Card key={label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
              <Icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent><div className="text-2xl font-semibold">{loading ? "..." : value}</div></CardContent>
          </Card>
        ))}
      </div>

     

      <div className="grid gap-4 lg:grid-cols-1">

        <Card id="goals">
          <CardHeader><CardTitle>Goals</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <form className="grid gap-3" onSubmit={createGoal}>
              <Input value={forms.goal.title} onChange={(event) => updateForm("goal", "title", event.target.value)} placeholder="New goal" required />
              <div className="grid gap-3 sm:grid-cols-2">
                <select className="h-10 rounded-md border bg-background px-3 text-sm" value={forms.goal.priority} onChange={(event) => updateForm("goal", "priority", event.target.value)}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
                <Input type="date" value={forms.goal.deadline} onChange={(event) => updateForm("goal", "deadline", event.target.value)} />
              </div>
              <Input type="number" min="0" max="100" value={forms.goal.progress} onChange={(event) => updateForm("goal", "progress", event.target.value)} placeholder="Progress" />
              <Button type="submit" disabled={saving === "goal"}><Plus className="h-4 w-4" /> Add goal</Button>
            </form>
            <div className="space-y-3">
              {goals.length ? goals.map((goal) => (
                <div key={goal._id} className="rounded-md border p-3">
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{goal.title}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(goal.deadline)} · {goal.priority}</p>
                    </div>
                    <Badge tone={goal.status === "completed" ? "success" : "muted"}>{goal.status}</Badge>
                  </div>
                  <Progress value={goal.progress} />
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => updateItem(`/goals/${goal._id}`, { progress: Math.min(100, (goal.progress || 0) + 10), status: (goal.progress || 0) + 10 >= 100 ? "completed" : goal.status })}>
                      +10%
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => deleteItem(`/goals/${goal._id}`)} aria-label="Delete goal">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )) : <p className="text-sm text-muted-foreground">{loading ? "Loading goals..." : "No goals yet."}</p>}
            </div>
          </CardContent>
        </Card>
      </div>

      
    </div>
  );
}
