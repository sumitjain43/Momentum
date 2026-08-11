"use client";

import { useEffect, useState } from "react";
import { FlaskConical } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const defaults = [
  ["voice_ai", "Enable Voice AI"],
  ["new_ai_model", "Enable New AI Model"],
  ["beta_features", "Enable Beta Features"],
  ["experimental_timeline", "Enable Experimental Timeline"],
  ["future_ai_modules", "Enable Future AI Modules"]
];

export function FeatureFlagsPage() {
  const [flags, setFlags] = useState([]);

  async function load() {
    const response = await fetch("/api/admin/feature-flags");
    const data = await response.json();
    setFlags(data.data?.items || []);
  }

  async function save(flag) {
    await fetch("/api/admin/feature-flags", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(flag) });
    load();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Admin</p>
        <h1 className="text-3xl font-semibold">Feature Flags</h1>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {defaults.map(([key, name]) => {
          const flag = flags.find((item) => item.key === key) || { key, name, enabled: false, rolloutPercentage: 0, audience: "all" };
          return (
            <Card key={key}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="flex items-center gap-2 text-base"><FlaskConical className="h-4 w-4 text-primary" /> {name}</CardTitle>
                <Badge tone={flag.enabled ? "success" : "muted"}>{flag.enabled ? "Enabled" : "Disabled"}</Badge>
              </CardHeader>
              <CardContent className="flex items-center gap-2">
                <Input type="number" min="0" max="100" defaultValue={flag.rolloutPercentage} onChange={(event) => { flag.rolloutPercentage = Number(event.target.value); }} />
                <Button onClick={() => save({ ...flag, enabled: !flag.enabled, rolloutPercentage: flag.rolloutPercentage || 100 })}>{flag.enabled ? "Disable" : "Enable"}</Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
