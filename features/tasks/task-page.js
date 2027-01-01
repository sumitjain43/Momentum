"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, CheckCircle2, CheckSquare, Clock3, Plus, RefreshCw, Trash2 } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Textarea } from "@/components/ui/input";
import { ActivityHistory } from "@/components/activity/activity-widgets";

const emptyForm = {
  task: { title: "", description: "", priority: "medium", deadline: "", plannedHours: "1", project: "", goal: "" },
  habit: { title: "", type: "daily", target: 1 },
  goal: { title: "", priority: "medium", deadline: "", progress: 0 },
  project: { name: "", description: "", status: "planned" },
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
  const [weeklySummary, setWeeklySummary] = useState(null);
  const [actualHours, setActualHours] = useState({});
  const [timeMinutes, setTimeMinutes] = useState({});
  const [projects, setProjects] = useState([]);
  const [goals, setGoals] = useState([]);
  const [capacityProfile, setCapacityProfile] = useState(null);
  const [capacityHours, setCapacityHours] = useState("40");
  const [bufferPercent, setBufferPercent] = useState("20");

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
      const [response, workResponse, projectResponse, goalResponse, capacityResponse] = await Promise.all([
        apiClient.get("/tasks", { params: { limit: 50 } }),
        apiClient.get("/analytics/work-hours"),
        apiClient.get("/projects", { params: { limit: 100 } }),
        apiClient.get("/goals", { params: { limit: 100, pending: "true" } }),
        apiClient.get("/capacity")
      ]);
      setTasks(getItems(response));
      setWeeklySummary(workResponse.data?.data?.summary || null);
      setProjects(getItems(projectResponse));
      setGoals(getItems(goalResponse));
      const profile = capacityResponse.data?.data?.profile || null;
      setCapacityProfile(profile);
      if (profile) {
        setCapacityHours(String(Math.round((profile.weeklyCapacityMinutes || 0) / 60)));
        setBufferPercent(String(profile.bufferPercent ?? 20));
      }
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
    const { title, description, priority, deadline, plannedHours, project, goal } = forms.task;
    await createItem("task", "/tasks", {
      title,
      description,
      priority,
      deadline: deadline || null,
      estimatedDuration: Number(plannedHours) * 60,
      project: project || null,
      goal: goal || null,
    });
  }

  async function createProject(event) {
    event.preventDefault();
    await createItem("project", "/projects", forms.project);
  }

  async function saveCapacity(event) {
    event.preventDefault();
    setSaving("capacity");
    try {
      const response = await apiClient.patch("/capacity", { weeklyCapacityMinutes: Number(capacityHours) * 60, bufferPercent: Number(bufferPercent) });
      setCapacityProfile(response.data?.data?.profile || null);
      setError("");
    } catch (saveError) {
      setError(`Capacity could not be saved: ${messageFor(saveError, "Request failed.")}`);
    } finally {
      setSaving("");
    }
  }

  async function logTime(taskId) {
    const minutes = Number(timeMinutes[taskId] || 0);
    if (!minutes) return;
    setSaving(`time:${taskId}`);
    try {
      await apiClient.post(`/tasks/${taskId}/time-entries`, { minutes, note: "Manual task time log" });
      setTimeMinutes((current) => ({ ...current, [taskId]: "" }));
      await loadDashboard();
    } catch (logError) {
      setError(`Time could not be logged: ${messageFor(logError, "Request failed.")}`);
    } finally {
      setSaving("");
    }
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
          <p className="mt-1 text-sm text-muted-foreground">Add the task context and planned effort, then compare planned versus actual work each week.</p>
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

      <Card>
        <CardHeader><CardTitle>This week&apos;s work</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <div><p className="text-xs text-muted-foreground">Planned</p><p className="text-2xl font-semibold">{weeklySummary ? `${(weeklySummary.plannedMinutes / 60).toFixed(1)}h` : "..."}</p></div>
          <div><p className="text-xs text-muted-foreground">Logged actual</p><p className="text-2xl font-semibold">{weeklySummary ? `${(weeklySummary.loggedMinutes / 60).toFixed(1)}h` : "..."}</p></div>
          <div><p className="text-xs text-muted-foreground">Completed tasks</p><p className="text-2xl font-semibold">{weeklySummary ? weeklySummary.completedTasks : "..."}</p></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Weekly capacity and buffer</CardTitle></CardHeader>
        <CardContent>
          <form className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end" onSubmit={saveCapacity}>
            <label className="grid gap-1 text-sm"><span className="text-xs text-muted-foreground">Available hours/week</span><Input type="number" min="0" max="168" value={capacityHours} onChange={(event) => setCapacityHours(event.target.value)} aria-label="Weekly capacity hours" /></label>
            <label className="grid gap-1 text-sm"><span className="text-xs text-muted-foreground">Planning buffer %</span><Input type="number" min="0" max="90" value={bufferPercent} onChange={(event) => setBufferPercent(event.target.value)} aria-label="Planning buffer percentage" /></label>
            <Button type="submit" variant="outline" disabled={saving === "capacity"}>Save capacity</Button>
          </form>
          {capacityProfile ? <p className="mt-2 text-xs text-muted-foreground">Planner usable capacity: {Math.round((capacityProfile.weeklyCapacityMinutes * (1 - capacityProfile.bufferPercent / 100)) / 60)} hours after buffer.</p> : null}
        </CardContent>
      </Card>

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
              <Textarea
                value={forms.task.description}
                onChange={(event) => updateForm("task", "description", event.target.value)}
                placeholder="What needs to be done? Add context, checklist, links, or expected outcome."
                aria-label="Task description"
                maxLength={2000}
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
                <select
                  className="h-10 rounded-md border bg-background px-3 text-sm"
                  aria-label="Planned task hours"
                  value={forms.task.plannedHours}
                  onChange={(event) => updateForm("task", "plannedHours", event.target.value)}
                  required
                >
                  {Array.from({ length: 10 }, (_, index) => index + 1).map((hours) => <option key={hours} value={hours}>{hours} {hours === 1 ? "hour" : "hours"}</option>)}
                </select>
                <select className="h-10 rounded-md border bg-background px-3 text-sm" aria-label="Task project" value={forms.task.project} onChange={(event) => updateForm("task", "project", event.target.value)}>
                  <option value="">No project</option>
                  {projects.map((project) => <option key={project._id} value={project._id}>{project.name}</option>)}
                </select>
                <select className="h-10 rounded-md border bg-background px-3 text-sm" aria-label="Task goal" value={forms.task.goal} onChange={(event) => updateForm("task", "goal", event.target.value)}>
                  <option value="">No goal</option>
                  {goals.map((goal) => <option key={goal._id} value={goal._id}>{goal.title}</option>)}
                </select>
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
                          {formatDate(task.deadline)} · {task.priority} · {((task.estimatedDuration || 0) / 60).toFixed(1)}h planned
                          </p>
                        {task.description ? <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{task.description}</p> : null}
                      </div>
                      <Badge
                        tone={task.status === "completed" ? "success" : "muted"}
                      >
                        {task.status}
                      </Badge>
                    </div>
                    <div className="flex gap-2 sm:justify-end">
                      <select className="h-9 rounded-md border bg-background px-2 text-xs" aria-label={`Minutes to log for ${task.title}`} value={timeMinutes[task._id] || ""} onChange={(event) => setTimeMinutes((current) => ({ ...current, [task._id]: event.target.value }))}>
                        <option value="">Log time</option>
                        {[15, 30, 60, 90, 120].map((minutes) => <option key={minutes} value={minutes}>{minutes}m</option>)}
                      </select>
                      <Button size="sm" variant="outline" onClick={() => logTime(task._id)} disabled={!timeMinutes[task._id] || saving === `time:${task._id}`} aria-label={`Log time for ${task.title}`}><Clock3 className="h-4 w-4" /></Button>
                      <select
                        className="h-9 rounded-md border bg-background px-2 text-xs"
                        aria-label={`Actual hours for ${task.title}`}
                        value={actualHours[task._id] || ""}
                        onChange={(event) => setActualHours((current) => ({ ...current, [task._id]: event.target.value }))}
                      >
                        <option value="">Actual hours</option>
                        {Array.from({ length: 10 }, (_, index) => index + 1).map((hours) => <option key={hours} value={hours}>{hours}h</option>)}
                      </select>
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
                            actualDuration: task.status === "completed" ? null : (actualHours[task._id] ? Number(actualHours[task._id]) * 60 : null)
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

      <Card>
        <CardHeader><CardTitle>Personal projects</CardTitle></CardHeader>
        <CardContent>
          <form className="grid gap-3 sm:grid-cols-[1fr_2fr_auto]" onSubmit={createProject}>
            <Input value={forms.project.name} onChange={(event) => updateForm("project", "name", event.target.value)} placeholder="New project" aria-label="New project name" required />
            <Input value={forms.project.description} onChange={(event) => updateForm("project", "description", event.target.value)} placeholder="Outcome or context" aria-label="Project description" />
            <Button type="submit" disabled={saving === "project"}><Plus className="h-4 w-4" /> Add project</Button>
          </form>
          {projects.length ? <div className="mt-3 flex flex-wrap gap-2">{projects.map((project) => <Badge key={project._id} tone="muted">{project.name}</Badge>)}</div> : null}
        </CardContent>
      </Card>
    </div>
  );
}
