import { apiSuccess } from "@/lib/api-response";
import { connectDb } from "@/lib/db";
import { handleRouteError, requireAuth } from "@/lib/middleware/api";
import { NotificationHistory } from "@/models/NotificationHistory";

export async function GET() {
  try {
    const userId = await requireAuth();
    await connectDb();
    const items = await NotificationHistory.find({ userId }).sort({ createdAt: -1 }).limit(100).lean();
    return apiSuccess({ items });
  } catch (error) {
    return handleRouteError(error);
  }
}
