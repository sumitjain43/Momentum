"use client";

import { Bookmark, Check, Clock, History, Lightbulb, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const statusTones = {
  accepted: "success",
  rejected: "warning",
  snoozed: "warning",
  later: "warning",
  bookmarked: "default",
  new: "muted"
};

function formatDate(value) {
  if (!value) return "No date";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

function suggestionDate(item) {
  return item.decision?.respondedAt || item.updatedAt || item.createdAt;
}

export function AISuggestionsPage() {
  const [items, setItems] = useState([]);
  const [historyItems, setHistoryItems] = useState([]);
  const [tab, setTab] = useState("now");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(false);

  function loadActive() {
    setLoading(true);
    fetch("/api/ai/suggestions?mode=active&limit=100")
      .then((response) => response.json())
      .then((data) => setItems(data.data?.items || []))
      .finally(() => setLoading(false));
  }

  function loadHistory() {
    const params = new globalThis.URLSearchParams({ mode: "history", limit: "200" });
    if (query.trim()) params.set("q", query.trim());
    if (status !== "all") params.set("status", status);
    setLoading(true);
    fetch(`/api/ai/suggestions?${params.toString()}`)
      .then((response) => response.json())
      .then((data) => setHistoryItems(data.data?.items || []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadActive();
  }, []);

  useEffect(() => {
    if (tab === "history") loadHistory();
  }, [query, status, tab]);

  const historyStats = useMemo(() => {
    return historyItems.reduce((stats, item) => {
      stats.total += 1;
      stats[item.status] = (stats[item.status] || 0) + 1;
      return stats;
    }, { total: 0 });
  }, [historyItems]);

  function act(id, action) {
    fetch(`/api/ai/suggestions/${id}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action })
    }).then(() => {
      loadActive();
      if (tab === "history") loadHistory();
    });
  }

  function SuggestionCard({ item, showDate = false }) {
    const isClosed = ["accepted", "rejected", "dismissed", "done"].includes(item.status);
    return (
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <Lightbulb className="mt-1 h-4 w-4 shrink-0 text-primary" />
              <div className="min-w-0 space-y-1">
                <CardTitle className="text-base leading-6">{item.title}</CardTitle>
                {showDate ? <p className="text-xs text-muted-foreground">{formatDate(suggestionDate(item))}</p> : null}
              </div>
            </div>
            <Badge tone={statusTones[item.status] || "muted"}>{item.status}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-6 text-muted-foreground">{item.body}</p>
          <div className="flex flex-wrap gap-2">
            {!isClosed ? (
              <>
                <Button size="sm" onClick={() => act(item._id, "accept")}><Check className="h-4 w-4" /> Accept</Button>
                <Button size="sm" variant="outline" onClick={() => act(item._id, "reject")}><X className="h-4 w-4" /> Reject</Button>
                <Button size="sm" variant="outline" onClick={() => act(item._id, "snooze")}><Clock className="h-4 w-4" /> Snooze</Button>
              </>
            ) : null}
            <Button size="sm" variant="ghost" onClick={() => act(item._id, item.bookmarked ? "unbookmark" : "bookmark")}><Bookmark className="h-4 w-4" /> {item.bookmarked ? "Saved" : "Bookmark"}</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-muted-foreground">AI Action Center</p>
          <h1 className="text-3xl font-semibold">AI Suggestions</h1>
        </div>
        <Button variant="outline" onClick={tab === "history" ? loadHistory : loadActive} disabled={loading}>
          <Clock className="h-4 w-4" /> Refresh
        </Button>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="now"><Lightbulb className="mr-2 h-4 w-4" /> Now</TabsTrigger>
          <TabsTrigger value="history"><History className="mr-2 h-4 w-4" /> History</TabsTrigger>
        </TabsList>

        <TabsContent value="now" className="grid gap-4 lg:grid-cols-2">
          {items.map((item) => <SuggestionCard key={item._id} item={item} />)}
          {!items.length ? <Card><CardContent className="p-6 text-sm text-muted-foreground">No active suggestions yet.</CardContent></Card> : null}
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <div className="grid gap-3 lg:grid-cols-[1fr_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search previous suggestions" className="pl-9" />
            </div>
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 rounded-md border bg-background px-3 text-sm">
              <option value="all">All statuses</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="snoozed">Snoozed</option>
              <option value="bookmarked">Bookmarked</option>
              <option value="new">New</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge tone="default">Total {historyStats.total}</Badge>
            <Badge tone="success">Accepted {historyStats.accepted || 0}</Badge>
            <Badge tone="warning">Rejected {historyStats.rejected || 0}</Badge>
            <Badge tone="muted">Snoozed {historyStats.snoozed || 0}</Badge>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {historyItems.map((item) => <SuggestionCard key={item._id} item={item} showDate />)}
            {!historyItems.length ? <Card><CardContent className="p-6 text-sm text-muted-foreground">No previous suggestions found.</CardContent></Card> : null}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
