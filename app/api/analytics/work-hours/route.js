import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { getWeeklyWorkSummary } from "@/services/work-hours.service";

export async function GET(request) {
  try {
    const user = await requireAuth();
    return securityHeaders(apiSuccess({ summary: await getWeeklyWorkSummary(user, request.nextUrl.searchParams.get("weekStart")) }));
  } catch (error) {
    return securityHeaders(handleRouteError(error));
  }
}
