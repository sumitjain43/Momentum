import { Buffer } from "buffer";
import { URLSearchParams } from "url";

import { NotificationService } from "@/services/notifications/base-service";

export class SmsService extends NotificationService {
  constructor() {
    super("sms");
  }

  async send({ to, message, metadata = {} }) {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_PHONE_NUMBER;
    if (!accountSid || !authToken || !from) {
      return { queued: false, channel: this.channel, to, message, metadata, reason: "Twilio SMS is not configured." };
    }

    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: new URLSearchParams({ To: to, From: from, Body: message })
    });
    const data = await response.json();
    return { queued: response.ok, channel: this.channel, to, message, providerId: data.sid, metadata, error: response.ok ? null : data.message };
  }
}

export const smsService = new SmsService();
