import { NotificationService } from "@/services/notifications/base-service";

export class PushNotificationService extends NotificationService {
  constructor() {
    super("push");
  }

  async send({ user, token, title, body, data = {} }) {
    const serverKey = process.env.FIREBASE_SERVER_KEY;
    if (!serverKey || !token) {
      return { queued: false, channel: this.channel, user, title, body, data, reason: "Firebase Cloud Messaging is not configured." };
    }

    const response = await fetch("https://fcm.googleapis.com/fcm/send", {
      method: "POST",
      headers: { Authorization: `key=${serverKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ to: token, notification: { title, body }, data })
    });
    const result = await response.json();
    return { queued: response.ok, channel: this.channel, user, title, body, data, provider: result };
  }
}

export const pushNotificationService = new PushNotificationService();
