import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createDecision, listDecisions } from "@/services/decision-journal.service";

export async function GET(request, { params }) { try { return securityHeaders(apiSuccess({ items: await listDecisions(await requireAuth(), (await params).workspaceId) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request, { params }) { try { return securityHeaders(apiSuccess({ item: await createDecision(await requireAuth(), (await params).workspaceId, await request.json()) }, "Decision journal entry created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
