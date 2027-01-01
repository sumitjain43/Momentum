import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, rateLimit, requireAuth, validate } from "@/lib/middleware/api";
import { approveTaskPlanSchema } from "@/lib/validation/ai-agent-schemas";
import { approveTaskPlanProposal } from "@/services/ai/agent-planner.service";

export async function POST(request) {
  try {
    rateLimit(request, "ai-agent-approve", 10);
    const user = await requireAuth();
    const input = validate(approveTaskPlanSchema, await request.json(), "Invalid approval request.");
    const result = await approveTaskPlanProposal(user, input);
    return apiSuccess(result, "Approved tasks were added to your calendar.", 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
