import { NotificationService } from "@/services/notifications/base-service";

export class EmailService extends NotificationService {
  constructor() {
    super("email");
  }

  async send({ to, subject, html, text, metadata = {} }) {
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
      return { queued: false, channel: this.channel, to, subject, html, text, metadata, reason: "SMTP is not configured." };
    }

    try {
      const dynamicImport = new Function("specifier", "return import(specifier)");
      const nodemailer = await dynamicImport("nodemailer");
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === "true",
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      });
      const info = await transporter.sendMail({
        from: process.env.EMAIL_FROM || process.env.SMTP_USER,
        to,
        subject,
        html,
        text
      });
      return { queued: true, channel: this.channel, to, subject, messageId: info.messageId, metadata };
    } catch (error) {
      return { queued: false, channel: this.channel, to, subject, metadata, reason: error.message };
    }
  }
}

export const emailService = new EmailService();
