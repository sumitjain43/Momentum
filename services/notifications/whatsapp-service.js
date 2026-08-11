import { NotificationService } from "@/services/notifications/base-service";

export class WhatsAppService extends NotificationService {
  constructor() {
    super("whatsapp");
  }

  async send({ to, message, metadata = {} }) {
    const token = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    if (!token || !phoneNumberId) {
      return { queued: false, channel: this.channel, to, message, metadata, reason: "WhatsApp Cloud API is not configured." };
    }

    const response = await fetch(`https://graph.facebook.com/v20.0/${phoneNumberId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { preview_url: false, body: message }
      })
    });
    const data = await response.json();
    return { queued: response.ok, channel: this.channel, to, message, providerId: data.messages?.[0]?.id, metadata, error: response.ok ? null : data.error?.message };
  }
}

export const whatsAppService = new WhatsAppService();
