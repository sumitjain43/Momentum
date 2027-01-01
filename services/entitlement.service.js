import mongoose from "mongoose";
import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { Entitlement } from "@/models/Entitlement";
import { AIUsageEvent } from "@/models/AIUsageEvent";
import { FeatureFlag } from "@/models/FeatureFlag";
import { User } from "@/models/User";

const defaultLimits = Object.freeze({ aiDailyRequests: 20 });

function validSubject(subject) {
  if (!mongoose.Types.ObjectId.isValid(subject)) throw new AppError("Invalid entitlement subject.", 422);
}

export async function getEntitlement(subjectType, subject) {
  validSubject(subject);
  await connectDb();
  const item = await Entitlement.findOne({ subjectType, subject, status: "active" }).lean();
  return item || { subjectType, subject, plan: "free", source: "default", features: {}, limits: defaultLimits };
}

export async function upsertEntitlement({ subjectType, subject, plan, source = "manual", features = {}, limits = {} }) {
  validSubject(subject);
  if (!["user", "workspace"].includes(subjectType)) throw new AppError("Invalid entitlement subject type.", 422);
  await connectDb();
  return Entitlement.findOneAndUpdate(
    { subjectType, subject },
    { $set: { plan, source, features, limits: { ...defaultLimits, ...limits }, status: "active" } },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
  ).lean();
}

export async function recordAIUsage({ actor, workspace = null, workflow, provider, model, inputTokens = 0, outputTokens = 0, costMicros = 0, requestKey, metadata = {} }) {
  validSubject(actor);
  if (!workflow || !requestKey) throw new AppError("AI workflow and request key are required.", 422);
  await connectDb();
  try {
    return await AIUsageEvent.create({ actor, workspace, workflow, provider, model, inputTokens, outputTokens, costMicros, requestKey, metadata });
  } catch (error) {
    if (error.code === 11000) return AIUsageEvent.findOne({ actor, requestKey }).lean();
    throw error;
  }
}

export async function assertAIDailyBudget(actor, workspace = null) {
  validSubject(actor);
  const entitlement = await getEntitlement(workspace ? "workspace" : "user", workspace || actor);
  const configuredLimit = entitlement.limits?.aiDailyRequests;
  // null explicitly means unlimited for paid plans; undefined falls back to free quota.
  if (configuredLimit === null) return { limit: null, used: 0, remaining: "Unlimited" };
  const limit = Number(configuredLimit ?? defaultLimits.aiDailyRequests);
  await connectDb();
  const since = new Date(); since.setUTCHours(0, 0, 0, 0);
  const count = await AIUsageEvent.countDocuments({ actor, ...(workspace ? { workspace } : {}), createdAt: { $gte: since } });
  if (count >= limit) throw new AppError("AI daily usage limit reached.", 429, { limit, used: count });
  return { limit, used: count, remaining: limit - count };
}

export async function isFeatureEnabled(key, { audience = "all", now = new Date() } = {}) {
  await connectDb();
  const flag = await FeatureFlag.findOne({ key }).lean();
  if (!flag || !flag.enabled) return false;
  if (flag.startsAt && new Date(flag.startsAt) > now) return false;
  if (flag.endsAt && new Date(flag.endsAt) <= now) return false;
  if (flag.audience !== "all" && flag.audience !== audience) return false;
  return Math.random() * 100 < flag.rolloutPercentage;
}

export async function reconcileLegacyUserEntitlement(userId) {
  validSubject(userId);
  await connectDb();
  const user = await User.findById(userId).select("subscription").lean();
  if (!user) throw new AppError("User not found.", 404);
  const subscription = user.subscription || {};
  const active = ["active", "trial"].includes(subscription.status) && (!subscription.currentPeriodEnd || new Date(subscription.currentPeriodEnd) > new Date());
  const plan = active && subscription.planKey ? subscription.planKey : "free";
  const limits = plan === "momentum_brain" ? { aiDailyRequests: null } : defaultLimits;
  return upsertEntitlement({ subjectType: "user", subject: userId, plan, source: "legacy_subscription", features: { legacySubscription: true, premium: plan === "momentum_brain" }, limits });
}
