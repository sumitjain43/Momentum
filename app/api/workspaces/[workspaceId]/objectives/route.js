import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createObjective, listObjectives } from "@/services/organization-objective.service";

export async function GET(_request, { params }) { try { const { workspaceId } = await params; return securityHeaders(apiSuccess({ items: await listObjectives(await requireAuth(), workspaceId) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request, { params }) { try { const { workspaceId } = await params; return securityHeaders(apiSuccess({ item: await createObjective(await requireAuth(), workspaceId, await request.json()) }, "Organization objective created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
