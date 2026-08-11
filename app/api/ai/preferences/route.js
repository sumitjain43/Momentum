import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth } from "@/lib/middleware/api";
import { getAIPreferences, updateAIPreferences } from "@/services/ai/suggestion.service";

export async function GET() {
  try {
    const user = await requireAuth();
    const item = await getAIPreferences(user);
    return apiSuccess({ item });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request) {
  try {
    const user = await requireAuth();
    const item = await updateAIPreferences(user, await request.json());
    return apiSuccess({ item }, "AI preferences updated.");
  } catch (error) {
    return handleRouteError(error);
  }
}
