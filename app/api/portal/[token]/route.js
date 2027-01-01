import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, securityHeaders } from "@/lib/middleware/api";
import { readClientPortalShare } from "@/services/client-portal.service";
export async function GET(request, { params }) { try { return securityHeaders(apiSuccess(await readClientPortalShare((await params).token), "Portal content loaded.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
