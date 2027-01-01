import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createConnector, listConnectors } from "@/services/connector.service";
export async function GET(request, { params }) { try { return securityHeaders(apiSuccess({ items: await listConnectors(await requireAuth(), (await params).workspaceId) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request, { params }) { try { return securityHeaders(apiSuccess({ connector: await createConnector(await requireAuth(), (await params).workspaceId, await request.json()) }, "Connector registered.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
