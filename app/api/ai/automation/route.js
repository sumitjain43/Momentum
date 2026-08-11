import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth } from "@/lib/middleware/api";
import { runAIAutomation } from "@/services/ai/automation.service";

export async function POST() {
  try {
    const user = await requireAuth();
    const data = await runAIAutomation(user);
    return apiSuccess(data, "AI automation completed.");
  } catch (error) {
    return handleRouteError(error);
  }
}
