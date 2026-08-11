import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, validate } from "@/lib/middleware/api";
import { createReflection } from "@/services/ai/reflection.service";

const reflectionSchema = z.object({
  content: z.string().trim().min(1),
  mood: z.string().trim().optional(),
  sentiment: z.number().min(-1).max(1).optional()
});

export async function POST(request) {
  try {
    const user = await requireAuth();
    const payload = validate(reflectionSchema, await request.json());
    const data = await createReflection(user, payload);
    return apiSuccess(data, "Reflection saved.", 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
