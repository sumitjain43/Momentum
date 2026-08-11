import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth } from "@/lib/middleware/api";
import { createScoreReport } from "@/services/ai/score.service";
import { consumeAIRequest } from "@/services/payments/subscription.service";

export async function POST(request) {
  try {
    const user = await requireAuth();
    const body = await request.json().catch(() => ({}));
    await consumeAIRequest(user, "advanced_reports");
    const item = await createScoreReport(user, body.period || "weekly");
    return apiSuccess({ item }, "Score report generated.", 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
