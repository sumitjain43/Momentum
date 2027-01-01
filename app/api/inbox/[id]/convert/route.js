import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { convertCapture } from "@/services/inbox.service";
export async function POST(request, { params }) { try { const { id } = await params; const body = await request.json(); return securityHeaders(apiSuccess(await convertCapture(await requireAuth(), id, body.type, body), "Inbox item converted.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
