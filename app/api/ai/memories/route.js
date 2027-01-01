import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, validate } from "@/lib/middleware/api";
import { createMemory, extractMemories, listMemories } from "@/services/ai/memory.service";
import { consumeAIRequest } from "@/services/payments/subscription.service";

const memorySchema = z.object({
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().min(1).max(2000),
  importance: z.number().min(1).max(10).optional(),
  category: z.string().trim().optional(),
  date: z.coerce.date().nullable().optional(),
  relatedGoal: z.string().nullable().optional(),
  relatedTask: z.string().nullable().optional(),
  relatedHabit: z.string().nullable().optional(),
  futureReminder: z.coerce.date().nullable().optional(),
  expiresAt: z.coerce.date().nullable().optional(),
  aiConfidence: z.number().min(0).max(1).optional(),
  pinned: z.boolean().optional(),
  tags: z.array(z.string().trim()).optional()
});

const extractionSchema = z.object({
  text: z.string().trim().min(1),
  source: z
    .object({
      type: z.string().trim().optional(),
      refId: z.string().nullable().optional(),
      excerpt: z.string().trim().optional()
    })
    .optional()
});

export async function GET(request) {
  try {
    const user = await requireAuth();
    const data = await listMemories(user, request.nextUrl.searchParams);
    return apiSuccess(data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    if (body.text && !body.title) {
      const payload = validate(extractionSchema, body);
      await consumeAIRequest(user, "unlimited_memory");
      const memories = await extractMemories(user, payload.text, payload.source);
      return apiSuccess({ items: memories }, "Memories extracted.", 201);
    }

    const payload = validate(memorySchema, body);
    const item = await createMemory(user, payload);
    return apiSuccess({ item }, "Memory created.", 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
