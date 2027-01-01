import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders, validate } from "@/lib/middleware/api";
import { listTaskTimeEntries, logTaskTime } from "@/services/task-time.service";

const timeEntrySchema = z.object({
  minutes: z.coerce.number().int().min(1).max(1440),
  loggedAt: z.coerce.date().optional(),
  startedAt: z.coerce.date().nullable().optional(),
  endedAt: z.coerce.date().nullable().optional(),
  note: z.string().trim().max(2000).optional(),
  source: z.enum(["manual", "completion", "imported"]).default("manual"),
  idempotencyKey: z.string().trim().min(8).max(180).optional()
});

export async function GET(_request, { params }) {
  try {
    return securityHeaders(apiSuccess({ items: await listTaskTimeEntries(await requireAuth(), (await params).id) }));
  } catch (error) {
    return securityHeaders(handleRouteError(error));
  }
}

export async function POST(request, { params }) {
  try {
    const payload = validate(timeEntrySchema, await request.json(), "Invalid time entry.");
    return securityHeaders(apiSuccess(await logTaskTime(await requireAuth(), (await params).id, payload), "Time logged.", 201));
  } catch (error) {
    return securityHeaders(handleRouteError(error));
  }
}
