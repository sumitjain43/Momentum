import { auth } from "@/auth";
import { apiError, AppError } from "@/lib/errors";
import { resolveSessionUserId } from "@/lib/middleware/api";
import { taskAction } from "@/services/productivity-service";

export async function POST(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id && !session?.user?.email) throw new AppError("Unauthorized", 401);
    const user = await resolveSessionUserId(session);
    const { id } = await params;
    const { action } = await request.json();
    const task = await taskAction(user, id, action);
    return Response.json({ success: true, task });
  } catch (error) {
    return apiError(error);
  }
}
