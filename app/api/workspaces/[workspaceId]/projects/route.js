import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createProject, listProjects } from "@/services/business-execution.service";

export async function GET(_request, { params }) { try { return securityHeaders(apiSuccess({ items: await listProjects(await requireAuth(), (await params).workspaceId) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request, { params }) { try { return securityHeaders(apiSuccess({ item: await createProject(await requireAuth(), (await params).workspaceId, await request.json()) }, "Project created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
