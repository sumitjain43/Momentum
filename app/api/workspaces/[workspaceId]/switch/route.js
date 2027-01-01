import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { switchDefaultWorkspace } from "@/services/workspace-context.service";

export async function POST(request, { params }) {
  try {
    const user = await requireAuth();
    const { workspaceId } = await params;
    return securityHeaders(apiSuccess({ workspace: await switchDefaultWorkspace(user, workspaceId) }, "Workspace switched."));
  } catch (error) {
    return securityHeaders(handleRouteError(error));
  }
}
