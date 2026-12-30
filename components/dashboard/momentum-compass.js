"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock3, Compass, Flame, Goal } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function nextTask(tasks) {
  return [...tasks]
    .filter((task) => task.status !== "completed")
    .sort((a, b) => new Date(a.deadline || "2999-12-31") - new Date(b.deadline || "2999-12-31"))[0];
}

export function MomentumCompass({ tasks = [], habits = [], goals = [], streak = 0 }) {
  const task = nextTask(tasks);
  const habit = habits.find((item) => item.status === "active");
  const goal = goals.find((item) => ["active", "not_started"].includes(item.status));
  const hasPlan = task || habit || goal;

  return (
    <Card className="app-compass-card overflow-hidden">
      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
        <div>
          <p className="app-compass-eyebrow"><Compass size={14} /> A PATH THROUGH YOUR DAY</p>
          <CardTitle className="text-xl">Your next meaningful steps</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">A simple route through the things that matter to you.</p>
        </div>
        <div className="app-compass-streak"><Flame size={13} /> {streak} day streak</div>
      </CardHeader>
      <CardContent>
        {!hasPlan ? <div className="app-compass-empty">Add a task, habit, or goal to start shaping your day.</div> : <div className="grid gap-3 md:grid-cols-3">
          <CompassStep icon={CheckCircle2} label="Move first" value={task?.title || "Create one priority task"} href="/task" />
          <CompassStep icon={Flame} label="Keep your rhythm" value={habit?.title || "Start a daily habit"} href="/habit" />
          <CompassStep icon={Goal} label="Stay connected" value={goal?.title || "Define a meaningful goal"} href="/goal" />
        </div>}
        <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-4">
          <span className="flex items-center gap-2 text-xs text-muted-foreground"><Clock3 className="h-3.5 w-3.5" /> One thing at a time. Your pace is the right pace.</span>
          <Button asChild={Link} href="/task" variant="ghost" size="sm">View tasks <ArrowRight className="h-3.5 w-3.5" /></Button>
        </div>
      </CardContent>
    </Card>
  );
}

function CompassStep({ icon: Icon, label, value, href }) {
  return <Link href={href} className="app-compass-step group"><div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground"><Icon className="h-4 w-4 text-primary" /> {label}</div><p className="line-clamp-2 text-sm font-medium group-hover:text-primary">{value}</p></Link>;
}
