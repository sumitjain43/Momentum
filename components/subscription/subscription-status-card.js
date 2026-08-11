"use client";

import Link from "next/link";
import { CalendarClock, CreditCard, Gauge, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import { MomentumBrainBadge } from "@/components/subscription/momentum-brain-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export function SubscriptionStatusCard() {
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    fetch("/api/subscriptions")
      .then((response) => {
        if (!response.ok) throw new Error("Subscription unavailable");
        return response.json();
      })
      .then((data) => setOverview(data.data))
      .catch(() => setOverview(null));
  }, []);

  const used = overview?.aiUsageToday || 0;
  const limit = overview?.aiDailyLimit || 20;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>Subscription</CardTitle>
        {overview?.isPremium ? <MomentumBrainBadge /> : <Badge tone="muted">Free</Badge>}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-md border p-3">
            <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground"><CreditCard className="h-4 w-4" /> Current Plan</div>
            <p className="font-semibold">{overview ? (overview.isPremium ? "Momentum Brain" : "Free") : "Loading"}</p>
          </div>
          <div className="rounded-md border p-3">
            <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground"><CalendarClock className="h-4 w-4" /> Renewal</div>
            <p className="font-semibold">{overview?.renewalDate ? new Date(overview.renewalDate).toLocaleDateString() : "No renewal"}</p>
          </div>
          <div className="rounded-md border p-3">
            <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground"><Gauge className="h-4 w-4" /> AI Today</div>
            <p className="font-semibold">{overview?.isPremium ? "Unlimited" : `${used}/${limit}`}</p>
          </div>
        </div>
        {!overview?.isPremium ? <Progress value={(used / limit) * 100} /> : null}
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild={Link} href="/pricing">
            <Sparkles className="h-4 w-4" />
            Unlock Momentum Brain
          </Button>
          <Button asChild={Link} href="/billing" variant="outline">
            Manage Subscription
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
