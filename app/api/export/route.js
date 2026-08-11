import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { connectDb } from "@/lib/db";
import { handleRouteError, requireAuth, validate } from "@/lib/middleware/api";
import { ExportRequest } from "@/models/ExportRequest";

const exportSchema = z.object({
  resources: z.array(z.enum(["tasks", "habits", "goals", "timeline", "win_journal", "reflections", "ai_memories", "reports"])).min(1),
  format: z.enum(["pdf", "csv", "json"]).default("json")
});

export async function POST(request) {
  try {
    const userId = await requireAuth();
    const payload = validate(exportSchema, await request.json());
    await connectDb();
    const item = await ExportRequest.create({ userId, ...payload });
    return apiSuccess({ item }, "Export request queued.", 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
