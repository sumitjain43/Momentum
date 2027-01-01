import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createInterviewSession, listInterviewSessions } from "@/services/interview.service";

export async function GET() { try { return securityHeaders(apiSuccess({ items: await listInterviewSessions(await requireAuth()) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request) { try { return securityHeaders(apiSuccess({ item: await createInterviewSession(await requireAuth(), await request.json()) }, "Interview session created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
