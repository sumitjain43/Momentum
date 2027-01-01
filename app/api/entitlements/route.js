import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { getEntitlement, assertAIDailyBudget } from "@/services/entitlement.service";

export async function GET() {
  try {
    const userId = await requireAuth();
    const entitlement = await getEntitlement("user", userId);
    const ai = await assertAIDailyBudget(userId);
    return securityHeaders(apiSuccess({ entitlement, ai }));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}
