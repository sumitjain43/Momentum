"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, Flame, Plus, RefreshCw, Trash2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ActivityHistory } from "@/components/activity/activity-widgets";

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

export function HabitPage() {
  const [habits, setHabits] = useState([]);
  const [forms, setForms] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");

  const { activeHabits, pausedHabits } = useMemo(() => {
    const active = habits.filter((habit) => habit.status === "active");
    const paused = habits.filter((habit) => habit.status !== "active");
    return { activeHabits: active, pausedHabits: paused };
  }, [habits]);

  const stats = useMemo(() => {
    const dailyHabits = activeHabits.filter((habit) => habit.type === "daily").length;
    const totalTargets = activeHabits.reduce((sum, habit) => sum + (Number(habit.target) || 0), 0);
    return { dailyHabits, totalTargets };
  }, [activeHabits]);

  async function loadDashboard() {
    setError("");
    setLoading(true);
    const results = await Promise.allSettled([
      apiClient.get("/habits", { params: { limit: 50 } })
    ]);

    if (results[0].status === "fulfilled") setHabits(getItems(results[0].value));

    const failures = results
      .map((result, index) => (result.status === "rejected" ? `${["Habits"][index]}: ${messageFor(result.reason, "Could not load.")}` : null))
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

  async function createHabit(event) {
    event.preventDefault();
    const { title, type, target } = forms.habit;
    await createItem("habit", "/habits", { title, type, target: Number(target) || 1 });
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
        
          ["Active Habits", activeHabits.length, Flame]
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


      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">

        <Card id="habits" className="overflow-hidden">
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>Active Habits</CardTitle>
              <div className="grid grid-cols-2 gap-2 text-sm sm:w-auto sm:min-w-[260px]">
                <div className="rounded-md border bg-muted/30 px-3 py-2">
                  <p className="text-xs text-muted-foreground">Daily</p>
                  <p className="font-semibold">{loading ? "..." : stats.dailyHabits}</p>
                </div>
                <div className="rounded-md border bg-muted/30 px-3 py-2">
                  <p className="text-xs text-muted-foreground">Targets</p>
                  <p className="font-semibold">{loading ? "..." : stats.totalTargets}</p>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <form className="grid gap-3" onSubmit={createHabit}>
              <Input value={forms.habit.title} onChange={(event) => updateForm("habit", "title", event.target.value)} placeholder="New habit" required />
              <div className="grid gap-3 sm:grid-cols-2">
                <select className="h-10 rounded-md border bg-background px-3 text-sm" value={forms.habit.type} onChange={(event) => updateForm("habit", "type", event.target.value)}>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
                <Input type="number" min="1" value={forms.habit.target} onChange={(event) => updateForm("habit", "target", event.target.value)} />
              </div>
              <Button type="submit" disabled={saving === "habit"}><Plus className="h-4 w-4" /> Add habit</Button>
            </form>
            <div className="space-y-3  ">
              {activeHabits.length ? activeHabits.map((habit) => (
                <div key={habit._id} className="grid gap-3 rounded-md border p-3 sm:grid-cols-[1fr_auto] sm:items-center">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{habit.title}</p>
                      <p className="text-xs text-muted-foreground">{habit.type} · target {habit.target} {habit.unit}</p>
                    </div>
                    <Badge tone={habit.status === "active" ? "success" : "muted"}>{habit.status}</Badge>
                  </div>
                  <div className="flex gap-2 sm:justify-end">
                    <Button size="sm" variant="secondary" onClick={() => updateItem(`/habits/${habit._id}`, { status: habit.status === "active" ? "paused" : "active" })}>
                      {habit.status === "active" ? "Pause" : "Activate"}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => deleteItem(`/habits/${habit._id}`)} aria-label="Delete habit">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )) : (
                <div className="rounded-md border border-dashed bg-muted/30 p-4 text-sm text-muted-foreground">
                  {loading ? "Loading habits..." : "No active habits. Paused habits are waiting in history."}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        <Card className="self-start overflow-hidden">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                History
              </CardTitle>
              <Badge tone="muted">{pausedHabits.length} paused</Badge>
            </div>
          </CardHeader>
          <CardContent className="max-h-[520px] overflow-y-auto pr-3">
            <ActivityHistory items={habits} emptyText="No habit history yet." />
          </CardContent>
        </Card>

      </div>

    </div>
  );
}
