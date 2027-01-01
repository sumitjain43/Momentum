import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { reviseDecision } from "@/services/decision-journal.service";

export async function POST(request, { params }) { try { const { workspaceId, id } = await params; return securityHeaders(apiSuccess({ item: await reviseDecision(await requireAuth(), workspaceId, id, await request.json()) }, "Decision revision created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
