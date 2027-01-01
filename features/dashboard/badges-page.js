"use client";

import { useEffect, useMemo, useState } from "react";
import { Award, Medal, Sparkles, Trophy } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildActivity } from "@/components/activity/activity-widgets";

function getItems(response) {
  return response.data?.data?.items || [];
}

export function BadgesPage() {
  const [tasks, setTasks] = useState([]);
  const [habits, setHabits] = useState([]);
  const [goals, setGoals] = useState([]);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError("");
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
        .map((result, index) => (result.status === "rejected" ? ["Tasks", "Habits", "Goals", "Badges"][index] : null))
        .filter(Boolean);
      if (failures.length) setError(`Some badge data did not load: ${failures.join(", ")}.`);
      setLoading(false);
    }

    loadData();
  }, []);

  const activity = useMemo(() => buildActivity([...tasks, ...habits, ...goals]), [goals, habits, tasks]);

  const earnedBadges = useMemo(() => {
    const entries = [
      { key: "first-task", name: "First Task", description: "Add your first task to start building momentum.", earned: tasks.length > 0 },
      { key: "first-habit", name: "First Habit", description: "Create a habit and keep it alive.", earned: habits.length > 0 },
      { key: "first-goal", name: "First Goal", description: "Define a goal worth chasing.", earned: goals.length > 0 },
      { key: "streak", name: "Consistency Streak", description: "Stay active for at least 5 days in a row.", earned: activity.currentStreak >= 5 },
      { key: "milestone", name: "Milestone Maker", description: "Reach a 50-day activity streak.", earned: activity.maxStreak >= 50 },
      { key: "monthly", name: "Monthly Focus", description: "Stay active month after month.", earned: activity.activeDays >= 30 },
      ...badges.map((badge) => ({ ...badge, earned: true }))
    ];

    return entries.filter((item) => item.earned);
  }, [activity.activeDays, activity.currentStreak, activity.maxStreak, badges, goals.length, habits.length, tasks.length]);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-background/70 p-6 shadow-sm">
        <p className="text-sm text-muted-foreground">Recognition layer</p>
        <h1 className="text-3xl font-semibold">Your wins deserve a visible home</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Celebrate progress with a polished rewards view that highlights your streaks, milestones, and achievements.
        </p>
      </div>

      {error ? <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div> : null}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-orange-500" /> Earned badges
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? <p className="text-sm text-muted-foreground">Loading achievements…</p> : null}
          {!loading && !earnedBadges.length ? (
            <div className="rounded-lg border border-dashed bg-muted/30 p-4 text-sm text-muted-foreground">
              Start logging tasks, habits, and goals to unlock your first badge.
            </div>
          ) : null}
          {!loading && earnedBadges.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {earnedBadges.map((badge) => {
                const Icon = badge.icon || (badge.key === "milestone" ? Trophy : badge.key === "streak" || badge.key === "monthly" ? Sparkles : Medal);
                return (
                  <div key={badge.key || badge._id} className="rounded-lg border border-orange-500/30 bg-orange-500/10 p-4">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-orange-500/30 bg-background text-orange-500">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{badge.name}</p>
                      <Badge tone="muted">Unlocked</Badge>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{badge.description}</p>
                  </div>
                );
              })}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
