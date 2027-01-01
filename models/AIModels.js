import mongoose from "mongoose";

import { ObjectId, ownedFields, registerModel, schemaOptions } from "@/models/schema-helpers";

export const memoryCategories = [
  "personal",
  "education",
  "career",
  "relationships",
  "health",
  "finance",
  "travel",
  "goals",
  "habits",
  "preferences",
  "other"
];

const SourceSchema = new mongoose.Schema(
  {
    type: { type: String, trim: true, default: "manual", index: true },
    refId: { type: ObjectId, default: null },
    excerpt: { type: String, trim: true, default: "" }
  },
  { _id: false }
);

const ContextRefsSchema = new mongoose.Schema(
  {
    goal: { type: ObjectId, ref: "Goal", default: null, index: true },
    task: { type: ObjectId, ref: "Task", default: null, index: true },
    habit: { type: ObjectId, ref: "Habit", default: null, index: true }
  },
  { _id: false }
);

const AIMemorySchema = new mongoose.Schema(
  {
    ...ownedFields,
    title: { type: String, required: true, trim: true, maxlength: 180, text: true },
    description: { type: String, required: true, trim: true, maxlength: 2000, text: true },
    importance: { type: Number, min: 1, max: 10, default: 5, index: true },
    category: { type: String, enum: memoryCategories, default: "other", index: true },
    date: { type: Date, default: null, index: true },
    relatedGoal: { type: ObjectId, ref: "Goal", default: null, index: true },
    relatedTask: { type: ObjectId, ref: "Task", default: null, index: true },
    relatedHabit: { type: ObjectId, ref: "Habit", default: null, index: true },
    futureReminder: { type: Date, default: null, index: true },
    expiresAt: { type: Date, default: null, index: true },
    aiConfidence: { type: Number, min: 0, max: 1, default: 0.7 },
    pinned: { type: Boolean, default: false, index: true },
    source: { type: SourceSchema, default: () => ({}) },
    tags: [{ type: String, trim: true, lowercase: true, index: true }]
  },
  schemaOptions({ collection: "ai_memories" })
);

AIMemorySchema.index({ user: 1, category: 1, pinned: -1, isDeleted: 1 });
AIMemorySchema.index({ user: 1, futureReminder: 1, isDeleted: 1 });
AIMemorySchema.index({ title: "text", description: "text", tags: "text" });

const ReflectionSchema = new mongoose.Schema(
  {
    ...ownedFields,
    content: { type: String, required: true, trim: true, text: true },
    mood: { type: String, trim: true, default: "", index: true },
    sentiment: { type: Number, min: -1, max: 1, default: 0 },
    extractedMemoryIds: [{ type: ObjectId, ref: "AIMemory" }],
    aiSummary: { type: String, trim: true, default: "" }
  },
  schemaOptions({ collection: "reflections" })
);

ReflectionSchema.index({ user: 1, createdAt: -1, isDeleted: 1 });
ReflectionSchema.index({ content: "text", aiSummary: "text" });

const TimelineSchema = new mongoose.Schema(
  {
    ...ownedFields,
    title: { type: String, required: true, trim: true, text: true },
    description: { type: String, trim: true, default: "", text: true },
    eventType: { type: String, trim: true, default: "memory", index: true },
    occurredAt: { type: Date, default: Date.now, index: true },
    memory: { type: ObjectId, ref: "AIMemory", default: null, index: true },
    context: { type: ContextRefsSchema, default: () => ({}) }
  },
  schemaOptions({ collection: "timeline" })
);

TimelineSchema.index({ user: 1, occurredAt: -1, eventType: 1, isDeleted: 1 });

const WinJournalSchema = new mongoose.Schema(
  {
    ...ownedFields,
    title: { type: String, required: true, trim: true, text: true },
    description: { type: String, trim: true, default: "", text: true },
    impact: { type: String, enum: ["small", "medium", "large"], default: "small", index: true },
    occurredAt: { type: Date, default: Date.now, index: true }
  },
  schemaOptions({ collection: "win_journal" })
);

WinJournalSchema.index({ user: 1, occurredAt: -1, isDeleted: 1 });

const AIConversationSchema = new mongoose.Schema(
  {
    ...ownedFields,
    title: { type: String, trim: true, default: "Momentum chat", text: true },
    messages: [
      {
        role: { type: String, enum: ["system", "user", "assistant"], required: true },
        content: { type: String, required: true, trim: true },
        createdAt: { type: Date, default: Date.now }
      }
    ],
    summary: { type: String, trim: true, default: "", text: true }
  },
  schemaOptions({ collection: "ai_conversations" })
);

AIConversationSchema.index({ user: 1, updatedAt: -1, isDeleted: 1 });

const AISuggestionSchema = new mongoose.Schema(
  {
    ...ownedFields,
    title: { type: String, required: true, trim: true, text: true },
    body: { type: String, required: true, trim: true, text: true },
    type: { type: String, trim: true, default: "general", index: true },
    status: { type: String, enum: ["new", "accepted", "rejected", "dismissed", "snoozed", "bookmarked", "later", "done"], default: "new", index: true },
    confidence: { type: Number, min: 0, max: 1, default: 0.7 },
    dueAt: { type: Date, default: null, index: true },
    snoozedUntil: { type: Date, default: null, index: true },
    bookmarked: { type: Boolean, default: false, index: true },
    decision: {
      requiresPermission: { type: Boolean, default: true },
      proposedAction: { type: String, trim: true, default: "" },
      acceptedAt: { type: Date, default: null },
      rejectedAt: { type: Date, default: null },
      respondedAt: { type: Date, default: null },
      response: { type: String, enum: ["accept", "reject", "later", "another", ""], default: "" }
    },
    source: { type: String, trim: true, default: "ai", index: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: () => ({}) }
  },
  schemaOptions({ collection: "ai_suggestions" })
);

AISuggestionSchema.index({ user: 1, status: 1, dueAt: 1, isDeleted: 1 });
AISuggestionSchema.index({ user: 1, type: 1, bookmarked: 1, isDeleted: 1 });

const AIReportSchema = new mongoose.Schema(
  {
    ...ownedFields,
    title: { type: String, required: true, trim: true, text: true },
    reportType: { type: String, trim: true, default: "weekly", index: true },
    periodStart: { type: Date, default: null, index: true },
    periodEnd: { type: Date, default: null, index: true },
    summary: { type: String, required: true, trim: true, text: true },
    insights: [{ type: String, trim: true }],
    metrics: { type: mongoose.Schema.Types.Mixed, default: () => ({}) }
  },
  schemaOptions({ collection: "ai_reports" })
);

AIReportSchema.index({ user: 1, reportType: 1, periodEnd: -1, isDeleted: 1 });

const ScoreSchema = new mongoose.Schema(
  {
    ...ownedFields,
    score: { type: Number, min: 0, max: 100, required: true, index: true },
    period: { type: String, enum: ["daily", "weekly", "monthly", "yearly"], default: "daily", index: true },
    periodStart: { type: Date, default: null, index: true },
    periodEnd: { type: Date, default: null, index: true },
    factors: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    reasons: [{ type: String, trim: true }],
    recommendations: [{ type: String, trim: true }],
    calculatedAt: { type: Date, default: Date.now, index: true }
  },
  schemaOptions()
);

ScoreSchema.index({ user: 1, period: 1, calculatedAt: -1, isDeleted: 1 });

const ProductivityScoreSchema = ScoreSchema.clone().set("collection", "productivity_scores");
ProductivityScoreSchema.add({
  comparison: {
    previousScore: { type: Number, min: 0, max: 100, default: null },
    delta: { type: Number, default: 0 },
    label: { type: String, trim: true, default: "steady" }
  }
});

const FocusScoreSchema = ScoreSchema.clone().set("collection", "focus_scores");
FocusScoreSchema.add({
  deepWorkSessions: { type: Number, min: 0, default: 0 },
  completedFocusSessions: { type: Number, min: 0, default: 0 },
  interruptedSessions: { type: Number, min: 0, default: 0 },
  averageFocusDuration: { type: Number, min: 0, default: 0 },
  betterStudyTimes: [{ type: String, trim: true }],
  betterWorkTimes: [{ type: String, trim: true }]
});

const AIPreferencesSchema = new mongoose.Schema(
  {
    ...ownedFields,
    tone: { type: String, enum: ["balanced", "direct", "gentle", "coach"], default: "balanced" },
    personality: { type: String, enum: ["friendly", "professional", "strict_coach", "funny", "motivational", "calm", "minimal"], default: "friendly", index: true },
    coachStyle: { type: String, enum: ["supportive", "accountability", "mentor", "minimal"], default: "supportive" },
    proactiveSuggestions: { type: Boolean, default: true, index: true },
    memoryExtraction: { type: Boolean, default: true, index: true },
    memoryMode: { type: String, enum: ["full", "important_only", "off"], default: "full", index: true },
    suggestionFrequency: { type: String, enum: ["low", "normal", "high"], default: "normal" },
    reminderFrequency: { type: String, enum: ["low", "normal", "high"], default: "normal" },
    categories: [{ type: String, enum: memoryCategories }],
    studyFocus: {
      topic: { type: String, trim: true, default: "" },
      course: { type: String, trim: true, default: "" },
      syllabus: { type: String, trim: true, default: "" },
      goal: { type: String, trim: true, default: "" },
      level: { type: String, trim: true, default: "" }
    },
    quietHours: {
      start: { type: String, trim: true, default: "" },
      end: { type: String, trim: true, default: "" }
    },
    notifications: {
      email: { type: Boolean, default: false },
      sms: { type: Boolean, default: false },
      whatsapp: { type: Boolean, default: false },
      push: { type: Boolean, default: false },
      browser: { type: Boolean, default: true },
      reminderTimes: [{ type: String, trim: true }],
      categories: [{ type: String, trim: true }]
    },
    privacy: {
      storeMemories: { type: Boolean, default: true },
      storeTimeline: { type: Boolean, default: true },
      storeConversations: { type: Boolean, default: true },
      storeSuggestions: { type: Boolean, default: true },
      storePromptHistory: { type: Boolean, default: true }
    },
    voice: {
      inputEnabled: { type: Boolean, default: false },
      outputEnabled: { type: Boolean, default: false },
      voiceName: { type: String, trim: true, default: "" }
    }
  },
  schemaOptions({ collection: "ai_preferences" })
);

AIPreferencesSchema.index({ user: 1, isDeleted: 1 }, { unique: true });

const RecommendationHistorySchema = new mongoose.Schema(
  {
    ...ownedFields,
    recommendationType: { type: String, trim: true, default: "general", index: true },
    input: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    output: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    accepted: { type: Boolean, default: false, index: true }
  },
  schemaOptions({ collection: "recommendation_history" })
);

RecommendationHistorySchema.index({ user: 1, recommendationType: 1, createdAt: -1, isDeleted: 1 });

const PromptHistorySchema = new mongoose.Schema(
  {
    ...ownedFields,
    provider: { type: String, trim: true, default: "gemini", index: true },
    model: { type: String, trim: true, default: "" },
    purpose: { type: String, trim: true, default: "general", index: true },
    prompt: { type: String, required: true, trim: true },
    response: { type: String, trim: true, default: "" },
    tokens: { type: Number, min: 0, default: 0 },
    status: { type: String, enum: ["success", "error"], default: "success", index: true }
  },
  schemaOptions({ collection: "prompt_history" })
);

PromptHistorySchema.index({ user: 1, purpose: 1, createdAt: -1, isDeleted: 1 });

export const AIMemory = registerModel("AIMemory", AIMemorySchema);
export const Reflection = registerModel("Reflection", ReflectionSchema);
export const Timeline = registerModel("Timeline", TimelineSchema);
export const WinJournal = registerModel("WinJournal", WinJournalSchema);
export const AIConversation = registerModel("AIConversation", AIConversationSchema);
export const AISuggestion = registerModel("AISuggestion", AISuggestionSchema);
export const AIReport = registerModel("AIReport", AIReportSchema);
export const MomentumScore = registerModel("MomentumScore", ScoreSchema.clone().set("collection", "momentum_scores"));
export const LifeScore = registerModel("LifeScore", ScoreSchema.clone().set("collection", "life_scores"));
export const ProductivityScore = registerModel("ProductivityScore", ProductivityScoreSchema);
export const FocusScore = registerModel("FocusScore", FocusScoreSchema);
export const AIPreferences = registerModel("AIPreferences", AIPreferencesSchema);
export const RecommendationHistory = registerModel("RecommendationHistory", RecommendationHistorySchema);
export const PromptHistory = registerModel("PromptHistory", PromptHistorySchema);
