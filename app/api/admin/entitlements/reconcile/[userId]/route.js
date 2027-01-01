import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAdmin, securityHeaders } from "@/lib/middleware/api";
import { reconcileLegacyUserEntitlement } from "@/services/entitlement.service";

export async function POST(_request, { params }) {
  try { await requireAdmin(); return securityHeaders(apiSuccess({ entitlement: await reconcileLegacyUserEntitlement((await params).userId) }, "Entitlement reconciled.")); }
  catch (error) { return securityHeaders(handleRouteError(error)); }
}
