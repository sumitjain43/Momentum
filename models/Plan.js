import mongoose from "mongoose";

const PlanSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    interval: { type: String, enum: ["free", "month", "year"], required: true },
    razorpayPlanId: String,
    stripePriceId: String,
    features: [{ type: String }],
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const Plan = mongoose.models.Plan || mongoose.model("Plan", PlanSchema);
