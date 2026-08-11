import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, validate } from "@/lib/middleware/api";
import { respondToSuggestion } from "@/services/ai/suggestion.service";

const actionSchema = z.object({
  action: z.enum(["accept", "reject", "later", "another", "snooze", "bookmark", "unbookmark"]),
  snoozedUntil: z.coerce.date().optional()
});

export async function POST(request, { params }) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const payload = validate(actionSchema, await request.json());
    const item = await respondToSuggestion(user, id, payload.action, payload);
    return apiSuccess({ item }, "Suggestion updated.");
  } catch (error) {
    return handleRouteError(error);
  }
}
