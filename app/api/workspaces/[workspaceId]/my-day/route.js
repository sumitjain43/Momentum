import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { getPrivateMyDayBridge } from "@/services/business-pulse.service";

export async function GET(_request, { params }) {
  try { return securityHeaders(apiSuccess(await getPrivateMyDayBridge(await requireAuth(), (await params).workspaceId))); } catch (error) { return securityHeaders(handleRouteError(error)); }
}
