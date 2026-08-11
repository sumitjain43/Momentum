"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3, CalendarCheck, CheckSquare, Flame, Goal, RefreshCw, Sparkles, Target, Trophy, TrendingUp } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { SubscriptionStatusCard } from "@/components/subscription/subscription-status-card";
import { ActivityHeatmap, ActivityHistory, BadgeShowcase, buildActivity } from "@/components/activity/activity-widgets";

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
    <div className="w-full h-full space-y-6">
      <div className="overflow-hidden rounded-2xl border bg-gradient-to-br from-orange-500/15 via-background to-background p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-orange-600 dark:text-orange-400">
              <Sparkles className="h-4 w-4" />
              Productive week ahead
            </div>
            <h1 className="text-3xl font-semibold tracking-tight">Your productivity hub is finally feeling like a product.</h1>
            <p className="mt-2 text-sm text-muted-foreground">Track momentum, spot trends, and keep your next moves clear without opening a dozen pages.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={loadDashboard} disabled={loading}>
              <RefreshCw className="mr-2 h-4 w-4" /> Refresh
            </Button>
          </div>
        </div>
      </div>

      {error ? <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div> : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="border-none shadow-sm md:col-span-2 xl:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Momentum score</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-2xl font-semibold">{loading ? "..." : `${stats.momentumScore}/100`}</div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{stats.momentumLabel}</span>
              <span>{stats.currentStreak} day streak</span>
            </div>
            <Progress value={stats.momentumScore} />
          </CardContent>
        </Card>
        {[
          ["Open tasks", stats.openTasks, CheckSquare],
          ["Active habits", stats.activeHabits, Flame],
          ["Active goals", stats.activeGoals, Goal]
        ].map(([label, value, Icon]) => (
          <Card key={label} className="border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
              <Icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold">{loading ? "..." : value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-orange-500" /> Weekly momentum
              </CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">A sharper picture of your consistency over the last 7 days.</p>
            </div>
            <div className="rounded-full border bg-orange-500/10 px-3 py-1 text-sm font-medium text-orange-700 dark:text-orange-300">
              {stats.momentumScore}/100 momentum
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyMomentum}>
                  <defs>
                    <linearGradient id="momentumFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0.04} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="count" stroke="#f97316" fill="url(#momentumFill)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-orange-500" /> Plan for today
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingTasks.length ? upcomingTasks.map((task) => (
              <div key={task._id || task.title} className="rounded-lg border bg-muted/30 p-3">
                <p className="font-medium">{task.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{task.description || "Keep the momentum going."}</p>
              </div>
            )) : <p className="text-sm text-muted-foreground">You are all caught up. Enjoy the calm.</p>}
            <Link href="/task" className="inline-flex items-center text-sm font-medium text-orange-600 hover:underline">
              Review your task list <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      </div>

      

      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-orange-500" /> Wins this week
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border bg-muted/30 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Completion rate</span>
                <span className="text-sm font-semibold">{stats.completionRate}%</span>
              </div>
              <Progress value={stats.completionRate} className="mt-3" />
            </div>
            <div className="rounded-lg border bg-muted/30 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Consistency streak</span>
                <span className="text-sm font-semibold">{stats.currentStreak} days</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">Your momentum is based on completion rate, active days, and streak health.</p>
            </div>
          </CardContent>
        </Card>

        <BadgeShowcase badges={badges} activity={activity} items={allActivity} />
      </div>

      <SubscriptionStatusCard />
    </div>
  );
}
