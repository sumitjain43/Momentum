import { connectDb } from "@/lib/db";
import { AISuggestion, AIPreferences } from "@/models/AIModels";
import { buildCoachContext } from "@/services/ai/coach.service";
import { generateGeminiText, parseJsonResponse } from "@/services/ai/gemini.service";
import { createMemory } from "@/services/ai/memory.service";

export async function listSuggestions(user, searchParams = {}) {
  await connectDb();
  const status = searchParams.get?.("status") || searchParams.status;
  const type = searchParams.get?.("type") || searchParams.type;
  const mode = searchParams.get?.("mode") || searchParams.mode;
  const search = (searchParams.get?.("q") || searchParams.q || "").trim();
  const limitValue = Number(searchParams.get?.("limit") || searchParams.limit || 100);
  const limit = Number.isFinite(limitValue) ? Math.min(Math.max(limitValue, 1), 200) : 100;
  const query = { user, isDeleted: false };

  if (mode === "active") {
    query.status = { $in: ["new", "bookmarked", "later", "snoozed"] };
  }
  if (status) query.status = status;
  if (type) query.type = type;
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: "i" } },
      { body: { $regex: search, $options: "i" } },
      { type: { $regex: search, $options: "i" } }
    ];
  }

  const sort = mode === "history" ? { createdAt: -1 } : { bookmarked: -1, dueAt: 1, createdAt: -1 };
  const items = await AISuggestion.find(query).sort(sort).limit(limit).lean();
  return { items };
}

function todayStart() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

function hasStudyFocus(preferences) {
  const focus = preferences?.studyFocus || {};
  return Boolean(focus.topic || focus.course || focus.syllabus || focus.goal);
}

function buildSuggestionPrompt(context, preferences) {
  const focus = preferences?.studyFocus || {};
  return `You are Momentum Brain, a live Gemini productivity and study coach.
Generate highly specific suggestions from the user's real history. Do not sound generic.
Return JSON only:
{
  "suggestions": [
    { "title": "", "body": "", "type": "study|planning|habit|goal|focus", "confidence": 0.75 }
  ],
  "milestones": [
    { "title": "", "body": "", "dueInDays": 3, "confidence": 0.78 }
  ],
  "quiz": {
    "title": "",
    "question": "",
    "options": ["", "", "", ""],
    "answerIndex": 0,
    "explanation": ""
  }
}

Study focus:
Topic: ${focus.topic || "not set"}
Course: ${focus.course || "not set"}
Syllabus: ${focus.syllabus || "not set"}
Goal: ${focus.goal || "not set"}
Level: ${focus.level || "not set"}

Scores:
${JSON.stringify(context.scores.today)}

Recent tasks:
${context.tasks.map((item) => `${item.title} | ${item.status} | ${item.deadline || ""}`).join("\n") || "No tasks yet."}

Daily task history pattern:
${context.tasks.map((item) => `${item.title} was ${item.status}${item.completedAt ? ` on ${item.completedAt}` : ""}${item.completionPercentage ? ` at ${item.completionPercentage}%` : ""}`).join("\n") || "No task history yet."}

Recent habits:
${context.habits.map((item) => `${item.title} | ${item.status} | streak ${item.currentStreak || 0}`).join("\n") || "No habits yet."}

Goals:
${context.goals.map((item) => `${item.title} | ${item.progress || 0}% | ${item.status}`).join("\n") || "No goals yet."}

Memories:
${context.memories.map((item) => `${item.title}: ${item.description}`).join("\n") || "No memories yet."}`;
}

function localQuiz(preferences) {
  const focus = preferences?.studyFocus || {};
  const topic = focus.topic || focus.course || "your current focus";
  return {
    title: `${topic} check-in quiz`,
    question: `Which next step best improves retention for ${topic}?`,
    options: ["Review mistakes and recall without notes", "Only reread the chapter", "Skip practice until the exam", "Change topics immediately"],
    answerIndex: 0,
    explanation: "Active recall plus mistake review usually improves retention better than passive rereading."
  };
}

function localMilestones(preferences, context) {
  const focus = preferences?.studyFocus || {};
  const topic = focus.topic || focus.course || "your study focus";
  const completedTasks = context.tasks.filter((item) => item.status === "completed" || item.completedAt);
  const openTasks = context.tasks.filter((item) => !["completed", "done", "archived"].includes(item.status));
  const nextTask = openTasks[0]?.title;

  return [
    {
      title: `Stabilize ${topic}`,
      body: nextTask
        ? `Use your recent task history to finish "${nextTask}", then write down the mistakes or doubts that remain.`
        : `Create one daily task for ${topic}, complete it, and write down the mistakes or doubts that remain.`,
      dueInDays: 1,
      confidence: 0.78
    },
    {
      title: `Practice checkpoint`,
      body: completedTasks.length
        ? `You have ${completedTasks.length} recent completed task${completedTasks.length === 1 ? "" : "s"}. Convert that progress into a timed practice set or recall session.`
        : `After two study tasks are completed, take a short quiz or timed practice set from your saved syllabus.`,
      dueInDays: 3,
      confidence: 0.74
    },
    {
      title: `Review and plan next block`,
      body: `Review ${topic}, update weak areas from the syllabus, and choose the next three daily tasks from your goal.`,
      dueInDays: 7,
      confidence: 0.72
    }
  ];
}

export async function ensureLiveSuggestions(user) {
  await connectDb();
  const preferences = await getAIPreferences(user);
  const recentCutoff = todayStart();
  const quizCutoff = new Date(Date.now() - 6 * 60 * 60 * 1000);
  const [recentSuggestions, recentQuiz, recentMilestones] = await Promise.all([
    AISuggestion.countDocuments({ user, isDeleted: false, source: "gemini", type: { $nin: ["quiz", "milestone"] }, createdAt: { $gte: recentCutoff } }),
    AISuggestion.findOne({ user, isDeleted: false, type: "quiz", createdAt: { $gte: quizCutoff } }).lean(),
    AISuggestion.countDocuments({ user, isDeleted: false, type: "milestone", createdAt: { $gte: recentCutoff } })
  ]);

  if (recentSuggestions >= 3 && recentQuiz && recentMilestones >= 3) return { generated: false, needsFocus: !hasStudyFocus(preferences) };

  const context = await buildCoachContext(user, "daily");
  let generated = { suggestions: [], milestones: [], quiz: localQuiz(preferences) };

  try {
    const result = await generateGeminiText(buildSuggestionPrompt(context, preferences), {
      responseMimeType: "application/json",
      temperature: 0.45,
      maxOutputTokens: 1600
    });
    generated = parseJsonResponse(result.text, generated);
  } catch {
    generated.suggestions = [];
  }

  const writes = [];
  if (recentSuggestions < 3) {
    const suggestionItems = generated.suggestions?.length ? generated.suggestions : [];
    writes.push(
      ...(suggestionItems.slice(0, 3 - recentSuggestions).map((item) =>
        AISuggestion.create({
          user,
          title: item.title || "AI focus suggestion",
          body: item.body || "Use your latest activity to choose one focused next action.",
          type: item.type || "focus",
          confidence: item.confidence || 0.72,
          source: "gemini",
          metadata: { studyFocus: preferences.studyFocus || {}, generatedFor: "ai-dashboard" }
        })
      ))
    );
  }

  const milestoneItems = generated.milestones?.length ? generated.milestones : localMilestones(preferences, context);
  if (recentMilestones < 3) {
    writes.push(
      ...(milestoneItems.slice(0, 3 - recentMilestones).map((item, index) =>
        AISuggestion.create({
          user,
          title: item.title || "Upcoming study milestone",
          body: item.body || "Use your latest task history to choose the next checkpoint.",
          type: "milestone",
          confidence: item.confidence || 0.74,
          dueAt: new Date(Date.now() + (Number(item.dueInDays) || index + 1) * 24 * 60 * 60 * 1000),
          source: "gemini",
          metadata: { studyFocus: preferences.studyFocus || {}, generatedFor: "ai-dashboard", basedOn: "study_focus_and_daily_tasks" }
        })
      ))
    );
  }

  if (!recentQuiz && generated.quiz?.question) {
    writes.push(
      AISuggestion.create({
        user,
        title: generated.quiz.title || "AI suggested quiz",
        body: generated.quiz.question,
        type: "quiz",
        confidence: 0.82,
        dueAt: new Date(Date.now() + 6 * 60 * 60 * 1000),
        source: "gemini",
        metadata: {
          quiz: {
            options: generated.quiz.options || [],
            answerIndex: Number(generated.quiz.answerIndex) || 0,
            explanation: generated.quiz.explanation || ""
          },
          studyFocus: preferences.studyFocus || {},
          premiumFeature: "ai_suggested_quiz"
        }
      })
    );
  }

  await Promise.all(writes);
  return { generated: writes.length > 0, needsFocus: !hasStudyFocus(preferences) };
}

export async function createSuggestion(user, data) {
  await connectDb();
  return AISuggestion.create({ ...data, user });
}

export async function respondToSuggestion(user, id, action, payload = {}) {
  await connectDb();
  const updates = {
    accept: { status: "accepted", "decision.response": "accept", "decision.acceptedAt": new Date(), "decision.respondedAt": new Date() },
    reject: { status: "rejected", "decision.response": "reject", "decision.rejectedAt": new Date(), "decision.respondedAt": new Date() },
    later: { status: "later", "decision.response": "later", "decision.respondedAt": new Date() },
    another: { status: "new", "decision.response": "another", "decision.respondedAt": new Date() },
    snooze: { status: "snoozed", snoozedUntil: payload.snoozedUntil ? new Date(payload.snoozedUntil) : new Date(Date.now() + 24 * 60 * 60 * 1000) },
    bookmark: { status: "bookmarked", bookmarked: true },
    unbookmark: { status: "new", bookmarked: false }
  };
  const item = await AISuggestion.findOneAndUpdate({ _id: id, user, isDeleted: false }, updates[action] || updates.later, { new: true });
  if (item?.status === "accepted") {
    await createMemory(user, {
      title: `Accepted suggestion: ${item.title}`,
      description: item.body,
      importance: 6,
      category: "preferences",
      source: { type: "ai_suggestion", refId: item._id, excerpt: item.body },
      aiConfidence: item.confidence || 0.7
    });
  }
  return item;
}

export async function getAIPreferences(user) {
  await connectDb();
  return AIPreferences.findOneAndUpdate({ user, isDeleted: false }, { user }, { upsert: true, new: true, setDefaultsOnInsert: true });
}

export async function updateAIPreferences(user, data) {
  await connectDb();
  return AIPreferences.findOneAndUpdate({ user, isDeleted: false }, { $set: data }, { upsert: true, new: true, setDefaultsOnInsert: true });
}
