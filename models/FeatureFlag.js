import mongoose from "mongoose";

const FeatureFlagSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true },
    description: String,
    enabled: { type: Boolean, default: false },
    rolloutPercentage: { type: Number, min: 0, max: 100, default: 0 },
    audience: { type: String, enum: ["all", "free", "premium", "admin", "beta"], default: "all" },
    startsAt: Date,
    endsAt: Date
  },
  { timestamps: true }
);

export const FeatureFlag = mongoose.models.FeatureFlag || mongoose.model("FeatureFlag", FeatureFlagSchema);
