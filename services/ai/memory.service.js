import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { AIMemory, PromptHistory, Timeline, memoryCategories } from "@/models/AIModels";
import { generateGeminiText, parseJsonResponse } from "@/services/ai/gemini.service";
import crypto from "node:crypto";

const eventPatterns = [
  { pattern: /\b(birthday|anniversary)\b/i, category: "personal", importance: 8 },
  { pattern: /\b(exam|gate|test|quiz)\b/i, category: "education", importance: 8 },
  { pattern: /\b(interview|job|career|developer|project)\b/i, category: "career", importance: 7 },
  { pattern: /\b(girlfriend|boyfriend|friend|family|relationship)\b/i, category: "relationships", importance: 7 },
  { pattern: /\b(workout|health|sleep|gym|medicine)\b/i, category: "health", importance: 6 },
  { pattern: /\b(save|salary|money|finance|budget)\b/i, category: "finance", importance: 6 },
  { pattern: /\b(trip|travel|flight|hotel)\b/i, category: "travel", importance: 6 },
  { pattern: /\b(goal|want to|plan to|become)\b/i, category: "goals", importance: 7 },
  { pattern: /\b(usually|prefer|like|don't like|do not like|better at)\b/i, category: "preferences", importance: 6 }
];

function normalizeCategory(category) {
  const value = String(category || "other").toLowerCase();
  return memoryCategories.includes(value) ? value : "other";
}

function fallbackExtract(input) {
  const text = String(input || "").trim();
  if (!text) return [];
  const matched = eventPatterns.find((item) => item.pattern.test(text));
  if (!matched) return [];
  return [
    {
      title: text.length > 80 ? `${text.slice(0, 77)}...` : text,
      description: text,
      importance: matched.importance,
      category: matched.category,
      date: null,
      futureReminder: null,
      aiConfidence: 0.55,
      tags: []
    }
  ];
}

function buildExtractionPrompt(text) {
  return `Extract durable user memories from this Momentum reflection or chat message.
Return only valid JSON as an array. Each item must include:
title, description, importance 1-10, category, date ISO string or null, futureReminder ISO string or null, aiConfidence 0-1, tags array.
Allowed categories: ${memoryCategories.join(", ")}.
Only include information worth remembering long-term, such as birthdays, exams, trips, meetings, projects, goals, habits, preferences, health, relationships, finance, and career.

User text:
${text}`;
}

function getSearchParam(searchParams, key, fallback = undefined) {
  if (searchParams?.get) return searchParams.get(key) ?? fallback;
  return searchParams?.[key] ?? fallback;
}

export async function listMemories(user, searchParams = {}) {
  await connectDb();
  const page = Math.max(Number(getSearchParam(searchParams, "page", 1)), 1);
  const limit = Math.min(Math.max(Number(getSearchParam(searchParams, "limit", 20)), 1), 100);
  const query = { user, isDeleted: false, $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] };
  const category = getSearchParam(searchParams, "category");
  const pinned = getSearchParam(searchParams, "pinned");
  const q = getSearchParam(searchParams, "q") || getSearchParam(searchParams, "search");

  if (category) query.category = normalizeCategory(category);
  if (pinned === "true") query.pinned = true;
  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    query.$or = [{ title: regex }, { description: regex }, { tags: regex }];
  }

  const [items, total] = await Promise.all([
    AIMemory.find(query).sort({ pinned: -1, importance: -1, date: 1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    AIMemory.countDocuments(query)
  ]);

  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function createMemory(user, data) {
  await connectDb();
  const memory = await AIMemory.create({
    ...data,
    user,
    category: normalizeCategory(data.category),
    source: data.source || { type: "manual" }
  });
  await Timeline.create({
    user,
    title: memory.title,
    description: memory.description,
    eventType: "memory.created",
    occurredAt: memory.date || new Date(),
    memory: memory._id,
    context: { goal: memory.relatedGoal, task: memory.relatedTask, habit: memory.relatedHabit }
  });
  return memory;
}

export async function updateMemory(user, id, data) {
  await connectDb();
  const payload = { ...data };
  if (payload.category) payload.category = normalizeCategory(payload.category);
  const memory = await AIMemory.findOneAndUpdate({ _id: id, user, isDeleted: false }, payload, { new: true, runValidators: true });
  if (!memory) throw new AppError("Memory not found.", 404);
  return memory;
}

export async function deleteMemory(user, id) {
  await connectDb();
  const memory = await AIMemory.findOneAndUpdate({ _id: id, user, isDeleted: false }, { isDeleted: true, deletedAt: new Date() }, { new: true });
  if (!memory) throw new AppError("Memory not found.", 404);
  return memory;
}

export async function extractMemories(user, text, source = { type: "reflection" }) {
  await connectDb();
  let extracted = fallbackExtract(text);
  let aiResult = null;

  try {
    aiResult = await generateGeminiText(buildExtractionPrompt(text), { actor: user, workflow: "ai.memory.extract", requestKey: `memory:${user}:${crypto.createHash("sha256").update(String(text)).digest("hex").slice(0, 40)}`, responseMimeType: "application/json", temperature: 0.1 });
    extracted = parseJsonResponse(aiResult.text, extracted);
  } finally {
    await PromptHistory.create({
      user,
      provider: "gemini",
      model: aiResult?.model || process.env.GEMINI_MODEL || "gemini-1.5-flash",
      purpose: "memory.extraction",
      prompt: text,
      response: aiResult?.text || "",
      status: aiResult?.skipped ? "error" : "success"
    });
  }

  const memories = [];
  for (const item of Array.isArray(extracted) ? extracted : []) {
    if (!item?.title || !item?.description) continue;
    memories.push(await createMemory(user, { ...item, source, aiConfidence: item.aiConfidence ?? 0.7 }));
  }

  return memories;
}
