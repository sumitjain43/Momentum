import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { acceptWorkspaceInvitation } from "@/services/workspace-invitation.service";

export async function POST(request, { params }) {
  try {
    const userId = await requireAuth();
    const { token } = await params;
    const membership = await acceptWorkspaceInvitation(userId, token);
    return securityHeaders(apiSuccess({ membership }, "Invitation accepted."));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}
