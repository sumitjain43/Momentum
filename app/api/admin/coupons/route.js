import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { connectDb } from "@/lib/db";
import { handleRouteError, requireAdmin, validate } from "@/lib/middleware/api";
import { Coupon } from "@/models/Coupon";

const couponSchema = z.object({
  code: z.string().trim().min(2),
  description: z.string().trim().optional(),
  discountType: z.enum(["percent", "fixed", "trial_extension"]).default("percent"),
  discountValue: z.number().min(0).default(0),
  trialExtensionDays: z.number().min(0).default(0),
  oneTime: z.boolean().default(false),
  maxRedemptions: z.number().min(1).optional(),
  startsAt: z.coerce.date().optional(),
  endsAt: z.coerce.date().optional(),
  isActive: z.boolean().default(true),
  plans: z.array(z.string()).default([])
});

export async function GET() {
  try {
    await requireAdmin();
    await connectDb();
    return apiSuccess({ items: await Coupon.find().sort({ createdAt: -1 }).lean() });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request) {
  try {
    await requireAdmin();
    const payload = validate(couponSchema, await request.json());
    await connectDb();
    const item = await Coupon.findOneAndUpdate({ code: payload.code.toUpperCase() }, { ...payload, code: payload.code.toUpperCase() }, { upsert: true, new: true, runValidators: true });
    return apiSuccess({ item }, "Coupon saved.", 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
