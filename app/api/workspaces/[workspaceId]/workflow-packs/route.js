import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createWorkflowPack, listWorkflowPacks } from "@/services/workflow-pack.service";
export async function GET(request, { params }) { try { return securityHeaders(apiSuccess({ items: await listWorkflowPacks(await requireAuth(), (await params).workspaceId) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request, { params }) { try { return securityHeaders(apiSuccess({ item: await createWorkflowPack(await requireAuth(), (await params).workspaceId, await request.json()) }, "Workflow pack created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
