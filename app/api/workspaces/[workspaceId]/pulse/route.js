import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { getBusinessPulse } from "@/services/business-pulse.service";

export async function GET(_request, { params }) {
  try { return securityHeaders(apiSuccess(await getBusinessPulse(await requireAuth(), (await params).workspaceId))); } catch (error) { return securityHeaders(handleRouteError(error)); }
}
