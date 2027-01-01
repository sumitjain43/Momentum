import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAdmin, securityHeaders } from "@/lib/middleware/api";
import { processPrivacyRequest } from "@/services/privacy-request.service";

export async function POST(_request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    return securityHeaders(apiSuccess({ item: await processPrivacyRequest(id) }, "Privacy request processed."));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}
