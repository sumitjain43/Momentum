import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { Referral } from "@/models/Referral";
import { Subscription } from "@/models/Subscription";
import { SubscriptionHistory } from "@/models/SubscriptionHistory";
import { User } from "@/models/User";

export const REFERRAL_REWARD_THRESHOLD = 5;
export const REFERRAL_REWARD_DAYS = 15;

function addDaysFrom(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function rewardBaseDate(user) {
  const currentEnd = user.subscription?.currentPeriodEnd || user.subscription?.renewalDate || user.subscription?.trialEndsAt;
  if (!currentEnd) return new Date();

  const endDate = new Date(currentEnd);
  return endDate.getTime() > Date.now() ? endDate : new Date();
}

async function grantReferralReward(userId, referrals) {
  const user = await User.findById(userId);
  if (!user) throw new AppError("User not found.", 404);

  const startDate = rewardBaseDate(user);
  const expiryDate = addDaysFrom(startDate, REFERRAL_REWARD_DAYS);
  const subscription = await Subscription.create({
    userId,
    planKey: "momentum_brain",
    billingCycle: "trial",
    status: "active",
    startDate,
    expiryDate,
    renewalDate: expiryDate,
    provider: "manual",
    metadata: {
      rewardType: "referral",
      referralIds: referrals.map((item) => item._id),
      threshold: REFERRAL_REWARD_THRESHOLD,
      daysGranted: REFERRAL_REWARD_DAYS
    }
  });

  user.subscription = {
    ...(user.subscription || {}),
    planKey: "momentum_brain",
    status: "active",
    currentPeriodStart: startDate,
    currentPeriodEnd: expiryDate,
    renewalDate: expiryDate,
    trialUsed: user.subscription?.trialUsed || false
  };
  await user.save();

  await Referral.updateMany(
    { _id: { $in: referrals.map((item) => item._id) } },
    {
      status: "rewarded",
      rewardMetadata: {
        subscriptionId: subscription._id,
        daysGranted: REFERRAL_REWARD_DAYS,
        rewardedAt: new Date()
      }
    }
  );

  await SubscriptionHistory.create({
    userId,
    subscriptionId: subscription._id,
    event: "subscription.referral_rewarded",
    toStatus: "active",
    planKey: "momentum_brain",
    payload: {
      referralIds: referrals.map((item) => item._id),
      threshold: REFERRAL_REWARD_THRESHOLD,
      daysGranted: REFERRAL_REWARD_DAYS
    }
  });

  return subscription;
}

export async function processReferralRewards(referrerId) {
  await connectDb();
  const successful = await Referral.find({ referrerId, status: "successful" }).sort({ convertedAt: 1, createdAt: 1 });
  const rewardCount = Math.floor(successful.length / REFERRAL_REWARD_THRESHOLD);
  const rewards = [];

  for (let index = 0; index < rewardCount; index += 1) {
    const batch = successful.slice(index * REFERRAL_REWARD_THRESHOLD, (index + 1) * REFERRAL_REWARD_THRESHOLD);
    rewards.push(await grantReferralReward(referrerId, batch));
  }

  return rewards;
}

export async function getReferralOverview(userId) {
  await connectDb();
  await processReferralRewards(userId);

  const user = await User.findById(userId).select("referralCode subscription").lean();
  const items = await Referral.find({ referrerId: userId }).sort({ createdAt: -1 }).lean();
  const successfulCount = items.filter((item) => ["successful", "rewarded"].includes(item.status)).length;
  const rewardedCount = items.filter((item) => item.status === "rewarded").length;
  const pendingRewardCount = items.filter((item) => item.status === "successful").length;
  const origin = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";

  const progress = pendingRewardCount % REFERRAL_REWARD_THRESHOLD;

  return {
    referralCode: user?.referralCode,
    shareLink: `${origin}/register?ref=${user?.referralCode}`,
    items,
    reward: {
      threshold: REFERRAL_REWARD_THRESHOLD,
      days: REFERRAL_REWARD_DAYS,
      successfulCount,
      rewardedCount,
      pendingRewardCount,
      progress,
      nextUnlockRemaining: REFERRAL_REWARD_THRESHOLD - progress,
      currentPeriodEnd: user?.subscription?.currentPeriodEnd || null
    }
  };
}

export async function trackReferralInvite(userId, email) {
  await connectDb();
  const user = await User.findById(userId).select("referralCode").lean();
  if (!user?.referralCode) throw new AppError("Referral code is not available yet.", 409);

  return Referral.findOneAndUpdate(
    { referrerId: userId, email: email.toLowerCase() },
    { referrerId: userId, email: email.toLowerCase(), code: user.referralCode, status: "pending" },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}
