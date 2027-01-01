import mongoose from "mongoose";

const NotificationHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    channel: { type: String, enum: ["email", "sms", "whatsapp", "push"], required: true, index: true },
    subject: String,
    recipient: String,
    status: { type: String, enum: ["queued", "delivered", "opened", "failed"], default: "queued", index: true },
    providerMessageId: String,
    dedupeKey: { type: String, trim: true, index: true },
    error: String,
    sentAt: Date,
    openedAt: Date
  },
  { timestamps: true }
);

export const NotificationHistory = mongoose.models.NotificationHistory || mongoose.model("NotificationHistory", NotificationHistorySchema);
