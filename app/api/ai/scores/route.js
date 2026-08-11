import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth } from "@/lib/middleware/api";
import { getScoreDashboard } from "@/services/ai/score.service";

export async function GET(request) {
  try {
    const user = await requireAuth();
    const period = request.nextUrl.searchParams.get("period") || "daily";
    const data = await getScoreDashboard(user, period);
    return apiSuccess(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
