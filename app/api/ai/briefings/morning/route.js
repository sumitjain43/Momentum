import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth } from "@/lib/middleware/api";
import { generateMorningBriefing } from "@/services/ai/automation.service";

export async function GET() {
  try {
    const user = await requireAuth();
    const data = await generateMorningBriefing(user);
    return apiSuccess(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
