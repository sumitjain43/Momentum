export function notificationDedupeKey({ user, type, channel, day = new Date().toISOString().slice(0, 10) }) { return `${user}:${type}:${channel}:${day}`; }
export function channelEnabled(channel, user = {}, settings = {}) {
  if (channel === "browser") return true;
  const enabled = settings.notifications?.[channel];
  const userEnabled = user.notificationPreference?.[channel];
  return enabled !== false && userEnabled !== false;
}
export function hasRecipient(channel, recipients = {}, user = {}) { if (channel === "email") return Boolean(recipients.email || user.email); if (channel === "sms") return Boolean(recipients.sms || user.phone); if (channel === "whatsapp") return Boolean(recipients.whatsapp || user.phone); if (channel === "push") return Boolean(recipients.pushToken); return Boolean(recipients.browserSubscription); }

function minutes(value) {
  const match = /^(\d{2}):(\d{2})$/.exec(String(value || ""));
  if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function withinQuietHours(date = new Date(), timezone = "UTC", quietHours = {}) {
  if (!quietHours?.enabled) return false;
  const start = minutes(quietHours.start); const end = minutes(quietHours.end);
  if (start === null || end === null || start === end) return false;
  let current;
  try {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
    current = Number(parts.find((part) => part.type === "hour")?.value) * 60 + Number(parts.find((part) => part.type === "minute")?.value);
  } catch { current = date.getUTCHours() * 60 + date.getUTCMinutes(); }
  return start < end ? current >= start && current < end : current >= start || current < end;
}
