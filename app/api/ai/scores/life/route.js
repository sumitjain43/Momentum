import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth } from "@/lib/middleware/api";
import { calculateLifeScore } from "@/services/ai/score.service";

export async function POST(request) {
  try {
    const user = await requireAuth();
    const body = await request.json().catch(() => ({}));
    const item = await calculateLifeScore(user, body.period || "daily", body.anchor ? new Date(body.anchor) : new Date());
    return apiSuccess({ item }, "Life Score calculated.", 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
