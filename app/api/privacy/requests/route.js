import { z } from "zod";
import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, validate, securityHeaders } from "@/lib/middleware/api";
import { createPrivacyRequest, listPrivacyRequests } from "@/services/privacy-request.service";

const schema = z.object({ type: z.enum(["export", "delete"]), scope: z.enum(["account", "ai", "workspace"]).default("account"), confirmation: z.string().optional() });

export async function GET() {
  try { return securityHeaders(apiSuccess({ requests: await listPrivacyRequests(await requireAuth()) })); }
  catch (error) { return securityHeaders(handleRouteError(error)); }
}

export async function POST(request) {
  try {
    const user = await requireAuth();
    const item = await createPrivacyRequest(user, validate(schema, await request.json()));
    return securityHeaders(apiSuccess({ item }, "Privacy request queued.", 201));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}
