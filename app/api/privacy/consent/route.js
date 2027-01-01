import { z } from "zod";
import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders, validate } from "@/lib/middleware/api";
import { listConsent, setConsent } from "@/services/privacy-consent.service";

const schema = z.object({ purpose: z.enum(["ai_processing", "analytics", "marketing", "connector"]), version: z.string().min(1).max(40), granted: z.boolean(), source: z.string().max(60).optional() });

export async function GET() {
  try { return securityHeaders(apiSuccess({ consent: await listConsent(await requireAuth()) })); }
  catch (error) { return securityHeaders(handleRouteError(error)); }
}

export async function POST(request) {
  try {
    const item = await setConsent(await requireAuth(), validate(schema, await request.json()));
    return securityHeaders(apiSuccess({ item }, "Consent updated."));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}
