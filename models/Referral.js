import mongoose from "mongoose";

const ReferralSchema = new mongoose.Schema(
  {
    referrerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    referredUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    email: { type: String, trim: true, lowercase: true },
    code: { type: String, trim: true, uppercase: true, required: true, index: true },
    status: { type: String, enum: ["pending", "successful", "rewarded", "expired"], default: "pending", index: true },
    invitedAt: { type: Date, default: Date.now },
    convertedAt: Date,
    rewardMetadata: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

export const Referral = mongoose.models.Referral || mongoose.model("Referral", ReferralSchema);
