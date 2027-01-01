import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createCommitment, listCommitments } from "@/services/commitment-radar.service";

export async function GET(request, { params }) { try { const { workspaceId } = await params; return securityHeaders(apiSuccess({ items: await listCommitments(await requireAuth(), workspaceId, request.nextUrl.searchParams.get("status")) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request, { params }) { try { return securityHeaders(apiSuccess({ item: await createCommitment(await requireAuth(), (await params).workspaceId, await request.json()) }, "Commitment draft created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
