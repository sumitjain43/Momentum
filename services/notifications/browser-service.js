import { NotificationService } from "@/services/notifications/base-service";

export class BrowserNotificationService extends NotificationService {
  constructor() {
    super("browser");
  }

  async send({ subscription, title, body, data = {} }) {
    if (!subscription) {
      return { queued: false, channel: this.channel, title, body, data, reason: "Browser subscription is missing." };
    }
    return { queued: true, channel: this.channel, subscription, title, body, data };
  }
}

export const browserNotificationService = new BrowserNotificationService();
