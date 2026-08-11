import { connectDb } from "@/lib/db";
import { ActivityLog } from "@/models/ActivityLog";
import { AIReport, FocusScore, LifeScore, MomentumScore, ProductivityScore, Reflection } from "@/models/AIModels";
import { CalendarEvent } from "@/models/CalendarEvent";
import { Goal } from "@/models/Goal";
import { Habit } from "@/models/Habit";
import { HabitLog } from "@/models/HabitLog";
import { Task } from "@/models/Task";

function clampScore(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function startOfDay(date = new Date()) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

function addDays(date, amount) {
  const value = new Date(date);
  value.setDate(value.getDate() + amount);
  return value;
}

function rangeForPeriod(period = "daily", anchor = new Date()) {
  const start = startOfDay(anchor);
  if (period === "weekly") {
    const day = start.getDay();
    start.setDate(start.getDate() - day);
    return { start, end: addDays(start, 7) };
  }
  if (period === "monthly") {
    start.setDate(1);
    return { start, end: new Date(start.getFullYear(), start.getMonth() + 1, 1) };
  }
  if (period === "yearly") {
    start.setMonth(0, 1);
    return { start, end: new Date(start.getFullYear() + 1, 0, 1) };
  }
  return { start, end: addDays(start, 1) };
}

function percent(part, total) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

function average(values) {
  const valid = values.filter((value) => Number.isFinite(value));
  return valid.length ? valid.reduce((sum, value) => sum + value, 0) / valid.length : 0;
}

function scoreTrend(items) {
  return items.map((item) => ({
    score: item.score,
    period: item.period,
    calculatedAt: item.calculatedAt,
    reasons: item.reasons,
    factors: item.factors
  }));
}

async function collectScoreInputs(user, period = "daily", anchor = new Date()) {
  await connectDb();
  const { start, end } = rangeForPeriod(period, anchor);
  const previousStart = new Date(start);
  previousStart.setTime(start.getTime() - (end.getTime() - start.getTime()));

  const [
    tasks,
    previousTasks,
    habits,
    habitLogs,
    goals,
    reflections,
    calendarEvents,
    activity,
    recentScores
  ] = await Promise.all([
    Task.find({ user, isDeleted: false, createdAt: { $lt: end }, $or: [{ deadline: null }, { deadline: { $gte: start, $lt: end } }, { completedAt: { $gte: start, $lt: end } }] }).lean(),
    Task.find({ user, isDeleted: false, createdAt: { $lt: start }, $or: [{ deadline: { $gte: previousStart, $lt: start } }, { completedAt: { $gte: previousStart, $lt: start } }] }).lean(),
    Habit.find({ user, isDeleted: false, status: "active" }).lean(),
    HabitLog.find({ user, isDeleted: false, date: { $gte: start, $lt: end } }).lean(),
    Goal.find({ user, isDeleted: false }).lean(),
    Reflection.find({ user, isDeleted: false, createdAt: { $gte: start, $lt: end } }).lean(),
    CalendarEvent.find({ user, isDeleted: false, start: { $gte: start, $lt: end } }).lean(),
    ActivityLog.find({ user, isDeleted: false, occurredAt: { $gte: start, $lt: end } }).sort({ occurredAt: -1 }).lean(),
    MomentumScore.find({ user, isDeleted: false }).sort({ calculatedAt: -1 }).limit(30).lean()
  ]);

  return { start, end, previousStart, tasks, previousTasks, habits, habitLogs, goals, reflections, calendarEvents, activity, recentScores };
}

export async function recordMomentumScore(user, score, factors = {}, meta = {}) {
  await connectDb();
  return MomentumScore.create({ user, score, factors, ...meta });
}

export async function recordLifeScore(user, score, factors = {}, meta = {}) {
  await connectDb();
  return LifeScore.create({ user, score, factors, ...meta });
}

export async function calculateMomentumScore(user, period = "daily", anchor = new Date()) {
  const inputs = await collectScoreInputs(user, period, anchor);
  const completedTasks = inputs.tasks.filter((task) => task.status === "completed").length;
  const missedTasks = inputs.tasks.filter((task) => task.status !== "completed" && task.deadline && new Date(task.deadline) < inputs.end).length;
  const completedHabits = inputs.habitLogs.filter((log) => log.status === "completed").length;
  const missedHabits = inputs.habitLogs.filter((log) => ["missed", "skipped"].includes(log.status)).length;
  const completedGoals = inputs.goals.filter((goal) => {
    if (goal.status !== "completed" || !goal.completedAt) return false;
    const completedAt = new Date(goal.completedAt);
    return completedAt >= inputs.start && completedAt < inputs.end;
  }).length;
  const activeGoals = inputs.goals.filter((goal) => ["active", "not_started"].includes(goal.status));
  const currentStreak = Math.max(0, ...inputs.habits.map((habit) => habit.currentStreak || 0));
  const longestStreak = Math.max(0, ...inputs.habits.map((habit) => habit.longestStreak || 0));

  const taskScore = percent(completedTasks, inputs.tasks.length);
  const habitScore = percent(completedHabits, completedHabits + missedHabits || inputs.habits.length);
  const goalScore = activeGoals.length ? average(activeGoals.map((goal) => goal.progress || 0)) : completedGoals ? 100 : 0;
  const reflectionScore = inputs.reflections.length ? 100 : 0;
  const consistencyScore = clampScore(average([taskScore, habitScore, currentStreak ? Math.min(currentStreak * 10, 100) : 0]));
  const score = clampScore(taskScore * 0.28 + habitScore * 0.22 + goalScore * 0.18 + consistencyScore * 0.16 + reflectionScore * 0.08 + Math.min(completedGoals * 12, 8) - missedTasks * 4);

  const reasons = [
    completedTasks ? `+ Completed ${completedTasks} task${completedTasks === 1 ? "" : "s"}` : "- No completed tasks in this period",
    completedHabits ? `+ Completed ${completedHabits} habit check-in${completedHabits === 1 ? "" : "s"}` : "- No completed habits logged",
    inputs.reflections.length ? "+ Added a daily reflection" : "- Missed daily reflection",
    missedTasks ? `- ${missedTasks} missed task${missedTasks === 1 ? "" : "s"}` : "+ No overdue tasks in this period",
    currentStreak ? `+ Current streak is ${currentStreak}` : "- No active streak yet"
  ];

  const recommendations = [];
  if (missedTasks) recommendations.push("Reschedule missed tasks into a smaller next action.");
  if (!inputs.reflections.length) recommendations.push("Add an evening reflection to improve self-awareness and score stability.");
  if (habitScore < 70) recommendations.push("Pick one habit to protect tomorrow before adding anything new.");

  return MomentumScore.create({
    user,
    score,
    period,
    periodStart: inputs.start,
    periodEnd: inputs.end,
    factors: {
      taskCompletion: taskScore,
      habitCompletion: habitScore,
      goalProgress: Math.round(goalScore),
      currentStreak,
      longestStreak,
      dailyReflection: Boolean(inputs.reflections.length),
      consistency: consistencyScore,
      focusSessions: 0,
      missedTasks,
      completedGoals,
      sleepData: null,
      workoutData: null
    },
    reasons,
    recommendations
  });
}

export async function calculateLifeScore(user, period = "daily", anchor = new Date()) {
  const inputs = await collectScoreInputs(user, period, anchor);
  const productivity = percent(inputs.tasks.filter((task) => task.status === "completed").length, inputs.tasks.length);
  const discipline = percent(inputs.habitLogs.filter((log) => log.status === "completed").length, inputs.habitLogs.length || inputs.habits.length);
  const learningSignals = inputs.tasks.filter((task) => /study|learn|course|read|gate|exam/i.test(`${task.title} ${task.description}`)).length;
  const healthSignals = inputs.habitLogs.filter((log) => /workout|sleep|walk|health|gym/i.test(log.notes || "")).length;
  const relationshipSignals = inputs.reflections.filter((reflection) => /friend|family|girlfriend|boyfriend|relationship|happy/i.test(reflection.content)).length;
  const mood = inputs.reflections.length ? clampScore(((average(inputs.reflections.map((reflection) => reflection.sentiment || 0)) + 1) / 2) * 100) : 50;
  const goalProgress = average(inputs.goals.filter((goal) => goal.status !== "archived").map((goal) => goal.progress || 0));
  const categories = {
    health: healthSignals ? 75 : 45,
    learning: learningSignals ? 80 : 50,
    discipline,
    mindfulness: inputs.reflections.length ? 85 : 40,
    relationships: relationshipSignals ? 75 : 50,
    productivity,
    goalProgress: Math.round(goalProgress),
    mood,
    balance: clampScore(average([productivity, discipline, mood, goalProgress]))
  };
  const score = clampScore(average(Object.values(categories)));
  const recommendations = Object.entries(categories)
    .filter(([, value]) => value < 65)
    .map(([category]) => `Improve ${category} with one small intentional action tomorrow.`);

  return LifeScore.create({
    user,
    score,
    period,
    periodStart: inputs.start,
    periodEnd: inputs.end,
    factors: categories,
    reasons: [`Life Score is based on ${Object.keys(categories).join(", ")}.`],
    recommendations
  });
}

export async function calculateProductivityScore(user, period = "daily", anchor = new Date()) {
  const inputs = await collectScoreInputs(user, period, anchor);
  const taskCompletion = percent(inputs.tasks.filter((task) => task.status === "completed").length, inputs.tasks.length);
  const previousTaskCompletion = percent(inputs.previousTasks.filter((task) => task.status === "completed").length, inputs.previousTasks.length);
  const activityScore = Math.min(inputs.activity.length * 8, 100);
  const calendarLoadScore = inputs.calendarEvents.length > 8 ? 65 : 85;
  const score = clampScore(average([taskCompletion, activityScore, calendarLoadScore]));
  const delta = score - previousTaskCompletion;

  return ProductivityScore.create({
    user,
    score,
    period,
    periodStart: inputs.start,
    periodEnd: inputs.end,
    factors: { taskCompletion, activityScore, calendarLoadScore },
    reasons: [`Task completion was ${taskCompletion}%`, `Activity signal was ${activityScore}%`],
    recommendations: taskCompletion < 70 ? ["Reduce the plan to the three most important tasks."] : ["Protect your current execution rhythm."],
    comparison: { previousScore: previousTaskCompletion, delta, label: delta > 5 ? "up" : delta < -5 ? "down" : "steady" }
  });
}

export async function calculateFocusScore(user, period = "daily", anchor = new Date()) {
  const inputs = await collectScoreInputs(user, period, anchor);
  const focusActivities = inputs.activity.filter((item) => /focus|deep work|study session|pomodoro/i.test(`${item.action} ${item.message}`));
  const completedFocusSessions = focusActivities.filter((item) => /completed|done|finish/i.test(`${item.action} ${item.message}`)).length;
  const interruptedSessions = focusActivities.filter((item) => /interrupt|missed|skipped|cancel/i.test(`${item.action} ${item.message}`)).length;
  const averageFocusDuration = Math.round(average(focusActivities.map((item) => item.metadata?.duration || item.metadata?.minutes || 0)));
  const score = clampScore(completedFocusSessions * 18 + Math.min(averageFocusDuration, 90) - interruptedSessions * 12);
  const betterTimes = inputs.activity
    .filter((item) => /task.completed|habit.completed|completed/i.test(item.action))
    .map((item) => new Date(item.occurredAt).getHours())
    .filter((hour) => Number.isFinite(hour));
  const bestHour = betterTimes.length ? Math.round(average(betterTimes)) : null;
  const recommendationTime = bestHour === null ? "evening" : `${String(bestHour).padStart(2, "0")}:00`;

  return FocusScore.create({
    user,
    score,
    period,
    periodStart: inputs.start,
    periodEnd: inputs.end,
    factors: { deepWorkSessions: focusActivities.length, completedFocusSessions, interruptedSessions, averageFocusDuration },
    reasons: [`Tracked ${focusActivities.length} focus signal${focusActivities.length === 1 ? "" : "s"}.`],
    recommendations: [`Try one protected focus block around ${recommendationTime}.`],
    deepWorkSessions: focusActivities.length,
    completedFocusSessions,
    interruptedSessions,
    averageFocusDuration,
    betterStudyTimes: [recommendationTime],
    betterWorkTimes: [recommendationTime]
  });
}

export async function getScoreDashboard(user, period = "daily") {
  await connectDb();
  const [momentum, life, productivity, focus, momentumTrend, lifeTrend, productivityTrend, focusTrend] = await Promise.all([
    calculateMomentumScore(user, period),
    calculateLifeScore(user, period),
    calculateProductivityScore(user, period),
    calculateFocusScore(user, period),
    MomentumScore.find({ user, isDeleted: false }).sort({ calculatedAt: -1 }).limit(365).lean(),
    LifeScore.find({ user, isDeleted: false }).sort({ calculatedAt: -1 }).limit(365).lean(),
    ProductivityScore.find({ user, isDeleted: false }).sort({ calculatedAt: -1 }).limit(365).lean(),
    FocusScore.find({ user, isDeleted: false }).sort({ calculatedAt: -1 }).limit(365).lean()
  ]);

  return {
    today: { momentum, life, productivity, focus },
    trends: {
      momentum: scoreTrend(momentumTrend),
      life: scoreTrend(lifeTrend),
      productivity: scoreTrend(productivityTrend),
      focus: scoreTrend(focusTrend)
    }
  };
}

export async function createScoreReport(user, period = "weekly") {
  const dashboard = await getScoreDashboard(user, period);
  return AIReport.create({
    user,
    title: `${period} growth report`,
    reportType: `${period}.score`,
    periodStart: dashboard.today.momentum.periodStart,
    periodEnd: dashboard.today.momentum.periodEnd,
    summary: `Momentum ${dashboard.today.momentum.score}, Life ${dashboard.today.life.score}, Productivity ${dashboard.today.productivity.score}, Focus ${dashboard.today.focus.score}.`,
    insights: [...dashboard.today.momentum.reasons, ...dashboard.today.life.recommendations],
    metrics: dashboard.today
  });
}
