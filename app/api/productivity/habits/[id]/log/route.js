import { auth } from "@/auth";
import { apiError, AppError } from "@/lib/errors";
import { resolveSessionUserId } from "@/lib/middleware/api";
import { completeHabit } from "@/services/productivity-service";

export async function POST(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id && !session?.user?.email) throw new AppError("Unauthorized", 401);
    const user = await resolveSessionUserId(session);
    const { id } = await params;
    const body = await request.json();
    const log = await completeHabit(user, id, body.status || "completed", body.value || 1, body.date ? new Date(body.date) : new Date());
    return Response.json({ success: true, log });
  } catch (error) {
    return apiError(error);
  }
}
