"use client";

import { useEffect, useState } from "react";
import { Copy, Gift, Share2, UserCheck, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function ReferralsPage() {
  const [data, setData] = useState({ items: [], reward: { threshold: 5, days: 15, progress: 0, nextUnlockRemaining: 5 } });
  const [email, setEmail] = useState("");
  const [copied, setCopied] = useState(false);

  async function load() {
    const response = await fetch("/api/referrals");
    const payload = await response.json();
    setData(payload.data || { items: [] });
  }

  async function invite(event) {
    event.preventDefault();
    await fetch("/api/referrals", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    setEmail("");
    load();
  }

  async function copyLink() {
    if (!data.shareLink) return;
    await window.navigator.clipboard.writeText(data.shareLink);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  useEffect(() => {
    load();
  }, []);

  const successful = data.reward?.successfulCount || data.items.filter((item) => ["successful", "rewarded"].includes(item.status)).length;
  const rewarded = data.reward?.rewardedCount || 0;
  const progress = data.reward?.progress || 0;
  const threshold = data.reward?.threshold || 5;
  const progressPercent = Math.min(100, (progress / threshold) * 100);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Growth</p>
        <h1 className="text-3xl font-semibold">Referrals</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardContent className="pt-6"><Users className="mb-2 h-4 w-4 text-primary" /><p className="text-2xl font-semibold">{data.items.length}</p><p className="text-sm text-muted-foreground">Invited Friends</p></CardContent></Card>
        <Card><CardContent className="pt-6"><UserCheck className="mb-2 h-4 w-4 text-primary" /><p className="text-2xl font-semibold">{successful}</p><p className="text-sm text-muted-foreground">Successful Referrals</p></CardContent></Card>
        <Card><CardContent className="pt-6"><Gift className="mb-2 h-4 w-4 text-primary" /><p className="text-2xl font-semibold">{rewarded}</p><p className="text-sm text-muted-foreground">Rewards Unlocked</p></CardContent></Card>
      </div>
      <Card>
        <CardHeader><CardTitle>Invite Friends</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3 rounded-md border p-3">
            <div className="flex flex-col gap-2 md:flex-row md:items-center">
              <Input readOnly value={data.shareLink || "http://localhost:3000/register?ref=..."} />
              <Button type="button" variant="outline" onClick={copyLink}>
                <Copy className="mr-2 h-4 w-4" />
                {copied ? "Copied" : "Copy Link"}
              </Button>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{progress} of {threshold} toward the next {data.reward?.days || 15}-day unlock</span>
                <span className="text-muted-foreground">{data.reward?.nextUnlockRemaining || threshold} more</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progressPercent}%` }} />
              </div>
            </div>
          </div>
          <form className="flex gap-2" onSubmit={invite}>
            <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="friend@example.com" required />
            <Button>Track Invite</Button>
          </form>
          <div className="space-y-2">
            {data.items.map((item) => (
              <div key={item._id} className="flex items-center justify-between rounded-md border p-3 text-sm">
                <span>{item.email || item.referredUserId || "Referral"}</span>
                <Badge tone={["successful", "rewarded"].includes(item.status) ? "success" : "muted"}>{item.status}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
