import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { AIUsageEvent } from "@/models/AIUsageEvent";
import { Analytics } from "@/models/Analytics";
import { Payment } from "@/models/Payment";
import { Subscription } from "@/models/Subscription";
import { User } from "@/models/User";

function startOfDay(daysAgo = 0) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - daysAgo);
  return date;
}

function startOfYear() {
  return new Date(Date.UTC(new Date().getUTCFullYear(), 0, 1));
}

async function paidRevenueSince(date) {
  const result = await Payment.aggregate([
    { $match: { status: "success", createdAt: { $gte: date } } },
    { $group: { _id: null, amount: { $sum: "$amount" } } }
  ]);
  return Math.round((result[0]?.amount || 0) / 100);
}

export async function getAdminDashboardMetrics() {
  await connectDb();
  const now = new Date();
  const [totalUsers, activeUsers, freeUsers, brainUsers, todaySignups, dailyActiveUsers, weeklyActiveUsers, monthlyActiveUsers, monthlyRevenue, yearlyRevenue, totalAIRequests, scoreAverages, activeSubscriptions, cancelledSubscriptions, recentPayments, failedPayments, revenueChart, subscriptionGrowth] = await Promise.all([
    User.countDocuments({ accountStatus: { $ne: "deleted" } }),
    User.countDocuments({ accountStatus: "active" }),
    User.countDocuments({ "subscription.planKey": { $ne: "momentum_brain" }, accountStatus: "active" }),
    User.countDocuments({ "subscription.planKey": "momentum_brain", "subscription.status": { $in: ["active", "trial"] } }),
    User.countDocuments({ createdAt: { $gte: startOfDay() } }),
    User.countDocuments({ lastActiveAt: { $gte: startOfDay() } }),
    User.countDocuments({ lastActiveAt: { $gte: startOfDay(7) } }),
    User.countDocuments({ lastActiveAt: { $gte: startOfDay(30) } }),
    paidRevenueSince(startOfDay(30)),
    paidRevenueSince(startOfYear()),
    AIUsageEvent.countDocuments(),
    Analytics.aggregate([{ $group: { _id: null, momentum: { $avg: "$productivityPercentage" }, life: { $avg: "$goalProgressRate" } } }]),
    Subscription.countDocuments({ status: { $in: ["active", "trial"] } }),
    Subscription.countDocuments({ status: "cancelled" }),
    Payment.find({ status: "success" }).sort({ createdAt: -1 }).limit(8).lean(),
    Payment.find({ status: "failed" }).sort({ createdAt: -1 }).limit(8).lean(),
    Payment.aggregate([
      { $match: { status: "success", createdAt: { $gte: startOfDay(180) } } },
      { $group: { _id: { $dateToString: { date: "$createdAt", format: "%Y-%m" } }, revenue: { $sum: "$amount" } } },
      { $sort: { _id: 1 } }
    ]),
    Subscription.aggregate([
      { $match: { createdAt: { $gte: startOfDay(180) } } },
      { $group: { _id: { $dateToString: { date: "$createdAt", format: "%Y-%m" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ])
  ]);

  const conversionRate = totalUsers ? Math.round((brainUsers / totalUsers) * 100) : 0;
  const churnRate = activeSubscriptions + cancelledSubscriptions ? Math.round((cancelledSubscriptions / (activeSubscriptions + cancelledSubscriptions)) * 100) : 0;
  const mrr = monthlyRevenue;
  const arr = mrr * 12;

  return {
    generatedAt: now,
    totals: { totalUsers, activeUsers, freeUsers, brainUsers, todaySignups, dailyActiveUsers, weeklyActiveUsers, monthlyActiveUsers, totalAIRequests },
    scores: { averageMomentumScore: Math.round(scoreAverages[0]?.momentum || 0), averageLifeScore: Math.round(scoreAverages[0]?.life || 0) },
    revenue: { monthlyRevenue, yearlyRevenue, mrr, arr, conversionRate, trialConversionRate: conversionRate, churnRate, activeSubscriptions, cancelledSubscriptions },
    charts: {
      revenue: revenueChart.map((item) => ({ month: item._id, revenue: Math.round(item.revenue / 100) })),
      subscriptions: subscriptionGrowth.map((item) => ({ month: item._id, count: item.count }))
    },
    payments: { recent: recentPayments, failed: failedPayments }
  };
}

export async function listAdminUsers(searchParams) {
  await connectDb();
  const query = searchParams.get("q") || "";
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 20)));
  const filter = query ? { $or: [{ name: new RegExp(query, "i") }, { email: new RegExp(query, "i") }, { phone: new RegExp(query, "i") }] } : {};
  const [items, total] = await Promise.all([
    User.find(filter).select("-passwordHash").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    User.countDocuments(filter)
  ]);
  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function updateAdminUser(userId, action, value) {
  await connectDb();
  const user = await User.findById(userId);
  if (!user) throw new AppError("User not found.", 404);
  if (action === "suspend") user.accountStatus = "suspended";
  if (action === "ban") user.accountStatus = "banned";
  if (action === "delete") user.accountStatus = "deleted";
  if (action === "restore") user.accountStatus = "active";
  if (action === "role") user.role = value;
  if (action === "reset_subscription") user.subscription = { planKey: "free", status: "active", trialUsed: user.subscription?.trialUsed || false };
  await user.save();
  return user.toObject();
}
