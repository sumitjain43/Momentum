import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { User } from "@/models/User";
import { Payment } from "@/models/Payment";
import { PaymentHistory } from "@/models/PaymentHistory";
import { Subscription } from "@/models/Subscription";
import { SubscriptionHistory } from "@/models/SubscriptionHistory";
import { AIUsageEvent } from "@/models/AIUsageEvent";
import { createInvoice } from "@/services/payments/invoice.service";
import { createRazorpayOrder, createRazorpaySubscription, cancelRazorpaySubscription, verifyRazorpayPaymentSignature } from "@/services/payments/razorpay.service";
import { FREE_AI_DAILY_LIMIT, PLANS, PREMIUM_FEATURES } from "@/services/payments/plans";
import { upsertEntitlement } from "@/services/entitlement.service";

function dateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

export function isMomentumBrain(user) {
  const subscription = user?.subscription || {};
  const end = subscription.currentPeriodEnd || subscription.trialEndsAt;
  const isCurrent = !end || new Date(end).getTime() > Date.now();
  return subscription.planKey === "momentum_brain" && ["active", "trial"].includes(subscription.status) && isCurrent;
}

export async function getSubscriptionOverview(userId) {
  await connectDb();
  const user = await User.findById(userId).lean();
  if (!user) throw new AppError("User not found.", 404);
  const premium = isMomentumBrain(user);
  const usage = user.aiUsage?.dateKey === dateKey() ? user.aiUsage.count || 0 : 0;
  const limit = premium ? null : FREE_AI_DAILY_LIMIT;
  const renewalDate = user.subscription?.renewalDate || user.subscription?.currentPeriodEnd || null;
  const daysRemaining = renewalDate ? Math.max(0, Math.ceil((new Date(renewalDate).getTime() - Date.now()) / 86_400_000)) : null;

  return {
    planKey: user.subscription?.planKey || "free",
    status: user.subscription?.status || "active",
    isPremium: premium,
    renewalDate,
    daysRemaining,
    aiUsageToday: usage,
    aiDailyLimit: limit,
    aiRemainingToday: premium ? "Unlimited" : Math.max(0, FREE_AI_DAILY_LIMIT - usage),
    trialAvailable: !user.subscription?.trialUsed
  };
}

export async function consumeAIRequest(userId, feature = "basic_ai") {
  await connectDb();
  const user = await User.findById(userId);
  if (!user) throw new AppError("User not found.", 404);

  if (PREMIUM_FEATURES.has(feature) && !isMomentumBrain(user)) {
    await AIUsageEvent.create({ userId, feature, status: "limited" });
    throw new AppError("Unlock Momentum Brain", 402, { feature, upgradeRequired: true });
  }

  if (isMomentumBrain(user)) {
    await AIUsageEvent.create({ userId, feature, status: "success" });
    return { remaining: "Unlimited" };
  }

  const today = dateKey();
  if (user.aiUsage?.dateKey !== today) {
    user.aiUsage = { dateKey: today, count: 0 };
  }
  if ((user.aiUsage.count || 0) >= FREE_AI_DAILY_LIMIT) {
    await AIUsageEvent.create({ userId, feature: "unlimited_ai", status: "limited" });
    throw new AppError("Unlock Momentum Brain", 402, { feature: "unlimited_ai", upgradeRequired: true });
  }
  user.aiUsage.count += 1;
  await user.save();
  await AIUsageEvent.create({ userId, feature, status: "success" });
  return { remaining: FREE_AI_DAILY_LIMIT - user.aiUsage.count };
}

export async function startFreeTrial(userId) {
  await connectDb();
  const user = await User.findById(userId);
  if (!user) throw new AppError("User not found.", 404);
  if (user.subscription?.trialUsed) throw new AppError("Your free trial has already been used.", 409);
  const trialEndsAt = addDays(7);
  user.subscription = {
    ...(user.subscription || {}),
    planKey: "momentum_brain",
    status: "trial",
    trialUsed: true,
    trialStartedAt: new Date(),
    trialEndsAt,
    currentPeriodEnd: trialEndsAt,
    renewalDate: trialEndsAt
  };
  await user.save();
  await Subscription.create({ userId, planKey: "momentum_brain", billingCycle: "trial", status: "trial", startDate: new Date(), expiryDate: trialEndsAt, renewalDate: trialEndsAt, provider: "manual" });
  return getSubscriptionOverview(userId);
}

export async function activateTestSubscription(userId, billingCycle = "yearly") {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_TEST_SUBSCRIPTION_ACTIVATION !== "true") {
    throw new AppError("Test subscription activation is disabled.", 403);
  }

  await connectDb();
  const plan = billingCycle === "monthly" ? PLANS.momentum_brain_monthly : PLANS.momentum_brain_yearly;
  const expiryDate = addDays(billingCycle === "monthly" ? 30 : 365);
  const payment = await Payment.create({
    userId,
    planKey: "momentum_brain",
    amount: plan.price,
    status: "success",
    provider: "razorpay",
    transactionId: `test_${Date.now().toString(36)}`,
    rawPayload: { mode: "test_activation", billingCycle }
  });
  const subscription = await Subscription.create({
    userId,
    planKey: "momentum_brain",
    billingCycle,
    status: "active",
    startDate: new Date(),
    expiryDate,
    renewalDate: expiryDate,
    provider: "manual",
    lastTransactionId: payment.transactionId,
    metadata: { mode: "test_activation" }
  });

  payment.subscriptionId = subscription._id;
  await payment.save();
  await User.findByIdAndUpdate(userId, {
    subscription: {
      planKey: "momentum_brain",
      status: "active",
      currentPeriodStart: new Date(),
      currentPeriodEnd: expiryDate,
      renewalDate: expiryDate,
      trialUsed: true
    }
  });
  await createInvoice({ userId, subscriptionId: subscription._id, paymentId: payment._id, planKey: "momentum_brain", amount: payment.amount });
  await PaymentHistory.create({ userId, paymentId: payment._id, event: "subscription.test_activated", status: "success", transactionId: payment.transactionId, payload: { billingCycle } });
  await SubscriptionHistory.create({ userId, subscriptionId: subscription._id, event: "subscription.test_activated", toStatus: "active", planKey: "momentum_brain", payload: { billingCycle } });
  return getSubscriptionOverview(userId);
}

export async function createCheckout(userId, billingCycle = "monthly", idempotencyKey = null) {
  await connectDb();
  const plan = billingCycle === "yearly" ? PLANS.momentum_brain_yearly : PLANS.momentum_brain_monthly;
  if (idempotencyKey) {
    const existing = await Payment.findOne({ userId, checkoutIdempotencyKey: idempotencyKey }).select("+checkoutIdempotencyKey").lean();
    if (existing?.rawPayload?.id) return { order: existing.rawPayload, paymentId: existing._id, keyId: process.env.RAZORPAY_KEY_ID, plan, replayed: true };
  }
  const receipt = `mom_${String(userId).slice(-8)}_${Date.now().toString(36)}`;
  let payment;
  try { payment = await Payment.create({ userId, planKey: "momentum_brain", amount: plan.price, status: "created", provider: "razorpay", checkoutIdempotencyKey: idempotencyKey || undefined }); }
  catch (error) {
    if (error.code === 11000 && idempotencyKey) {
      const existing = await Payment.findOne({ userId, checkoutIdempotencyKey: idempotencyKey }).select("+checkoutIdempotencyKey").lean();
      if (existing?.rawPayload?.id) return { order: existing.rawPayload, paymentId: existing._id, keyId: process.env.RAZORPAY_KEY_ID, plan, replayed: true };
    }
    throw error;
  }
  let order;
  try { order = await createRazorpayOrder({ amount: plan.price, receipt, notes: { userId: String(userId), paymentId: String(payment._id), billingCycle } }); }
  catch (error) { await Payment.updateOne({ _id: payment._id }, { $set: { status: "failed", failureReason: String(error.message || "Checkout failed").slice(0, 500) } }); throw error; }
  payment.razorpayOrderId = order.id;
  payment.transactionId = order.id;
  payment.rawPayload = order;
  await payment.save();
  return { order, paymentId: payment._id, keyId: process.env.RAZORPAY_KEY_ID, plan, replayed: false };
}

export async function createProviderSubscription(userId, billingCycle = "monthly") {
  await connectDb();
  const planId = billingCycle === "yearly" ? process.env.RAZORPAY_YEARLY_PLAN_ID : process.env.RAZORPAY_MONTHLY_PLAN_ID;
  if (!planId) throw new AppError("Razorpay subscription plan is not configured.", 500);
  const subscription = await createRazorpaySubscription({ planId, notes: { userId: String(userId), billingCycle } });
  await Subscription.create({ userId, planKey: "momentum_brain", billingCycle, status: "pending", provider: "razorpay", providerSubscriptionId: subscription.id, razorpayPlanId: planId, razorpaySubscriptionId: subscription.id, metadata: subscription });
  return subscription;
}

export async function confirmRazorpayPayment(userId, payload) {
  await connectDb();
  const valid = verifyRazorpayPaymentSignature(payload);
  if (!valid) throw new AppError("Payment verification failed.", 400);
  const payment = await Payment.findOne({ userId, razorpayOrderId: payload.orderId });
  if (!payment) throw new AppError("Payment not found.", 404);
  if (payment.status === "success" && payment.razorpayPaymentId === payload.paymentId && payment.subscriptionId) return getSubscriptionOverview(userId);
  if (payment.status === "success" && payment.razorpayPaymentId !== payload.paymentId) throw new AppError("Payment has already been confirmed with a different transaction.", 409);
  const claimed = await Payment.findOneAndUpdate({ _id: payment._id, status: "created" }, { $set: { status: "pending", verificationClaimedAt: new Date() } }, { new: true });
  if (!claimed) {
    const current = await Payment.findById(payment._id).lean();
    if (current?.status === "success" && current.razorpayPaymentId === payload.paymentId && current.subscriptionId) return getSubscriptionOverview(userId);
    throw new AppError("Payment verification is already in progress.", 409);
  }
  const expiryDate = addDays(payload.billingCycle === "yearly" ? 365 : 30);
  const subscription = await Subscription.create({ userId, planKey: "momentum_brain", billingCycle: payload.billingCycle || "monthly", status: "active", startDate: new Date(), expiryDate, renewalDate: expiryDate, provider: "razorpay", lastTransactionId: payload.paymentId });
  payment.status = "success";
  payment.razorpayPaymentId = payload.paymentId;
  payment.razorpaySignature = payload.signature;
  payment.subscriptionId = subscription._id;
  payment.transactionId = payload.paymentId;
  await payment.save();
  await User.findByIdAndUpdate(userId, { subscription: { planKey: "momentum_brain", status: "active", currentPeriodStart: new Date(), currentPeriodEnd: expiryDate, renewalDate: expiryDate, trialUsed: true } });
  await createInvoice({ userId, subscriptionId: subscription._id, paymentId: payment._id, planKey: "momentum_brain", amount: payment.amount });
  await PaymentHistory.create({ userId, paymentId: payment._id, event: "payment.success", status: "success", transactionId: payload.paymentId, payload });
  await SubscriptionHistory.create({ userId, subscriptionId: subscription._id, event: "subscription.activated", toStatus: "active", planKey: "momentum_brain", payload });
  await upsertEntitlement({ subjectType: "user", subject: userId, plan: "personal_pro", source: "legacy_subscription", features: { premium: true }, limits: { aiDailyRequests: null } });
  return getSubscriptionOverview(userId);
}

export async function cancelSubscription(userId) {
  await connectDb();
  const subscription = await Subscription.findOne({ userId, planKey: "momentum_brain", status: { $in: ["active", "trial", "pending"] } }).sort({ createdAt: -1 });
  if (subscription?.razorpaySubscriptionId) await cancelRazorpaySubscription(subscription.razorpaySubscriptionId);
  if (subscription) {
    subscription.status = "cancelled";
    subscription.cancelAtPeriodEnd = true;
    await subscription.save();
    await SubscriptionHistory.create({ userId, subscriptionId: subscription._id, event: "subscription.cancelled", toStatus: "cancelled", planKey: subscription.planKey });
  }
  await User.findByIdAndUpdate(userId, { "subscription.status": "cancelled" });
  return getSubscriptionOverview(userId);
}
