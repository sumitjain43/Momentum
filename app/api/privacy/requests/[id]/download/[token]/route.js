import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { downloadPrivacyExport } from "@/services/privacy-request.service";

export async function GET(_request, { params }) {
  try {
    const user = await requireAuth();
    const { id, token } = await params;
    const archive = await downloadPrivacyExport(user, id, token);
    return securityHeaders(apiSuccess({ archive }, "Export downloaded."));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}
