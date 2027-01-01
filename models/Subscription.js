import mongoose from "mongoose";

const SubscriptionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    planKey: { type: String, enum: ["free", "momentum_brain"], required: true },
    billingCycle: { type: String, enum: ["free", "monthly", "yearly", "trial"], default: "free" },
    status: { type: String, enum: ["active", "expired", "cancelled", "pending", "failed", "trial", "paused"], default: "pending" },
    startDate: Date,
    expiryDate: Date,
    renewalDate: Date,
    provider: { type: String, enum: ["razorpay", "stripe", "manual"], default: "razorpay" },
    providerCustomerId: String,
    providerSubscriptionId: String,
    razorpayPlanId: String,
    razorpaySubscriptionId: String,
    stripePriceId: String,
    stripeSubscriptionId: String,
    lastTransactionId: String,
    cancelAtPeriodEnd: { type: Boolean, default: false },
    lastProviderEventAt: { type: Date, default: null },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

SubscriptionSchema.index({ userId: 1, status: 1 });
SubscriptionSchema.index({ provider: 1, providerSubscriptionId: 1 });
SubscriptionSchema.index({ provider: 1, providerSubscriptionId: 1, lastProviderEventAt: 1 });

export const Subscription = mongoose.models.Subscription || mongoose.model("Subscription", SubscriptionSchema);
