import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { connectDb } from "@/lib/db";
import { handleRouteError, requireAuth, validate } from "@/lib/middleware/api";
import { AIUsageEvent } from "@/models/AIUsageEvent";
import { User } from "@/models/User";

const actionSchema = z.object({
  action: z.enum(["deactivate_account", "delete_account", "clear_ai_memory", "reset_ai_relationship", "reset_timeline", "clear_chat_history", "manage_privacy"])
});

export async function POST(request) {
  try {
    const userId = await requireAuth();
    const payload = validate(actionSchema, await request.json());
    await connectDb();
    if (payload.action === "deactivate_account") await User.findByIdAndUpdate(userId, { accountStatus: "deactivated" });
    if (payload.action === "delete_account") await User.findByIdAndUpdate(userId, { accountStatus: "deleted", isDeleted: true, deletedAt: new Date() });
    if (payload.action.includes("ai") || payload.action.includes("timeline") || payload.action.includes("chat")) await AIUsageEvent.create({ userId, feature: payload.action, status: "success" });
    return apiSuccess({ action: payload.action }, "Account action completed.");
  } catch (error) {
    return handleRouteError(error);
  }
}
