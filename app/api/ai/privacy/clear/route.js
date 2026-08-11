import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, validate } from "@/lib/middleware/api";
import { clearAIData } from "@/services/ai/privacy.service";

const clearSchema = z.object({ scope: z.enum(["memories", "timeline", "conversations", "suggestions", "history"]) });

export async function POST(request) {
  try {
    const user = await requireAuth();
    const payload = validate(clearSchema, await request.json());
    const result = await clearAIData(user, payload.scope);
    return apiSuccess({ result }, "AI data cleared.");
  } catch (error) {
    return handleRouteError(error);
  }
}
