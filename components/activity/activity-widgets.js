"use client";

import { Award, CalendarDays, CheckSquare, Flame, Goal, Medal, Sparkles, Trophy } from "lucide-react";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const dayMs = 86_400_000;
const monthFormat = new Intl.DateTimeFormat("en", { month: "short" });
const dateFormat = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });
const relativeFormat = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

function startOfDay(value = new Date()) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

function dateKey(value) {
  return startOfDay(value).toISOString().slice(0, 10);
}

function itemDate(item) {
  return item.completedAt || item.updatedAt || item.createdAt || item.deadline || item.startDate || new Date();
}

function itemType(item) {
  if (Object.prototype.hasOwnProperty.call(item, "completionPercentage")) return "Task";
  if (Object.prototype.hasOwnProperty.call(item, "target")) return "Habit";
  return "Goal";
}

function relativeDay(value) {
  const days = Math.round((startOfDay(value).getTime() - startOfDay().getTime()) / dayMs);
  return relativeFormat.format(days, "day");
}

export function buildActivity(items, days = 365) {
  const counts = new Map();
  const today = startOfDay();
  const firstDay = new Date(today.getTime() - (days - 1) * dayMs);

  items.forEach((item) => {
    const key = dateKey(itemDate(item));
    counts.set(key, (counts.get(key) || 0) + 1);
  });

  const daysData = Array.from({ length: days }, (_, index) => {
    const date = new Date(firstDay.getTime() + index * dayMs);
    const key = dateKey(date);
    return { key, date, count: counts.get(key) || 0 };
  });

  let currentStreak = 0;
  for (let offset = 0; offset < days; offset += 1) {
    const date = new Date(today.getTime() - offset * dayMs);
    if ((counts.get(dateKey(date)) || 0) === 0) break;
    currentStreak += 1;
  }

  let running = 0;
  let maxStreak = 0;
  daysData.forEach((day) => {
    running = day.count > 0 ? running + 1 : 0;
    maxStreak = Math.max(maxStreak, running);
  });

  return {
    days: daysData,
    total: daysData.reduce((sum, day) => sum + day.count, 0),
    activeDays: daysData.filter((day) => day.count > 0).length,
    currentStreak,
    maxStreak
  };
}

function colorForCount(count) {
  if (count >= 5) return "bg-orange-700";
  if (count >= 3) return "bg-orange-600";
  if (count >= 2) return "bg-orange-400";
  if (count >= 1) return "bg-orange-200 dark:bg-orange-300";
  return "bg-muted";
}

export function ActivityHeatmap({ items, title = "activity" }) {
  const activity = buildActivity(items, 274);
  const weeks = [];
  for (let index = 0; index < activity.days.length; index += 7) {
    weeks.push(activity.days.slice(index, index + 7));
  }
  const monthLabels = weeks
    .map((week, index) => ({ index, month: monthFormat.format(week[0].date) }))
    .filter((label, index, labels) => index === 0 || labels[index - 1].month !== label.month);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="h-5 w-5 text-orange-500" />
            {activity.total} {title} in the past 9 months
          </CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">Hover each day to see exactly what you added.</p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <Badge tone="muted">Active days: {activity.activeDays}</Badge>
          <Badge tone="muted">Max streak: {activity.maxStreak}</Badge>
          <Badge>Current: {activity.currentStreak}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto pb-2">
          <div className="relative min-w-[700px]">
            <div className="mb-2 grid h-5 text-xs text-muted-foreground" style={{ gridTemplateColumns: `repeat(${weeks.length}, 1fr)` }}>
              {monthLabels.map((label) => (
                <span key={`${label.month}-${label.index}`} style={{ gridColumnStart: label.index + 1 }}>{label.month}</span>
              ))}
            </div>
            <div className="grid grid-flow-col grid-rows-7 gap-1">
              {weeks.flatMap((week) =>
                week.map((day) => (
                  <div
                    key={day.key}
                    className={cn("h-3 w-3 rounded-[3px] ring-1 ring-border/60 transition hover:scale-125 hover:ring-orange-500", colorForCount(day.count))}
                    title={`${dateFormat.format(day.date)}: ${day.count} item${day.count === 1 ? "" : "s"} added`}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function ActivityHistory({ items, emptyText = "No history yet." }) {
  const history = [...items].sort((a, b) => new Date(itemDate(b)).getTime() - new Date(itemDate(a)).getTime()).slice(0, 12);

  return (
    <div className="space-y-2">
      {history.length ? history.map((item, index) => (
        <div key={`${item._id}-${index}`} className="grid gap-3 rounded-md border bg-card p-3 text-sm sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="min-w-0">
            <p className="truncate font-medium">{item.title}</p>
            <p className="text-xs text-muted-foreground">{itemType(item)} · {item.status || "active"} · {dateFormat.format(new Date(itemDate(item)))}</p>
          </div>
          <span className="text-muted-foreground">{relativeDay(itemDate(item))}</span>
        </div>
      )) : <p className="text-sm text-muted-foreground">{emptyText}</p>}
    </div>
  );
}

function activeMonthStreak(items) {
  const months = new Set(items.map((item) => itemDate(item).slice ? itemDate(item).slice(0, 7) : dateKey(itemDate(item)).slice(0, 7)));
  const cursor = new Date();
  cursor.setDate(1);
  cursor.setHours(0, 0, 0, 0);

  let streak = 0;
  while (months.has(cursor.toISOString().slice(0, 7))) {
    streak += 1;
    cursor.setMonth(cursor.getMonth() - 1);
  }
  return streak;
}

function earnedBadgeList(items, activity, badges = []) {
  const taskCount = items.filter((item) => itemType(item) === "Task").length;
  const habitCount = items.filter((item) => itemType(item) === "Habit").length;
  const goalCount = items.filter((item) => itemType(item) === "Goal").length;
  const monthStreak = activeMonthStreak(items);
  const year = new Date().getFullYear();
  const activeMonthsThisYear = new Set(
    items
      .map((item) => new Date(itemDate(item)))
      .filter((date) => date.getFullYear() === year)
      .map((date) => date.getMonth())
  ).size;

  return [
    { key: "first-task", name: "First Task", description: "Added your first task", earned: taskCount >= 1, Icon: CheckSquare },
    { key: "first-habit", name: "First Habit", description: "Added your first habit", earned: habitCount >= 1, Icon: Flame },
    { key: "first-goal", name: "First Goal", description: "Added your first goal", earned: goalCount >= 1, Icon: Goal },
    { key: "monthly-streak", name: `${monthStreak} Month Streak`, description: "Added activity month after month", earned: monthStreak >= 2, Icon: Medal },
    { key: "yearly-badge", name: "Yearly Badge", description: "Stayed active across all 12 months this year", earned: activeMonthsThisYear >= 12, Icon: Trophy },
    { key: "streak-50", name: "50 Day Streak", description: "Reached a 50 day activity streak", earned: activity.maxStreak >= 50, Icon: Flame },
    { key: "streak-100", name: "100 Day Streak", description: "Reached a 100 day activity streak", earned: activity.maxStreak >= 100, Icon: Flame },
    ...badges.map((badge) => ({ ...badge, earned: true, Icon: Award }))
  ].filter((badge) => badge.earned);
}

export function BadgeShowcase({ badges, activity, items = [] }) {
  const earned = earnedBadgeList(items, activity, badges);

  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><Award className="h-5 w-5 text-orange-500" /> Badges</CardTitle></CardHeader>
      <CardContent>
        {earned.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {earned.map((badge) => {
              const Icon = badge.Icon || Award;
              return (
                <div key={badge.key || badge._id} className="rounded-md border border-orange-500/30 bg-orange-500/10 p-3">
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full border border-orange-500/30 bg-background text-orange-500">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="font-medium">{badge.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{badge.description}</p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-md border border-dashed bg-muted/30 p-4 text-sm text-muted-foreground">
            Earned badges will appear here after your first task, habit, goal, or streak milestone.
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function HeaderStreak({ items }) {
  const activity = buildActivity(items, 90);
  return (
    <div className="hidden h-9 items-center gap-2 rounded-md border bg-orange-500/10 px-3 text-sm text-orange-700 dark:text-orange-300 md:flex">
      <Flame className="h-4 w-4" />
      <span className="font-semibold">{activity.currentStreak}</span>
      <span className="text-muted-foreground">streak</span>
      <CalendarDays className="h-4 w-4 text-muted-foreground" />
    </div>
  );
}

export function HeaderStreakIndicator() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    function loadStreakItems() {
      Promise.allSettled([
        fetch("/api/tasks?limit=100", { cache: "no-store" }).then((response) => response.json()),
        fetch("/api/habits?limit=100", { cache: "no-store" }).then((response) => response.json()),
        fetch("/api/goals?limit=100", { cache: "no-store" }).then((response) => response.json())
      ]).then((results) => {
      const loaded = results.flatMap((result) => result.status === "fulfilled" ? result.value?.data?.items || [] : []);
      setItems(loaded);
      });
    }

    loadStreakItems();
    window.addEventListener("momentum:activity-updated", loadStreakItems);

    return () => window.removeEventListener("momentum:activity-updated", loadStreakItems);
  }, []);

  return <HeaderStreak items={items} />;
}
