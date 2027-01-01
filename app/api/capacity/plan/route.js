import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { getCapacityPlan } from "@/services/capacity.service";

export async function GET() {
  try { return securityHeaders(apiSuccess(await getCapacityPlan(await requireAuth()))); }
  catch (error) { return securityHeaders(handleRouteError(error)); }
}
