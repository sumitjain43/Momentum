import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, validate } from "@/lib/middleware/api";
import { deleteMemory, updateMemory } from "@/services/ai/memory.service";

const memoryUpdateSchema = z
  .object({
    title: z.string().trim().min(1).max(180).optional(),
    description: z.string().trim().min(1).max(2000).optional(),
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
  })
  .refine((value) => Object.keys(value).length > 0, "At least one field is required.");

export async function PATCH(request, { params }) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const payload = validate(memoryUpdateSchema, await request.json());
    const item = await updateMemory(user, id, payload);
    return apiSuccess({ item }, "Memory updated.");
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_request, { params }) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const item = await deleteMemory(user, id);
    return apiSuccess({ item }, "Memory deleted.");
  } catch (error) {
    return handleRouteError(error);
  }
}
