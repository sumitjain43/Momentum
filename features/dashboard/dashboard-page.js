"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3, CheckSquare, Flame, Goal, Plus, RefreshCw, Target, Trophy, TrendingUp } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { SubscriptionStatusCard } from "@/components/subscription/subscription-status-card";
import { ActivityHeatmap, ActivityHistory, BadgeShowcase, buildActivity } from "@/components/activity/activity-widgets";
import { MomentumCompass } from "@/components/dashboard/momentum-compass";

function getItems(response) {
  return response.data?.data?.items || [];
}

function messageFor(error, fallback) {
  return error?.message || fallback;
}

function parseDate(item) {
  return new Date(item.completedAt || item.updatedAt || item.createdAt || item.deadline || item.startDate || Date.now());
}

function clampScore(value) {
  return Math.max(0, Math.min(100, value));
}

function calculateMomentumScore({ completionRate, activeHabits, activeGoals, activity }) {
  const completionScore = completionRate;
  const habitScore = clampScore(activeHabits * 15);
  const goalScore = clampScore(activeGoals * 20);
  const streakScore = clampScore(activity.currentStreak * 4.5);
  const consistencyScore = clampScore((activity.activeDays / 21) * 100);
  const score = Math.round(
    completionScore * 0.4 +
      consistencyScore * 0.25 +
      streakScore * 0.2 +
      habitScore * 0.1 +
      goalScore * 0.05
  );

  const label = score >= 80 ? "Excellent" : score >= 60 ? "Strong" : score >= 40 ? "Building" : "Needs care";
  return { score, label };
}

export function DashboardPage() {
  const [tasks, setTasks] = useState([]);
  const [habits, setHabits] = useState([]);
  const [goals, setGoals] = useState([]);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const stats = useMemo(() => {
    const completedTasks = tasks.filter((task) => task.status === "completed").length;
    const openTasks = tasks.filter((task) => task.status !== "completed").length;
    const activeHabits = habits.filter((habit) => habit.status === "active").length;
    const activeGoals = goals.filter((goal) => goal.status === "active").length;
    const completionRate = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;
    const allActivity = [...tasks, ...habits, ...goals];
    const activity = buildActivity(allActivity);
    const momentum = calculateMomentumScore({ completionRate, activeHabits, activeGoals, activity });

    return {
      completedTasks,
      openTasks,
      activeHabits,
      activeGoals,
      completionRate,
      momentumScore: momentum.score,
      momentumLabel: momentum.label,
      currentStreak: activity.currentStreak,
      activeDays: activity.activeDays
    };
  }, [goals, habits, tasks]);

  const weeklyMomentum = useMemo(() => {
    const data = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));
      const key = date.toISOString().slice(0, 10);
      const count = [...tasks, ...habits, ...goals].filter((item) => parseDate(item).toISOString().slice(0, 10) === key).length;

      return {
        day: date.toLocaleDateString("en", { weekday: "short" }),
        count
      };
    });

    return data;
  }, [goals, habits, tasks]);

  const upcomingTasks = useMemo(() => {
    return tasks.filter((task) => task.status !== "completed").sort((a, b) => parseDate(a) - parseDate(b)).slice(0, 4);
  }, [tasks]);

  async function loadDashboard() {
    setError("");
    setLoading(true);
    const results = await Promise.allSettled([
      apiClient.get("/tasks", { params: { limit: 50 } }),
      apiClient.get("/habits", { params: { limit: 50 } }),
      apiClient.get("/goals", { params: { limit: 50 } }),
      apiClient.get("/badges", { params: { limit: 20 } })
    ]);

    if (results[0].status === "fulfilled") setTasks(getItems(results[0].value));
    if (results[1].status === "fulfilled") setHabits(getItems(results[1].value));
    if (results[2].status === "fulfilled") setGoals(getItems(results[2].value));
    if (results[3].status === "fulfilled") setBadges(getItems(results[3].value));

    const failures = results
      .map((result, index) => (result.status === "rejected" ? `${["Tasks", "Habits", "Goals", "Badges"][index]}: ${messageFor(result.reason, "Could not load.")}` : null))
      .filter(Boolean);
    if (failures.length) setError(failures.join(" "));
    setLoading(false);
  }

  const allActivity = useMemo(() => [...tasks, ...habits, ...goals], [goals, habits, tasks]);
  const activity = useMemo(() => buildActivity(allActivity), [allActivity]);

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <div className="app-dashboard space-y-6">
      <section className="app-dashboard-welcome">
        <div>
          <p className="app-dashboard-eyebrow"><span /> YOUR SPACE · TODAY</p>
          <h1>A little progress<br /><em>adds up.</em></h1>
          <p className="app-dashboard-subtitle">A clear view of what you&apos;re working on, what&apos;s becoming a habit, and how far you&apos;ve come.</p>
        </div>
        <div className="app-dashboard-actions">
          <Button asChild={Link} href="/task" variant="outline" className="app-secondary-action">
            <Plus size={15} /> Add a task
          </Button>
          <Button variant="ghost" className="app-refresh-action" onClick={loadDashboard} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4${loading ? " animate-spin" : ""}`} /> Refresh
          </Button>
        </div>
        <div className="app-welcome-art" aria-hidden="true">
          <span className="app-welcome-sun" />
          <span className="app-welcome-hill app-welcome-hill-back" />
          <span className="app-welcome-hill app-welcome-hill-front" />
          <span className="app-welcome-path" />
          <span className="app-welcome-marker app-welcome-marker-one" />
          <span className="app-welcome-marker app-welcome-marker-two" />
          <span className="app-welcome-marker app-welcome-marker-three" />
        </div>
      </section>

      {error ? <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div> : null}

      <MomentumCompass tasks={tasks} habits={habits} goals={goals} streak={stats.currentStreak} />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="app-stat-card app-stat-card-featured md:col-span-2 xl:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="app-stat-label">Momentum score</CardTitle>
            <span className="app-stat-icon"><TrendingUp className="h-4 w-4" /></span>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="app-stat-value">{loading ? "..." : `${stats.momentumScore}`}<small>/100</small></div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{stats.momentumLabel}</span>
              <span>{stats.currentStreak} day streak</span>
            </div>
            <Progress value={stats.momentumScore} className="app-momentum-progress" />
          </CardContent>
        </Card>
        {[
          ["Open tasks", stats.openTasks, CheckSquare, "Tasks waiting in your list"],
          ["Active habits", stats.activeHabits, Flame, "Routines you are building"],
          ["Active goals", stats.activeGoals, Goal, "Things you are moving toward"]
        ].map(([label, value, Icon, description]) => (
          <Card key={label} className="app-stat-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="app-stat-label">{label}</CardTitle>
              <span className="app-stat-icon"><Icon className="h-4 w-4" /></span>
            </CardHeader>
            <CardContent className="app-stat-card-content">
              <div className="app-stat-value">{loading ? "..." : value}</div>
              <p>{description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="app-panel-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" /> Your activity this week
              </CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">Notice the little things you&apos;ve been showing up for.</p>
            </div>
            <div className="app-score-pill">
              <span /> {stats.momentumScore} momentum
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyMomentum}>
                  <defs>
                    <linearGradient id="momentumFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#64896d" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#64896d" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "12px", color: "hsl(var(--foreground))" }} />
                  <Area type="monotone" dataKey="count" stroke="#64896d" fill="url(#momentumFill)" strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="app-panel-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" /> Next on your list
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingTasks.length ? upcomingTasks.map((task) => (
              <div key={task._id || task.title} className="app-task-preview">
                <span className="app-task-preview-check"><CheckSquare size={14} /></span>
                <div><p>{task.title}</p><small>{task.description || "One thing at a time."}</small></div>
              </div>
            )) : <p className="text-sm text-muted-foreground">You are all caught up. Enjoy the calm.</p>}
            <Link href="/task" className="app-inline-link">
              See all tasks <ArrowRight className="h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      </div>

      <ActivityHeatmap items={allActivity} title="moments" />

      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="app-panel-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" /> The good you&apos;ve done
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="app-progress-summary">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Completion rate</span>
                <span className="text-sm font-semibold">{stats.completionRate}%</span>
              </div>
              <Progress value={stats.completionRate} className="mt-3" />
            </div>
            <div className="app-progress-summary">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Consistency streak</span>
                <span className="text-sm font-semibold">{stats.currentStreak} days</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">A reminder that consistency is made of small, repeatable steps.</p>
            </div>
          </CardContent>
        </Card>
        <div className="space-y-4">
          <BadgeShowcase badges={badges} activity={activity} items={allActivity} />
          <Card className="app-panel-card">
            <CardHeader><CardTitle>Recent moments</CardTitle></CardHeader>
            <CardContent><ActivityHistory items={allActivity} emptyText="Your recent activity will show up here." /></CardContent>
          </Card>
        </div>
      </div>

      <SubscriptionStatusCard />
    </div>
  );
}
