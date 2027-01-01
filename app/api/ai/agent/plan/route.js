import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, rateLimit, requireAuth, validate } from "@/lib/middleware/api";
import { taskPlanSchema } from "@/lib/validation/ai-agent-schemas";
import { createTaskPlanDraft } from "@/services/ai/agent-planner.service";

export async function POST(request) {
  try {
    rateLimit(request, "ai-agent-plan", 30);
    const user = await requireAuth();
    const input = validate(taskPlanSchema, await request.json(), "Invalid planning request.");
    const plan = await createTaskPlanDraft(user, input);
    return apiSuccess(plan, "Planning draft created.");
  } catch (error) {
    return handleRouteError(error);
  }
}
