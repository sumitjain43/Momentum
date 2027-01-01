import { z } from "zod";
import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders, validate } from "@/lib/middleware/api";
import { getWorkspaceBilling, setWorkspaceBillingPlan } from "@/services/billing.service";

const schema = z.object({ plan: z.enum(["free", "business_team", "business_scale"]), seats: z.number().int().min(1).max(10000).optional() });

export async function GET(_request, { params }) {
  try { return securityHeaders(apiSuccess({ billing: await getWorkspaceBilling(await requireAuth(), (await params).workspaceId) })); }
  catch (error) { return securityHeaders(handleRouteError(error)); }
}

export async function POST(request, { params }) {
  try { return securityHeaders(apiSuccess({ billing: await setWorkspaceBillingPlan(await requireAuth(), (await params).workspaceId, validate(schema, await request.json())) }, "Workspace billing updated.")); }
  catch (error) { return securityHeaders(handleRouteError(error)); }
}
