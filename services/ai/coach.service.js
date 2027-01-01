import { ActivityLog } from "@/models/ActivityLog";
import { AIPreferences, Reflection, Timeline } from "@/models/AIModels";
import { CalendarEvent } from "@/models/CalendarEvent";
import { Goal } from "@/models/Goal";
import { Habit } from "@/models/Habit";
import { HabitLog } from "@/models/HabitLog";
import { Task } from "@/models/Task";
import { generateGeminiText } from "@/services/ai/gemini.service";
import { getCachedAIResponse, setCachedAIResponse } from "@/services/ai/cache.service";
import { listMemories } from "@/services/ai/memory.service";
import { getScoreDashboard } from "@/services/ai/score.service";

export function buildCoachPrompt(userMessage, memories = []) {
  const context = memories.map((memory) => `${memory.title}: ${memory.description}`).join("\n");
  return `Coach the user with practical encouragement.\n\nMemories:\n${context}\n\nUser:\n${userMessage}`;
}

function summarize(items, fields) {
  return items
    .slice(0, 8)
    .map((item) => fields.map((field) => item[field]).filter(Boolean).join(" | "))
    .join("\n");
}

function localAdvice(kind, context) {
  const score = context.scores.today.momentum.score;
  const reasons = context.scores.today.momentum.reasons.join(" ");
  const timeframe = kind === "daily" ? "today" : `this ${kind.replace("ly", "")}`;
  return {
    title: `${kind} coaching`,
    advice: `Your Momentum Score is ${score}. For ${timeframe}, focus on the smallest action that improves the weakest signal. ${reasons}`,
    suggestions: [
      context.scores.today.momentum.recommendations[0] || "Complete one meaningful task before adding new work.",
      context.scores.today.life.recommendations[0] || "Keep balance visible: health, learning, discipline, and relationships all count.",
      context.scores.today.focus.recommendations[0] || "Protect one focused block from interruptions."
    ],
    motivation: score >= 75 ? "You have momentum. Keep the rhythm boring and repeatable." : "A low score is feedback, not identity. Win the next hour."
  };
}

function buildAdvicePrompt(kind, context) {
  return `You are Momentum's AI Coach. Give ${kind} advice that references the user's own data.
Never be generic. Include daily/weekly/monthly advice as relevant, motivation, consistency tips, study or health tips when supported by data, time management tips, and goal recommendations.
Return concise JSON with title, advice, suggestions array, motivation.

Scores:
${JSON.stringify(context.scores.today)}

Tasks:
${summarize(context.tasks, ["title", "status", "deadline"])}

Habits:
${summarize(context.habits, ["title", "currentStreak", "longestStreak"])}

Goals:
${summarize(context.goals, ["title", "progress", "status", "deadline"])}

Reflections:
${summarize(context.reflections, ["content", "mood"])}

Timeline:
${summarize(context.timeline, ["title", "eventType", "occurredAt"])}

Calendar:
${summarize(context.calendar, ["title", "start"])}

Activity:
${summarize(context.activity, ["action", "message", "occurredAt"])}

Memories:
${summarize(context.memories, ["title", "description", "category"])}

Study focus:
${JSON.stringify(context.preferences?.studyFocus || {})}`;
}

export async function buildCoachContext(user, period = "daily") {
  const scores = await getScoreDashboard(user, period);
  const [tasks, habits, habitLogs, goals, reflections, timeline, calendar, activity, memories, preferences] = await Promise.all([
    Task.find({ user, isDeleted: false }).sort({ updatedAt: -1 }).limit(20).lean(),
    Habit.find({ user, isDeleted: false }).sort({ updatedAt: -1 }).limit(20).lean(),
    HabitLog.find({ user, isDeleted: false }).sort({ date: -1 }).limit(50).lean(),
    Goal.find({ user, isDeleted: false }).sort({ updatedAt: -1 }).limit(20).lean(),
    Reflection.find({ user, isDeleted: false }).sort({ createdAt: -1 }).limit(10).lean(),
    Timeline.find({ user, isDeleted: false }).sort({ occurredAt: -1 }).limit(20).lean(),
    CalendarEvent.find({ user, isDeleted: false, start: { $gte: new Date() } }).sort({ start: 1 }).limit(20).lean(),
    ActivityLog.find({ user, isDeleted: false }).sort({ occurredAt: -1 }).limit(30).lean(),
    listMemories(user, { limit: 20 }).then((result) => result.items),
    AIPreferences.findOne({ user, isDeleted: false }).lean()
  ]);
  return { scores, tasks, habits, habitLogs, goals, reflections, timeline, calendar, activity, memories, preferences };
}

export async function generateCoachAdvice(user, kind = "daily") {
  const period = kind === "monthly" ? "monthly" : kind === "weekly" ? "weekly" : "daily";
  const context = await buildCoachContext(user, period);
  const focusUpdatedAt = context.preferences?.updatedAt ? new Date(context.preferences.updatedAt).getTime() : "no-focus";
  const cacheKey = `coach:${user}:${kind}:${new Date().toISOString().slice(0, 13)}:${focusUpdatedAt}`;
  const cached = getCachedAIResponse(cacheKey);
  if (cached) return cached;

  const fallback = localAdvice(kind, context);

  try {
    const result = await generateGeminiText(buildAdvicePrompt(kind, context), { actor: user, workflow: `ai.coach.${kind}`, requestKey: `coach:${user}:${kind}:${cacheKey}`, responseMimeType: "application/json", temperature: 0.4 });
    if (!result.text) return setCachedAIResponse(cacheKey, { ...fallback, source: "local", context });
    const parsed = JSON.parse(result.text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim());
    return setCachedAIResponse(cacheKey, { ...fallback, ...parsed, source: "gemini", model: result.model, context });
  } catch {
    return setCachedAIResponse(cacheKey, { ...fallback, source: "local", context });
  }
}
