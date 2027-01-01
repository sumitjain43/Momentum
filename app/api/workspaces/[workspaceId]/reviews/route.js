import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createReview, listReviews } from "@/services/business-review.service";

export async function GET(request, { params }) { try { const { workspaceId } = await params; return securityHeaders(apiSuccess({ items: await listReviews(await requireAuth(), workspaceId, request.nextUrl.searchParams.get("subjectType"), request.nextUrl.searchParams.get("subjectId")) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request, { params }) { try { return securityHeaders(apiSuccess({ item: await createReview(await requireAuth(), (await params).workspaceId, await request.json()) }, "Review created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
