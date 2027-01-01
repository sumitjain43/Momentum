import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { runScenario } from "@/services/scenario-simulator.service";

export async function POST(request, { params }) { try { return securityHeaders(apiSuccess({ simulation: await runScenario(await requireAuth(), (await params).workspaceId, await request.json()) }, "Scenario simulated without saving changes.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
