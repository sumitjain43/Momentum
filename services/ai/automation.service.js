import { AIReport, AISuggestion, Reflection, Timeline, WinJournal } from "@/models/AIModels";
import { Goal } from "@/models/Goal";
import { Habit } from "@/models/Habit";
import { HabitLog } from "@/models/HabitLog";
import { Task } from "@/models/Task";
import { generateCoachAdvice } from "@/services/ai/coach.service";
import { createScoreReport, getScoreDashboard } from "@/services/ai/score.service";

function tomorrowRange() {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

export async function generateMorningBriefing(user) {
  const { start, end } = tomorrowRange();
  start.setDate(start.getDate() - 1);
  end.setDate(end.getDate() - 1);
  const [tasks, habits, goals, scores, advice] = await Promise.all([
    Task.find({ user, isDeleted: false, status: { $ne: "completed" }, $or: [{ deadline: null }, { deadline: { $gte: start, $lt: end } }] }).limit(10).lean(),
    Habit.find({ user, isDeleted: false, status: "active" }).limit(10).lean(),
    Goal.find({ user, isDeleted: false, status: { $in: ["active", "not_started"] } }).limit(5).lean(),
    getScoreDashboard(user, "daily"),
    generateCoachAdvice(user, "daily")
  ]);
  return {
    greeting: "Good morning",
    tasks,
    habits,
    goals,
    importantEvents: [],
    aiAdvice: advice.advice,
    motivationalMessage: advice.motivation,
    estimatedFocusHours: Math.max(1, Math.min(4, tasks.length))
  };
}

export async function generateEveningSummary(user) {
  const scores = await getScoreDashboard(user, "daily");
  const completedTasks = await Task.find({ user, isDeleted: false, status: "completed", completedAt: { $gte: scores.today.momentum.periodStart, $lt: scores.today.momentum.periodEnd } }).lean();
  const completedHabits = await HabitLog.find({ user, isDeleted: false, status: "completed", date: { $gte: scores.today.momentum.periodStart, $lt: scores.today.momentum.periodEnd } }).lean();
  const goals = await Goal.find({ user, isDeleted: false, status: { $in: ["active", "not_started"] } }).limit(8).lean();
  return {
    completedTasks,
    completedHabits,
    goalProgress: goals.map((goal) => ({ title: goal.title, progress: goal.progress })),
    momentumScore: scores.today.momentum,
    lifeScore: scores.today.life,
    reflectionReminder: "What did you accomplish, learn, and improve today?",
    aiAdvice: scores.today.momentum.recommendations[0] || "Close the day with one honest reflection.",
    tomorrowPreview: []
  };
}

export async function generateWeeklyReview(user) {
  const scores = await getScoreDashboard(user, "weekly");
  const reflections = await Reflection.find({ user, isDeleted: false }).sort({ createdAt: -1 }).limit(7).lean();
  const habits = await Habit.find({ user, isDeleted: false }).sort({ currentStreak: -1 }).limit(5).lean();
  const goals = await Goal.find({ user, isDeleted: false }).sort({ progress: -1 }).limit(5).lean();
  return {
    bestAchievement: scores.today.momentum.reasons.find((reason) => reason.startsWith("+")) || "You kept showing up.",
    missedOpportunities: scores.today.momentum.reasons.filter((reason) => reason.startsWith("-")),
    momentumScoreTrend: scores.trends.momentum,
    lifeScoreTrend: scores.trends.life,
    moodTrend: reflections.map((reflection) => ({ mood: reflection.mood, sentiment: reflection.sentiment, createdAt: reflection.createdAt })),
    habitPerformance: habits,
    goalProgress: goals,
    aiRecommendations: scores.today.momentum.recommendations
  };
}

export async function generateMonthlyReview(user) {
  const scores = await getScoreDashboard(user, "monthly");
  const [wins, timeline, goals, habits] = await Promise.all([
    WinJournal.find({ user, isDeleted: false }).sort({ occurredAt: -1 }).limit(20).lean(),
    Timeline.find({ user, isDeleted: false }).sort({ occurredAt: -1 }).limit(30).lean(),
    Goal.find({ user, isDeleted: false }).sort({ progress: -1 }).limit(8).lean(),
    Habit.find({ user, isDeleted: false }).sort({ longestStreak: -1 }).limit(8).lean()
  ]);
  return {
    majorWins: wins,
    newAchievements: [],
    timelineSummary: timeline,
    winJournalSummary: wins.map((win) => win.title),
    bestHabit: habits[0] || null,
    mostImprovedArea: scores.today.life.recommendations[0] || "balance",
    aiReflection: scores.today.momentum.reasons.join(" "),
    futurePlan: scores.today.momentum.recommendations,
    goalProgress: goals
  };
}

export async function runAIAutomation(user) {
  const scores = await getScoreDashboard(user, "daily");
  const habits = await Habit.find({ user, isDeleted: false, status: "active" }).lean();
  const suggestions = [];
  for (const habit of habits.filter((item) => item.currentStreak && item.longestStreak && item.longestStreak - item.currentStreak <= 1)) {
    suggestions.push(
      await AISuggestion.create({
        user,
        title: `Protect your ${habit.title} streak`,
        body: `You're close to your longest streak for ${habit.title}. Would you like me to prioritize it in reminders?`,
        type: "habit_improvement",
        confidence: 0.82,
        decision: { requiresPermission: true, proposedAction: `Prioritize reminders for habit ${habit._id}` }
      })
    );
  }
  const report = await createScoreReport(user, "weekly");
  return { scores, suggestions, report };
}

export async function createCompanionMessage(user) {
  const advice = await generateCoachAdvice(user, "daily");
  return AISuggestion.create({
    user,
    title: "AI companion check-in",
    body: advice.motivation,
    type: "companion",
    confidence: 0.75,
    decision: { requiresPermission: false }
  });
}
