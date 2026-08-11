import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth } from "@/lib/middleware/api";
import { exportAIData } from "@/services/ai/privacy.service";

export async function GET() {
  try {
    const user = await requireAuth();
    const data = await exportAIData(user);
    return apiSuccess(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
