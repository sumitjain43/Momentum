import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, validate } from "@/lib/middleware/api";
import { getReferralOverview, trackReferralInvite } from "@/services/referral-service";

const inviteSchema = z.object({ email: z.string().email() });

export async function GET() {
  try {
    const userId = await requireAuth();
    const overview = await getReferralOverview(userId);
    return apiSuccess(overview);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request) {
  try {
    const userId = await requireAuth();
    const payload = validate(inviteSchema, await request.json());
    const item = await trackReferralInvite(userId, payload.email);
    return apiSuccess({ item }, "Referral invitation tracked.", 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
