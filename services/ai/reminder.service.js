import { connectDb } from "@/lib/db";
import { ActivityLog } from "@/models/ActivityLog";
import { AIPreferences, Timeline } from "@/models/AIModels";
import { Goal } from "@/models/Goal";
import { Habit } from "@/models/Habit";
import { HabitLog } from "@/models/HabitLog";
import { Task } from "@/models/Task";
import { browserNotificationService, emailService, pushNotificationService, smsService, whatsAppService } from "@/services/notifications";
import { listMemories } from "@/services/ai/memory.service";
import { NotificationHistory } from "@/models/NotificationHistory";
import { User } from "@/models/User";
import { Settings } from "@/models/Settings";
import { channelEnabled, hasRecipient, notificationDedupeKey, withinQuietHours } from "@/lib/notification-policy.mjs";

const channelMap = {
  email: emailService,
  sms: smsService,
  whatsapp: whatsAppService,
  push: pushNotificationService,
  browser: browserNotificationService
};

function todayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

function personalityPrefix(personality) {
  return {
    strict_coach: "Quick accountability check:",
    professional: "Momentum update:",
    funny: "Tiny plot twist:",
    motivational: "You can use this:",
    calm: "Gentle reminder:",
    minimal: "Reminder:",
    friendly: "Hey, small nudge:"
  }[personality || "friendly"];
}

export function renderReminderEmail({ title, message }) {
  return `<!doctype html><html><body style="margin:0;background:#f6f7fb;font-family:Arial,sans-serif;color:#172033"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border:1px solid #e5e7eb;border-radius:8px"><tr><td style="padding:24px"><h1 style="font-size:22px;margin:0 0 12px">${title}</h1><p style="font-size:16px;line-height:1.55;margin:0">${message}</p><div style="margin-top:24px;font-size:13px;color:#64748b">Momentum AI Companion</div></td></tr></table></td></tr></table></body></html>`;
}

export async function buildSmartReminder(user, type = "daily") {
  await connectDb();
  const { start, end } = todayRange();
  const [preferences, tasks, habits, habitLogs, goals, timeline, activity, memoriesResult] = await Promise.all([
    AIPreferences.findOne({ user, isDeleted: false }).lean(),
    Task.find({ user, isDeleted: false, status: { $ne: "completed" }, $or: [{ deadline: null }, { deadline: { $gte: start, $lt: end } }] }).limit(8).lean(),
    Habit.find({ user, isDeleted: false, status: "active" }).limit(8).lean(),
    HabitLog.find({ user, isDeleted: false }).sort({ date: -1 }).limit(30).lean(),
    Goal.find({ user, isDeleted: false, status: { $in: ["active", "not_started"] } }).limit(6).lean(),
    Timeline.find({ user, isDeleted: false }).sort({ occurredAt: -1 }).limit(8).lean(),
    ActivityLog.find({ user, isDeleted: false }).sort({ occurredAt: -1 }).limit(20).lean(),
    listMemories(user, { limit: 8 })
  ]);
  const topHabit = habits.sort((a, b) => (b.currentStreak || 0) - (a.currentStreak || 0))[0];
  const skippedHabit = habitLogs.find((log) => ["missed", "skipped"].includes(log.status));
  const goal = goals[0];
  const memory = memoriesResult.items[0];
  const prefix = personalityPrefix(preferences?.personality);
  let message = `${prefix} You have ${tasks.length} open item${tasks.length === 1 ? "" : "s"} today.`;
  if (topHabit?.longestStreak && topHabit.longestStreak - topHabit.currentStreak === 1) {
    message = `${prefix} You're only one day away from your longest ${topHabit.title} streak.`;
  } else if (skippedHabit && topHabit) {
    message = `${prefix} You skipped ${topHabit.title} recently. Let's continue today.`;
  } else if (memory?.futureReminder) {
    message = `${prefix} ${memory.title} is coming up. ${memory.description}`;
  } else if (goal) {
    message = `${prefix} ${goal.title} is at ${goal.progress || 0}%. One small step today keeps it alive.`;
  }
  return { type, title: "Momentum reminder", message, context: { tasks, habits, goals, timeline, activity, memories: memoriesResult.items } };
}

export async function sendSmartReminder(user, recipients = {}, channels = ["browser"], type = "daily") {
  await connectDb();
  const [account, settings] = await Promise.all([User.findById(user).select("email phone notificationPreference").lean(), Settings.findOne({ user, isDeleted: false }).lean()]);
  const reminder = await buildSmartReminder(user, type);
  const results = [];
  for (const channel of channels) {
    const service = channelMap[channel];
    if (!service) continue;
    const dedupeKey = notificationDedupeKey({ user, type, channel });
    if (channel !== "browser" && withinQuietHours(new Date(), settings?.timezone || account?.timezone || "UTC", settings?.notifications?.quietHours)) {
      results.push({ skipped: true, channel, reason: "Quiet hours are active." });
      continue;
    }
    if (!channelEnabled(channel, account, settings || {}) || !hasRecipient(channel, recipients, account || {})) {
      results.push({ skipped: true, channel, reason: "Notification preference or recipient is unavailable." });
      continue;
    }
    if (await NotificationHistory.exists({ userId: user, dedupeKey, status: { $in: ["queued", "delivered", "opened"] } })) {
      results.push({ skipped: true, channel, reason: "Duplicate reminder suppressed." });
      continue;
    }
    const history = await NotificationHistory.create({ userId: user, channel: channel === "browser" ? "push" : channel, dedupeKey, subject: reminder.title, recipient: recipients[channel] || account?.email || account?.phone, status: "queued" });
    let result;
    if (channel === "email") {
      result = await service.send({ to: recipients.email || account.email, subject: reminder.title, text: reminder.message, html: renderReminderEmail(reminder), metadata: { type } });
    } else if (channel === "sms") {
      result = await service.send({ to: recipients.sms || account.phone, message: reminder.message.slice(0, 240), metadata: { type } });
    } else if (channel === "whatsapp") {
      result = await service.send({ to: recipients.whatsapp || account.phone, message: reminder.message, metadata: { type } });
    } else if (channel === "push") {
      result = await service.send({ user, token: recipients.pushToken, title: reminder.title, body: reminder.message, data: { type } });
    } else {
      result = await service.send({ subscription: recipients.browserSubscription, title: reminder.title, body: reminder.message, data: { type } });
    }
    history.status = result?.queued === false ? "failed" : "delivered"; history.providerMessageId = result?.messageId || ""; history.error = result?.reason || ""; history.sentAt = new Date(); await history.save(); results.push(result);
  }
  return { reminder, results };
}
