import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, validate } from "@/lib/middleware/api";
import { chatWithMomentum } from "@/services/ai/chat.service";
import { consumeAIRequest } from "@/services/payments/subscription.service";

const chatSchema = z.object({
  message: z.string().trim().min(1),
  conversationId: z.string().nullable().optional(),
  workspaceId: z.string().nullable().optional()
});

export async function POST(request) {
  try {
    const user = await requireAuth();
    const payload = validate(chatSchema, await request.json());
    await consumeAIRequest(user, "basic_ai");
    const data = await chatWithMomentum(user, payload.message, payload.conversationId, payload.workspaceId);
    return apiSuccess(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
