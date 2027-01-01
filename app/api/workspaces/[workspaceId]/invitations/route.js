import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, logRequest, rateLimit, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createWorkspaceInvitation, listWorkspaceInvitations } from "@/services/workspace-invitation.service";

export async function GET(request, { params }) {
  try {
    logRequest(request); rateLimit(request, "workspace-invitations");
    const userId = await requireAuth();
    const { workspaceId } = await params;
    return securityHeaders(apiSuccess({ invitations: await listWorkspaceInvitations(userId, workspaceId) }));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}

export async function POST(request, { params }) {
  try {
    logRequest(request); rateLimit(request, "workspace-invitations");
    const userId = await requireAuth();
    const { workspaceId } = await params;
    const result = await createWorkspaceInvitation(userId, workspaceId, await request.json());
    return securityHeaders(apiSuccess(result, "Invitation created.", 201));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}
