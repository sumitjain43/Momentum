import mongoose from "mongoose";

const SubscriptionHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    subscriptionId: { type: mongoose.Schema.Types.ObjectId, ref: "Subscription" },
    event: { type: String, required: true },
    fromStatus: String,
    toStatus: String,
    planKey: String,
    payload: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

export const SubscriptionHistory = mongoose.models.SubscriptionHistory || mongoose.model("SubscriptionHistory", SubscriptionHistorySchema);
