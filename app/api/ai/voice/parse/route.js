import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, validate } from "@/lib/middleware/api";
import { parseVoiceCommand } from "@/services/ai/voice.service";
import { consumeAIRequest } from "@/services/payments/subscription.service";

const voiceSchema = z.object({ transcript: z.string().trim().min(1) });

export async function POST(request) {
  try {
    const user = await requireAuth();
    const payload = validate(voiceSchema, await request.json());
    await consumeAIRequest(user, "voice");
    return apiSuccess(parseVoiceCommand(payload.transcript));
  } catch (error) {
    return handleRouteError(error);
  }
}
