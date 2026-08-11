import { apiSuccess } from "@/lib/api-response";
import { connectDb } from "@/lib/db";
import { handleRouteError, requireAdmin } from "@/lib/middleware/api";
import { Feedback } from "@/models/Feedback";

export async function GET() {
  try {
    await requireAdmin();
    await connectDb();
    return apiSuccess({ items: await Feedback.find().sort({ createdAt: -1 }).limit(100).lean() });
  } catch (error) {
    return handleRouteError(error);
  }
}
