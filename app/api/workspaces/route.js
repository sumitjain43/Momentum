import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createOrganizationWorkspace, listUserWorkspaces } from "@/services/workspace-context.service";

export async function GET() {
  try {
    const userId = await requireAuth();
    return securityHeaders(apiSuccess({ workspaces: await listUserWorkspaces(userId) }));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}

export async function POST(request) {
  try {
    const userId = await requireAuth();
    const result = await createOrganizationWorkspace(userId, await request.json());
    return securityHeaders(apiSuccess(result, "Organization workspace created.", 201));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}
