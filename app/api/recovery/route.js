import { z } from "zod";
import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders, validate } from "@/lib/middleware/api";
import { approveRecoveryProposal, createRecoveryProposal } from "@/services/recovery-mode.service";

const schema = z.object({ capacityMinutes: z.number().int().min(0).max(1440).default(60) });

export async function POST(request) {
  try { return securityHeaders(apiSuccess({ proposal: await createRecoveryProposal(await requireAuth(), validate(schema, await request.json()).capacityMinutes) }, "Recovery proposal created.")); }
  catch (error) { return securityHeaders(handleRouteError(error)); }
}

export async function PATCH(request) {
  try {
    const user = await requireAuth();
    const body = z.object({ proposalId: z.string().min(1) }).parse(await request.json());
    return securityHeaders(apiSuccess({ proposal: await approveRecoveryProposal(user, body.proposalId) }, "Recovery proposal approved."));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}
