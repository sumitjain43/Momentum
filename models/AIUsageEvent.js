import mongoose from "mongoose";

const AIUsageEventSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    feature: { type: String, required: true, index: true },
    tokens: { type: Number, default: 0 },
    responseTimeMs: { type: Number, default: 0 },
    personality: String,
    reminderType: String,
    status: { type: String, enum: ["success", "limited", "failed"], default: "success" },
    occurredAt: { type: Date, default: Date.now, index: true }
  },
  { timestamps: true }
);

AIUsageEventSchema.index({ occurredAt: -1, feature: 1 });

export const AIUsageEvent = mongoose.models.AIUsageEvent || mongoose.model("AIUsageEvent", AIUsageEventSchema);
