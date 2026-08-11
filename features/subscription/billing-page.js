"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, PauseCircle, PlayCircle } from "lucide-react";

import { SubscriptionStatusCard } from "@/components/subscription/subscription-status-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function BillingPage() {
  const [history, setHistory] = useState({ payments: [], invoices: [] });

  useEffect(() => {
    fetch("/api/payments/history").then((response) => response.json()).then((data) => setHistory(data.data || { payments: [], invoices: [] }));
  }, []);

  async function cancel() {
    await fetch("/api/subscriptions/cancel", { method: "POST" });
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Billing</p>
        <h1 className="text-3xl font-semibold">Manage Subscription</h1>
      </div>
      <SubscriptionStatusCard />
      <Card>
        <CardHeader><CardTitle>Plan Controls</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button asChild={Link} href="/pricing">Upgrade Plan</Button>
          <Button variant="outline" onClick={cancel}><PauseCircle className="h-4 w-4" /> Cancel Subscription</Button>
          <Button variant="outline"><PlayCircle className="h-4 w-4" /> Resume Subscription</Button>
          <Button variant="outline">Manage Auto Renewal</Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Payment History</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {history.payments.map((payment) => {
            const invoice = history.invoices.find((item) => String(item.paymentId) === String(payment._id));
            return (
              <div key={payment._id} className="grid gap-3 rounded-md border p-3 text-sm lg:grid-cols-[1fr_auto] lg:items-center">
                <div>
                  <p className="font-medium">{payment.planKey} · ₹{Math.round((payment.amount || 0) / 100)}</p>
                  <p className="text-muted-foreground">{new Date(payment.createdAt).toLocaleDateString()} · {payment.transactionId}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={payment.status === "success" ? "success" : "warning"}>{payment.status}</Badge>
                  <Button size="sm" variant="outline" disabled={!invoice}><Download className="h-4 w-4" /> Invoice</Button>
                </div>
              </div>
            );
          })}
          {!history.payments.length ? <p className="text-sm text-muted-foreground">No payments yet.</p> : null}
        </CardContent>
      </Card>
    </div>
  );
}
