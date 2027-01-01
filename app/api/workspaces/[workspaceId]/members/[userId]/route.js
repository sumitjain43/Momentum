import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { revokeBusinessMember } from "@/services/business-member.service";

export async function DELETE(_request, { params }) {
  try {
    const { workspaceId, userId } = await params;
    return securityHeaders(apiSuccess(await revokeBusinessMember(await requireAuth(), workspaceId, userId), "Workspace member revoked."));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}
