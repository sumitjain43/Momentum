import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { undoRecoveryProposal } from "@/services/recovery-mode.service";

export async function POST(_request, { params }) {
  try {
    return securityHeaders(apiSuccess({ proposal: await undoRecoveryProposal(await requireAuth(), (await params).proposalId) }, "Recovery changes undone."));
  } catch (error) {
    return securityHeaders(handleRouteError(error));
  }
}
