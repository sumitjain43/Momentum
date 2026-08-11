import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAdmin, validate } from "@/lib/middleware/api";
import { updateAdminUser } from "@/services/admin/admin.service";

const actionSchema = z.object({
  action: z.enum(["suspend", "ban", "delete", "restore", "role", "reset_subscription"]),
  value: z.enum(["user", "admin", "support"]).optional()
});

export async function PATCH(request, { params }) {
  try {
    await requireAdmin();
    const payload = validate(actionSchema, await request.json());
    const user = await updateAdminUser(params.id, payload.action, payload.value);
    return apiSuccess({ user }, "User updated.");
  } catch (error) {
    return handleRouteError(error);
  }
}
