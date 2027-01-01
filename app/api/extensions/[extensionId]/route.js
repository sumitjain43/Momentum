import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { revokeExtension } from "@/services/extension.service";

export async function DELETE(_request, { params }) {
  try { return securityHeaders(apiSuccess({ installation: await revokeExtension(await requireAuth(), (await params).extensionId) }, "Extension revoked.")); }
  catch (error) { return securityHeaders(handleRouteError(error)); }
}
