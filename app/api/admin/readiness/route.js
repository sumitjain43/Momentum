import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAdmin, securityHeaders } from "@/lib/middleware/api";
import { getReleaseReadiness } from "@/services/release-readiness.service";

export async function GET() {
  try { await requireAdmin(); return securityHeaders(apiSuccess({ readiness: getReleaseReadiness() })); }
  catch (error) { return securityHeaders(handleRouteError(error)); }
}
