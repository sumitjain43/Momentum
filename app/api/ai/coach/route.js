import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth } from "@/lib/middleware/api";
import { generateCoachAdvice } from "@/services/ai/coach.service";
import { consumeAIRequest } from "@/services/payments/subscription.service";

export async function GET(request) {
  try {
    const user = await requireAuth();
    const kind = request.nextUrl.searchParams.get("kind") || "daily";
    await consumeAIRequest(user, "coach");
    const data = await generateCoachAdvice(user, kind);
    return apiSuccess(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
