import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAdmin, validate } from "@/lib/middleware/api";
import { listFeatureFlags, upsertFeatureFlag } from "@/services/admin/feature-flags.service";

const flagSchema = z.object({
  key: z.string().trim().min(1),
  name: z.string().trim().min(1),
  description: z.string().trim().optional(),
  enabled: z.boolean().default(false),
  rolloutPercentage: z.number().min(0).max(100).default(0),
  audience: z.enum(["all", "free", "premium", "admin", "beta"]).default("all"),
  startsAt: z.coerce.date().optional(),
  endsAt: z.coerce.date().optional()
});

export async function GET() {
  try {
    await requireAdmin();
    return apiSuccess({ items: await listFeatureFlags() });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request) {
  try {
    await requireAdmin();
    const payload = validate(flagSchema, await request.json());
    const item = await upsertFeatureFlag(payload);
    return apiSuccess({ item }, "Feature flag saved.", 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
