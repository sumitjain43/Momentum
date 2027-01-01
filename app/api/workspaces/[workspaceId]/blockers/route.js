import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createBlocker, listBlockers } from "@/services/business-review.service";

export async function GET(_request, { params }) { try { return securityHeaders(apiSuccess({ items: await listBlockers(await requireAuth(), (await params).workspaceId) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request, { params }) { try { return securityHeaders(apiSuccess({ item: await createBlocker(await requireAuth(), (await params).workspaceId, await request.json()) }, "Blocker created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
