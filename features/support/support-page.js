"use client";

import { useEffect, useState } from "react";
import { Bug, CheckCircle2, Clock3, Lightbulb, Mail, Map, Send, ShieldCheck, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";

const helpItems = [
  ["Contact Support", "Reach the Momentum support team for account, billing, or product help.", Mail],
  ["FAQ", "Find quick answers for plans, AI usage, payments, privacy, and subscriptions.", Lightbulb],
  ["Bug Report", "Report broken behavior with enough detail for the team to investigate.", Bug],
  ["Feature Request", "Share product ideas and workflow improvements.", Lightbulb],
  ["Roadmap", "A public roadmap placeholder for planned Momentum improvements.", Map],
  ["Privacy Policy", "Review how Momentum handles productivity and AI memory data.", ShieldCheck],
  ["Terms & Conditions", "Read the operating terms for using Momentum.", ShieldCheck]
];

const initialForm = { type: "app_feedback", rating: "", title: "", message: "" };

const feedbackLabels = {
  ai_rating: "AI Rating",
  incorrect_suggestion: "Incorrect Suggestion",
  idea: "Idea",
  feature_request: "Feature Request",
  app_feedback: "App Feedback",
  bug_report: "Bug Report"
};

const statusMeta = {
  new: ["Received", "Your note is in the support inbox.", "warning"],
  reviewing: ["Being read", "The Momentum team is reviewing this.", "default"],
  planned: ["Planned", "This has made it into the product conversation.", "success"],
  closed: ["Closed", "This feedback has been handled.", "muted"]
};

function formatDate(value) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(value));
}

export function SupportPage() {
  const [status, setStatus] = useState("");
  const [formState, setFormState] = useState(initialForm);
  const [items, setItems] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  async function loadHistory() {
    setLoadingHistory(true);
    const response = await fetch("/api/feedback");
    const data = await response.json();
    if (response.ok) setItems(data.data?.items || []);
    setLoadingHistory(false);
  }

  useEffect(() => {
    loadHistory();
  }, []);

  function updateField(field, value) {
    setFormState((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setStatus("");
    const payload = { ...formState };
    payload.rating = payload.rating ? Number(payload.rating) : undefined;
    const response = await fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await response.json();
    if (response.ok) {
      setItems((current) => [data.data.item, ...current].slice(0, 10));
      setFormState(initialForm);
      setStatus("Thanks. Your feedback was saved and sent to Momentum support.");
    } else {
      setStatus(data.message || "Feedback could not be submitted.");
    }
    setSubmitting(false);
  }

  async function deleteFeedback(id) {
    setDeletingId(id);
    const response = await fetch(`/api/feedback/${id}`, { method: "DELETE" });
    if (response.ok) {
      setItems((current) => current.filter((item) => item._id !== id));
      setStatus("Feedback history card deleted.");
    } else {
      setStatus("Feedback could not be deleted.");
    }
    setDeletingId("");
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Help Center</p>
        <h1 className="text-3xl font-semibold">Support Center</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {helpItems.map(([title, description, Icon]) => (
          <Card key={title}>
            <CardHeader className="flex flex-row items-center gap-3 space-y-0">
              <Icon className="h-4 w-4 text-primary" />
              <CardTitle className="text-base">{title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-6 text-muted-foreground">{description}</CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Feedback</CardTitle>
          <CardDescription>Every submission is emailed to Momentum support and saved here so you can track what you shared.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4 md:grid-cols-2" onSubmit={submit}>
            <select value={formState.type} onChange={(event) => updateField("type", event.target.value)} className="h-10 rounded-md border bg-background px-3 text-sm">
              <option value="app_feedback">App Feedback</option>
              <option value="ai_rating">Rate AI Response</option>
              <option value="incorrect_suggestion">Incorrect Suggestion</option>
              <option value="idea">Submit Idea</option>
              <option value="feature_request">Request Feature</option>
              <option value="bug_report">Bug Report</option>
            </select>
            <Input value={formState.rating} onChange={(event) => updateField("rating", event.target.value)} type="number" min="1" max="5" placeholder="Rating 1-5" />
            <Input value={formState.title} onChange={(event) => updateField("title", event.target.value)} placeholder="Title" required />
            <Textarea value={formState.message} onChange={(event) => updateField("message", event.target.value)} className="md:col-span-2" placeholder="Tell us what happened or what you want to see" required />
            <div className="flex items-center gap-3 md:col-span-2">
              <Button disabled={submitting}>
                <Send className="h-4 w-4" />
                {submitting ? "Sending..." : "Submit Feedback"}
              </Button>
              {status ? <p className="text-sm text-muted-foreground">{status}</p> : null}
            </div>
          </form>
        </CardContent>
      </Card>
      <div className="space-y-3">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">Your Feedback Loop</p>
          <h2 className="text-xl font-semibold">Recent notes to Momentum</h2>
        </div>
        {loadingHistory ? <p className="text-sm text-muted-foreground">Loading your feedback history...</p> : null}
        {!loadingHistory && !items.length ? (
          <Card>
            <CardContent className="pt-5 text-sm text-muted-foreground">Your submitted feedback will appear here after you send it.</CardContent>
          </Card>
        ) : null}
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => {
            const [label, note, tone] = statusMeta[item.status] || statusMeta.new;
            return (
              <Card key={item._id} className="overflow-hidden">
                <CardHeader className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <CardTitle className="truncate text-base">{item.title}</CardTitle>
                      <CardDescription className="mt-1">{feedbackLabels[item.type] || item.type}</CardDescription>
                    </div>
                    <Badge tone={tone}>{label}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{item.message}</p>
                  <div className="grid gap-2 rounded-md border bg-muted/30 p-3 text-sm">
                    <span className="flex items-center gap-2 text-foreground"><CheckCircle2 className="h-4 w-4 text-primary" /> {note}</span>
                    <span className="flex items-center gap-2 text-muted-foreground"><Clock3 className="h-4 w-4" /> Submitted {formatDate(item.createdAt)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-muted-foreground">{item.rating ? `Rating ${item.rating}/5` : "No rating added"}</span>
                    <Button type="button" variant="ghost" size="sm" onClick={() => deleteFeedback(item._id)} disabled={deletingId === item._id}>
                      <Trash2 className="h-4 w-4" />
                      {deletingId === item._id ? "Deleting..." : "Delete"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
