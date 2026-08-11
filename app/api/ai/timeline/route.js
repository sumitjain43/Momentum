import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth } from "@/lib/middleware/api";
import { listTimeline } from "@/services/ai/timeline.service";
import { consumeAIRequest } from "@/services/payments/subscription.service";

export async function GET(request) {
  try {
    const user = await requireAuth();
    const limit = Number(request.nextUrl.searchParams.get("limit") || 50);
    if (limit > 50) await consumeAIRequest(user, "timeline_analysis");
    const items = await listTimeline(user, Math.min(Math.max(limit, 1), 100));
    return apiSuccess({ items });
  } catch (error) {
    return handleRouteError(error);
  }
}
