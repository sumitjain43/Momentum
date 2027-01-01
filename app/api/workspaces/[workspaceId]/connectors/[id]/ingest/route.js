import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { ingestConnectorBatch } from "@/services/connector.service";

export async function POST(request, { params }) {
  try { const { workspaceId, id } = await params; return securityHeaders(apiSuccess({ ingestion: await ingestConnectorBatch(await requireAuth(), workspaceId, id, await request.json()) }, "Connector events ingested.")); }
  catch (error) { return securityHeaders(handleRouteError(error)); }
}
