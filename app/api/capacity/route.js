import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders, validate } from "@/lib/middleware/api";
import { getCapacityProfile, updateCapacityProfile } from "@/services/capacity.service";

const capacitySchema = z.object({
  weeklyCapacityMinutes: z.coerce.number().int().min(0).max(10080).optional(),
  dailyCapacityMinutes: z.coerce.number().int().min(0).max(1440).optional(),
  bufferPercent: z.coerce.number().min(0).max(90).optional(),
  preferredSessionMinutes: z.coerce.number().int().min(15).max(240).optional(),
  workDays: z.array(z.coerce.number().int().min(0).max(6)).max(7).optional(),
  timezone: z.string().trim().min(1).max(80).optional()
});

export async function GET() {
  try { return securityHeaders(apiSuccess({ profile: await getCapacityProfile(await requireAuth()) })); }
  catch (error) { return securityHeaders(handleRouteError(error)); }
}

export async function PATCH(request) {
  try {
    const payload = validate(capacitySchema, await request.json(), "Invalid capacity settings.");
    return securityHeaders(apiSuccess({ profile: await updateCapacityProfile(await requireAuth(), payload) }, "Capacity settings updated."));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}
