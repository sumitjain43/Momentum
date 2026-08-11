import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, validate } from "@/lib/middleware/api";
import { buildSmartReminder, sendSmartReminder } from "@/services/ai/reminder.service";

const sendSchema = z.object({
  type: z.string().trim().optional(),
  channels: z.array(z.enum(["email", "sms", "whatsapp", "push", "browser"])).default(["browser"]),
  recipients: z.record(z.unknown()).default({})
});

export async function GET(request) {
  try {
    const user = await requireAuth();
    const type = request.nextUrl.searchParams.get("type") || "daily";
    const data = await buildSmartReminder(user, type);
    return apiSuccess(data);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request) {
  try {
    const user = await requireAuth();
    const payload = validate(sendSchema, await request.json());
    const data = await sendSmartReminder(user, payload.recipients, payload.channels, payload.type || "daily");
    return apiSuccess(data, "Reminder processed.");
  } catch (error) {
    return handleRouteError(error);
  }
}
