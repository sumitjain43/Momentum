import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createCapture, listCaptures } from "@/services/inbox.service";

export async function GET(request) { try { return securityHeaders(apiSuccess({ items: await listCaptures(await requireAuth(), request.nextUrl.searchParams.get("status") || "inbox") })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request) { try { return securityHeaders(apiSuccess({ item: await createCapture(await requireAuth(), await request.json()) }, "Capture added to inbox.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
