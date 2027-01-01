import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createResumeDraft, listResumeDrafts } from "@/services/resume-draft.service";

export async function GET() { try { return securityHeaders(apiSuccess({ items: await listResumeDrafts(await requireAuth()) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request) { try { return securityHeaders(apiSuccess({ item: await createResumeDraft(await requireAuth(), await request.json()) }, "Resume draft created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
