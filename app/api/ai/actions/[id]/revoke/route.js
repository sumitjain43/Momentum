import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, rateLimit, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { revokeActionProposal } from "@/services/action-center.service";

export async function POST(request, { params }) {
  try {
    rateLimit(request, "ai-action-revoke", 20);
    return securityHeaders(apiSuccess({ proposal: await revokeActionProposal(await requireAuth(), (await params).id) }, "Action proposal revoked."));
  } catch (error) {
    return securityHeaders(handleRouteError(error));
  }
}
