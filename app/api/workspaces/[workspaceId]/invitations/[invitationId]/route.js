import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, logRequest, rateLimit, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { revokeWorkspaceInvitation } from "@/services/workspace-invitation.service";

export async function DELETE(request, { params }) {
  try {
    logRequest(request); rateLimit(request, "workspace-invitations");
    const userId = await requireAuth();
    const { workspaceId, invitationId } = await params;
    const invitation = await revokeWorkspaceInvitation(userId, workspaceId, invitationId);
    return securityHeaders(apiSuccess({ invitation }, "Invitation revoked."));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}
