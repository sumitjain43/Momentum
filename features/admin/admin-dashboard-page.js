"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, ClipboardCheck, CreditCard, Flag, Users, Zap } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AdminDashboardPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch("/api/admin/dashboard").then((response) => response.json()).then((payload) => setData(payload.data));
  }, []);

  const totals = data?.totals || {};
  const revenue = data?.revenue || {};
  const cards = [
    ["Total Users", totals.totalUsers || 0, Users],
    ["Momentum Brain Users", totals.brainUsers || 0, Zap],
    ["Monthly Revenue", `₹${revenue.monthlyRevenue || 0}`, CreditCard],
    ["Total AI Requests", totals.totalAIRequests || 0, BarChart3]
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Admin</p>
        <h1 className="text-3xl font-semibold">SaaS Command Center</h1>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/admin/users" className="flex items-center gap-3 rounded-xl border p-4 transition hover:border-primary/50 hover:bg-muted/40">
          <Users className="h-5 w-5 text-primary" />
          <span>
            <span className="block font-medium">Manage users</span>
            <span className="text-sm text-muted-foreground">Review accounts and access</span>
          </span>
        </Link>
        <Link href="/admin/feature-flags" className="flex items-center gap-3 rounded-xl border p-4 transition hover:border-primary/50 hover:bg-muted/40">
          <Flag className="h-5 w-5 text-primary" />
          <span>
            <span className="block font-medium">Feature flags</span>
            <span className="text-sm text-muted-foreground">Manage feature availability</span>
          </span>
        </Link>
        <Link href="/admin/prototypes" className="flex items-center gap-3 rounded-xl border p-4 transition hover:border-primary/50 hover:bg-muted/40">
          <ClipboardCheck className="h-5 w-5 text-primary" />
          <span>
            <span className="block font-medium">Phase 0 prototypes</span>
            <span className="text-sm text-muted-foreground">Review synthetic Personal and Business journeys</span>
          </span>
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, Icon]) => (
          <Card key={label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm text-muted-foreground">{label}</CardTitle>
              <Icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent><div className="text-2xl font-semibold">{value}</div></CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Revenue Charts</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.charts?.revenue || []}>
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Area dataKey="revenue" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.18)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Revenue Analytics</CardTitle></CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {[
              ["Yearly Revenue", `₹${revenue.yearlyRevenue || 0}`],
              ["MRR", `₹${revenue.mrr || 0}`],
              ["ARR", `₹${revenue.arr || 0}`],
              ["Conversion Rate", `${revenue.conversionRate || 0}%`],
              ["Trial Conversion", `${revenue.trialConversionRate || 0}%`],
              ["Churn Rate", `${revenue.churnRate || 0}%`],
              ["Active Subscriptions", revenue.activeSubscriptions || 0],
              ["Cancelled Subscriptions", revenue.cancelledSubscriptions || 0]
            ].map(([label, value]) => (
              <div key={label} className="rounded-md border p-3">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="mt-1 font-semibold">{value}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Recent Payments</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {(data?.payments?.recent || []).map((payment) => (
              <div key={payment._id} className="flex items-center justify-between rounded-md border p-3 text-sm">
                <span>{payment.transactionId || payment.razorpayOrderId}</span>
                <Badge tone="success">₹{Math.round((payment.amount || 0) / 100)}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Failed Payments</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {(data?.payments?.failed || []).map((payment) => (
              <div key={payment._id} className="flex items-center justify-between rounded-md border p-3 text-sm">
                <span>{payment.transactionId || payment.razorpayOrderId}</span>
                <Badge tone="warning">Failed</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
