"use client";

import { Brain, CalendarClock, CheckCircle2, Lightbulb, Medal, RefreshCw, Sparkles, Trophy } from "lucide-react";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { PremiumStatusBadge } from "@/components/subscription/premium-status-badge";

const emptyFocus = { topic: "", course: "", syllabus: "", goal: "", level: "" };

export function AIDashboardPage() {
  const [scores, setScores] = useState(null);
  const [coach, setCoach] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [memories, setMemories] = useState([]);
  const [preferences, setPreferences] = useState(null);
  const [focusForm, setFocusForm] = useState(emptyFocus);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingFocus, setSavingFocus] = useState(false);
  const [error, setError] = useState("");

  function loadDashboard() {
    setLoading(true);
    setError("");
    Promise.allSettled([
      fetch("/api/ai/scores").then((response) => response.json()),
      fetch("/api/ai/coach?kind=daily").then((response) => response.json()),
      fetch("/api/ai/suggestions?live=true").then((response) => response.json()),
      fetch("/api/ai/memories?limit=5").then((response) => response.json()),
      fetch("/api/ai/preferences").then((response) => response.json())
    ]).then(([scoreData, coachData, suggestionData, memoryData, preferenceData]) => {
      if (scoreData.status === "fulfilled") setScores(scoreData.value.data);
      if (coachData.status === "fulfilled") setCoach(coachData.value.data);
      if (suggestionData.status === "fulfilled") {
        if (suggestionData.value.success === false) setError(suggestionData.value.message || "Live suggestions could not be generated.");
        setSuggestions(suggestionData.value.data?.items || []);
      }
      if (memoryData.status === "fulfilled") setMemories(memoryData.value.data?.items || []);
      if (preferenceData.status === "fulfilled") {
        const item = preferenceData.value.data?.item;
        setPreferences(item);
        setFocusForm({
          topic: item?.studyFocus?.topic || "",
          course: item?.studyFocus?.course || "",
          syllabus: item?.studyFocus?.syllabus || "",
          goal: item?.studyFocus?.goal || "",
          level: item?.studyFocus?.level || ""
        });
      }
      setLoading(false);
    });
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const momentum = scores?.today?.momentum?.score || 0;
  const life = scores?.today?.life?.score || 0;
  const hasFocus = Boolean(preferences?.studyFocus?.topic || preferences?.studyFocus?.course || preferences?.studyFocus?.syllabus || preferences?.studyFocus?.goal);
  const quizSuggestions = suggestions.filter((item) => item.type === "quiz");
  const milestoneSuggestions = suggestions.filter((item) => item.type === "milestone");
  const regularSuggestions = suggestions.filter((item) => !["quiz", "milestone"].includes(item.type));
  const submittedFocus = preferences?.studyFocus || {};

  function updateFocus(field, value) {
    setFocusForm((current) => ({ ...current, [field]: value }));
  }

  async function saveFocus(event) {
    event.preventDefault();
    setSavingFocus(true);
    setError("");
    const response = await fetch("/api/ai/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studyFocus: focusForm, categories: ["education", "goals", "habits", "preferences"] })
    });
    const data = await response.json();
    if (response.ok) {
      setPreferences(data.data?.item);
      await loadDashboard();
    } else {
      setError(data.message || "Study focus could not be saved.");
    }
    setSavingFocus(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">AI Companion</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold">AI Dashboard</h1>
            <PremiumStatusBadge />
          </div>
        </div>
        <Button variant="outline" onClick={loadDashboard} disabled={loading}>
          <RefreshCw className="h-4 w-4" /> Refresh AI
        </Button>
      </div>

      {error ? <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div> : null}

      <Card className="border-primary/40">
        <CardHeader><CardTitle>{hasFocus ? "Your submitted study focus" : "Tell Momentum Brain what you are studying"}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {hasFocus ? (
            <div className="grid gap-3 md:grid-cols-2">
              {[
                ["Focus topic", submittedFocus.topic],
                ["Course or exam", submittedFocus.course],
                ["Target goal", submittedFocus.goal],
                ["Current level", submittedFocus.level]
              ].map(([label, value]) => (
                <div key={label} className="rounded-md border p-3">
                  <p className="text-xs font-medium text-muted-foreground">{label}</p>
                  <p className="mt-1 text-sm">{value || "Not submitted"}</p>
                </div>
              ))}
              <div className="rounded-md border p-3 md:col-span-2">
                <p className="text-xs font-medium text-muted-foreground">Syllabus and weak areas</p>
                <p className="mt-1 whitespace-pre-wrap text-sm">{submittedFocus.syllabus || "Not submitted"}</p>
              </div>
            </div>
          ) : null}
          <form className="grid gap-3" onSubmit={saveFocus}>
            <div className="grid gap-3 md:grid-cols-2">
              <Input value={focusForm.topic} onChange={(event) => updateFocus("topic", event.target.value)} placeholder="Focus topic, e.g. DSA, Physics, UPSC Polity" />
              <Input value={focusForm.course} onChange={(event) => updateFocus("course", event.target.value)} placeholder="Course or exam" />
              <Input value={focusForm.goal} onChange={(event) => updateFocus("goal", event.target.value)} placeholder="Target goal" />
              <Input value={focusForm.level} onChange={(event) => updateFocus("level", event.target.value)} placeholder="Current level" />
            </div>
            <textarea
              className="min-h-24 rounded-md border bg-background px-3 py-2 text-sm outline-none ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
              value={focusForm.syllabus}
              onChange={(event) => updateFocus("syllabus", event.target.value)}
              placeholder="Paste syllabus, chapters, weak topics, or what you want Gemini to remember"
            />
            <Button type="submit" disabled={savingFocus}>{savingFocus ? "Saving..." : hasFocus ? "Update focus and regenerate coaching" : "Save focus and generate coaching"}</Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["Momentum Score", momentum, Sparkles],
          ["Life Score", life, Brain],
          ["Suggestions", regularSuggestions.length, Lightbulb],
          ["Memories", memories.length, Trophy]
        ].map(([label, value, Icon]) => (
          <Card key={label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
              <Icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold">{value}</div>
              {typeof value === "number" && label.includes("Score") ? <Progress className="mt-3" value={value} /> : null}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_0.8fr]">
        <Card>
          <CardHeader><CardTitle>Coach Message</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-6 text-muted-foreground">{coach?.advice || "Loading your live coach message..."}</p>
            <div className="grid gap-2">
              {(coach?.suggestions || []).slice(0, 3).map((item) => (
                <div key={item} className="rounded-md border p-3 text-sm">{item}</div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Upcoming Milestones</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {milestoneSuggestions.slice(0, 3).map((milestone) => (
              <div key={milestone._id} className="flex items-start gap-3 rounded-md border p-3">
                <CalendarClock className="mt-0.5 h-4 w-4 text-primary" />
                <div>
                  <p className="text-sm font-medium">{milestone.title}</p>
                  <p className="line-clamp-2 text-xs text-muted-foreground">{milestone.body}</p>
                  {milestone.dueAt ? <p className="mt-1 text-xs text-muted-foreground">Target: {new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(milestone.dueAt))}</p> : null}
                </div>
              </div>
            ))}
            {!milestoneSuggestions.length ? <p className="text-sm text-muted-foreground">Save your study focus and add daily tasks so Momentum Brain can generate milestones from your task history.</p> : null}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>AI Suggested Quiz</CardTitle></CardHeader>
        <CardContent className="grid gap-3">
          {quizSuggestions.slice(0, 1).map((suggestion) => {
            const quiz = suggestion.metadata?.quiz || {};
            const selected = quizAnswers[suggestion._id];
            return (
              <div key={suggestion._id} className="rounded-md border p-4">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="font-medium">{suggestion.title}</p>
                  <Badge>Every 6 hours</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{suggestion.body}</p>
                <div className="mt-4 grid gap-2">
                  {(quiz.options || []).map((option, index) => {
                    const isSelected = selected === index;
                    const isCorrect = selected !== undefined && index === quiz.answerIndex;
                    return (
                      <button
                        key={option}
                        className={`rounded-md border px-3 py-2 text-left text-sm transition ${isSelected ? "border-primary bg-primary/10" : ""} ${isCorrect ? "border-success/60 bg-success/10" : ""}`}
                        onClick={() => setQuizAnswers((current) => ({ ...current, [suggestion._id]: index }))}
                        type="button"
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
                {selected !== undefined ? (
                  <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-success" />
                    {quiz.explanation || "Answer saved for this session."}
                  </p>
                ) : null}
              </div>
            );
          })}
          {!quizSuggestions.length ? <p className="text-sm text-muted-foreground">Gemini will create your first MCQ quiz after your study focus is saved.</p> : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Today&apos;s AI Suggestions</CardTitle></CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {regularSuggestions.slice(0, 6).map((suggestion) => (
            <div key={suggestion._id} className="rounded-md border p-4">
              <div className="mb-2 flex items-center justify-between gap-3">
                <p className="font-medium">{suggestion.title}</p>
                <Badge tone="muted">{suggestion.type}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{suggestion.body}</p>
            </div>
          ))}
          {!regularSuggestions.length ? <p className="text-sm text-muted-foreground">No AI suggestions yet.</p> : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Future You</CardTitle></CardHeader>
        <CardContent className="flex items-center gap-3 text-sm text-muted-foreground">
          <Medal className="h-4 w-4 text-primary" />
          {scores?.today?.momentum?.recommendations?.[0] || "Momentum will build your future plan as you add more activity."}
        </CardContent>
      </Card>
    </div>
  );
}
