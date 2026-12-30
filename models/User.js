import mongoose from "mongoose";

import { softDeleteFields } from "@/models/schema-helpers";

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, required: true },
    email: { type: String, trim: true, lowercase: true, unique: true, sparse: true },
    phone: { type: String, trim: true, unique: true, sparse: true },
    passwordHash: { type: String, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpiresAt: { type: Date, select: false },
    image: String,
    coverImage: String,
    bio: { type: String, default: "" },
    role: { type: String, enum: ["user", "admin", "support"], default: "user", index: true },
    accountStatus: { type: String, enum: ["active", "suspended", "banned", "deactivated", "deleted"], default: "active", index: true },
    defaultWorkspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", default: null },
    referralCode: { type: String, trim: true, uppercase: true, unique: true, sparse: true },
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    lastActiveAt: { type: Date, default: Date.now, index: true },
    language: { type: String, default: "en" },
    timezone: { type: String, default: "UTC" },
    themePreference: { type: String, enum: ["light", "dark", "system"], default: "system" },
    subscription: {
      planKey: { type: String, enum: ["free", "momentum_brain"], default: "free" },
      status: { type: String, enum: ["active", "expired", "cancelled", "pending", "failed", "trial", "paused"], default: "active" },
      currentPeriodStart: Date,
      currentPeriodEnd: Date,
      renewalDate: Date,
      trialStartedAt: Date,
      trialEndsAt: Date,
      trialUsed: { type: Boolean, default: false },
      razorpayCustomerId: String,
      razorpaySubscriptionId: String,
      stripeCustomerId: String,
      stripeSubscriptionId: String
    },
    aiUsage: {
      dateKey: String,
      count: { type: Number, default: 0 }
    },
    notificationPreference: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: false },
      sms: { type: Boolean, default: false }
    },
    emailVerified: Date,
    ...softDeleteFields
  },
  { timestamps: true }
);

UserSchema.index({ email: 1, isDeleted: 1 });
UserSchema.index({ phone: 1, isDeleted: 1 });
UserSchema.index({ createdAt: -1, accountStatus: 1 });

if (
  mongoose.models.User &&
  (!mongoose.models.User.schema.path("passwordResetTokenHash") || !mongoose.models.User.schema.path("defaultWorkspace"))
) {
  delete mongoose.models.User;
}

export const User = mongoose.models.User || mongoose.model("User", UserSchema);
