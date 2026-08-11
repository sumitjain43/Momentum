import { connectDb } from "@/lib/db";
import { FeatureFlag } from "@/models/FeatureFlag";

export async function listFeatureFlags() {
  await connectDb();
  return FeatureFlag.find().sort({ key: 1 }).lean();
}

export async function upsertFeatureFlag(payload) {
  await connectDb();
  return FeatureFlag.findOneAndUpdate({ key: payload.key }, payload, { new: true, upsert: true, runValidators: true });
}

export async function isFeatureEnabled(key, user = {}) {
  await connectDb();
  const flag = await FeatureFlag.findOne({ key }).lean();
  if (!flag?.enabled) return false;
  const now = Date.now();
  if (flag.startsAt && new Date(flag.startsAt).getTime() > now) return false;
  if (flag.endsAt && new Date(flag.endsAt).getTime() < now) return false;
  if (flag.audience === "premium" && user.subscription?.planKey !== "momentum_brain") return false;
  if (flag.audience === "admin" && user.role !== "admin") return false;
  if (flag.rolloutPercentage >= 100) return true;
  const seed = String(user._id || user.id || key).split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return seed % 100 < flag.rolloutPercentage;
}
