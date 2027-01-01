import { z } from "zod";
import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders, validate } from "@/lib/middleware/api";
import { createBillingCase, listBillingCases } from "@/services/billing-support.service";

const schema = z.object({
  reason: z.enum(["payment_failed", "refund_request", "billing_question"]),
  providerReference: z.string().trim().max(300).optional(),
  note: z.string().trim().max(2000).optional()
});

export async function GET() {
  try { return securityHeaders(apiSuccess({ items: await listBillingCases(await requireAuth()) })); }
  catch (error) { return securityHeaders(handleRouteError(error)); }
}

export async function POST(request) {
  try {
    const userId = await requireAuth();
    return securityHeaders(apiSuccess({ case: await createBillingCase(userId, validate(schema, await request.json())) }, "Billing support case opened.", 201));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}
