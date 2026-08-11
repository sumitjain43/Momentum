import mongoose from "mongoose";

const CouponSchema = new mongoose.Schema(
  {
    code: { type: String, trim: true, uppercase: true, unique: true, sparse: true },
    description: String,
    discountType: { type: String, enum: ["percent", "fixed", "trial_extension"], default: "percent" },
    discountValue: { type: Number, default: 0 },
    trialExtensionDays: { type: Number, default: 0 },
    oneTime: { type: Boolean, default: false },
    plans: [{ type: String }],
    maxRedemptions: Number,
    redeemedCount: { type: Number, default: 0 },
    startsAt: Date,
    endsAt: Date,
    isActive: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Coupon = mongoose.models.Coupon || mongoose.model("Coupon", CouponSchema);
