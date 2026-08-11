import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, validate } from "@/lib/middleware/api";
import { createSuggestion, ensureLiveSuggestions, listSuggestions } from "@/services/ai/suggestion.service";
import { consumeAIRequest } from "@/services/payments/subscription.service";

const suggestionSchema = z.object({
  title: z.string().trim().min(1),
  body: z.string().trim().min(1),
  type: z.string().trim().optional(),
  confidence: z.number().min(0).max(1).optional(),
  dueAt: z.coerce.date().nullable().optional(),
  decision: z.object({ requiresPermission: z.boolean().optional(), proposedAction: z.string().optional() }).optional(),
  metadata: z.record(z.unknown()).optional()
});

export async function GET(request) {
  try {
    const user = await requireAuth();
    if (request.nextUrl.searchParams.get("live") === "true") {
      await consumeAIRequest(user, "basic_ai");
      await ensureLiveSuggestions(user);
    }
    const data = await listSuggestions(user, request.nextUrl.searchParams);
    return apiSuccess(data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request) {
  try {
    const user = await requireAuth();
    const payload = validate(suggestionSchema, await request.json());
    const item = await createSuggestion(user, payload);
    return apiSuccess({ item }, "Suggestion created.", 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
