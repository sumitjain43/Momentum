"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, CheckCircle2, CheckSquare, Plus, RefreshCw, Trash2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ActivityHistory } from "@/components/activity/activity-widgets";

const emptyForm = {
  task: { title: "", priority: "medium", deadline: "" },
  habit: { title: "", type: "daily", target: 1 },
  goal: { title: "", priority: "medium", deadline: "", progress: 0 },
};

function getItems(response) {
  return response.data?.data?.items || [];
}

function messageFor(error, fallback) {
  return error?.message || fallback;
}

function formatDate(value) {
  if (!value) return "No date";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

export function TaskPage() {
  const [tasks, setTasks] = useState([]);
  const [forms, setForms] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");

  const { activeTasks, completedTasks } = useMemo(() => {
    const active = tasks.filter((task) => task.status !== "completed");
    const completed = tasks.filter((task) => task.status === "completed");
    return { activeTasks: active, completedTasks: completed };
  }, [tasks]);

  const stats = useMemo(() => {
    const completionRate = tasks.length
      ? Math.round((completedTasks.length / tasks.length) * 100)
      : 0;
    const urgentTasks = activeTasks.filter((task) => task.priority === "urgent").length;
    return { completionRate, urgentTasks };
  }, [activeTasks, completedTasks, tasks]);

  async function loadDashboard() {
    setError("");
    setLoading(true);
    try {
      const response = await apiClient.get("/tasks", { params: { limit: 50 } });
      setTasks(getItems(response));
    } catch (loadError) {
      setError(`Tasks could not be loaded: ${messageFor(loadError, "Request failed.")}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  function updateForm(type, field, value) {
    setForms((current) => ({
      ...current,
      [type]: { ...current[type], [field]: value },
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
      setError(
        `${type} could not be saved: ${messageFor(saveError, "Request failed.")}`,
      );
    } finally {
      setSaving("");
    }
  }

  async function createTask(event) {
    event.preventDefault();
    const { title, priority, deadline } = forms.task;
    await createItem("task", "/tasks", {
      title,
      priority,
      deadline: deadline || null,
    });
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
          <p className="text-sm text-muted-foreground">Your personal workspace</p>
          <h1 className="text-3xl font-semibold">Your tasks</h1>
          <p className="mt-1 text-sm text-muted-foreground">Keep the next useful step clear, and make progress at your own pace.</p>
        </div>
        <Button variant="outline" onClick={loadDashboard} disabled={loading}>
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {error ? (
        <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
        {[
          [
            "Open Tasks",
            activeTasks.length,
            CheckSquare,
          ],
          ["Completed Tasks", completedTasks.length, CalendarCheck],
        ].map(([label, value, Icon]) => (
          <Card key={label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {label}
              </CardTitle>
              <Icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold">
                {loading ? "..." : value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card id="tasks" className="overflow-hidden">
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle>Active Tasks</CardTitle>
              <div className="grid grid-cols-2 gap-2 text-sm sm:w-auto sm:min-w-[260px]">
                <div className="rounded-md border bg-muted/30 px-3 py-2">
                  <p className="text-xs text-muted-foreground">Done rate</p>
                  <p className="font-semibold">{loading ? "..." : `${stats.completionRate}%`}</p>
                </div>
                <div className="rounded-md border bg-muted/30 px-3 py-2">
                  <p className="text-xs text-muted-foreground">Urgent</p>
                  <p className="font-semibold">{loading ? "..." : stats.urgentTasks}</p>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <form className="grid gap-3" onSubmit={createTask}>
              <Input
                value={forms.task.title}
                onChange={(event) =>
                  updateForm("task", "title", event.target.value)
                }
                placeholder="New task"
                aria-label="New task title"
                required
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  className="h-10 rounded-md border bg-background px-3 text-sm"
                  aria-label="Task priority"
                  value={forms.task.priority}
                  onChange={(event) =>
                    updateForm("task", "priority", event.target.value)
                  }
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
                <Input
                  type="date"
                  aria-label="Task deadline"
                  value={forms.task.deadline}
                  onChange={(event) =>
                    updateForm("task", "deadline", event.target.value)
                  }
                />
              </div>
              <Button type="submit" disabled={saving === "task"}>
                <Plus className="h-4 w-4" /> Add task
              </Button>
            </form>
            <div className="space-y-3">
              {activeTasks.length ? (
                activeTasks.map((task) => (
                  <div key={task._id} className="grid gap-3 rounded-md border p-3 sm:grid-cols-[1fr_auto] sm:items-center">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium">{task.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(task.deadline)} · {task.priority}
                        </p>
                      </div>
                      <Badge
                        tone={task.status === "completed" ? "success" : "muted"}
                      >
                        {task.status}
                      </Badge>
                    </div>
                    <div className="flex gap-2 sm:justify-end">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          updateItem(`/tasks/${task._id}`, {
                            status:
                              task.status === "completed"
                                ? "todo"
                                : "completed",
                            completionPercentage:
                              task.status === "completed" ? 0 : 100,
                          })
                        }
                      >
                        {task.status === "completed" ? "Reopen" : "Complete"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteItem(`/tasks/${task._id}`)}
                        aria-label="Delete task"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-md border border-dashed bg-muted/30 p-4 text-sm text-muted-foreground">
                  {loading ? "Loading tasks..." : "No active tasks. Completed work is waiting in history."}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        <Card className="self-start overflow-hidden">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                History
              </CardTitle>
              <Badge tone="muted">{completedTasks.length} done</Badge>
            </div>
          </CardHeader>
          <CardContent className="max-h-[520px] overflow-y-auto pr-3">
            <ActivityHistory items={tasks} emptyText="No task history yet." />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
