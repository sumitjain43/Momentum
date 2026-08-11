import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { connectDb } from "@/lib/db";
import { handleRouteError, requireAuth, validate } from "@/lib/middleware/api";
import { Feedback } from "@/models/Feedback";
import { User } from "@/models/User";
import { emailService } from "@/services/notifications";

const feedbackSchema = z.object({
  type: z.enum(["ai_rating", "incorrect_suggestion", "idea", "feature_request", "app_feedback", "bug_report"]),
  rating: z.number().min(1).max(5).optional(),
  title: z.string().trim().min(1),
  message: z.string().trim().min(1)
});

const feedbackTypeLabels = {
  ai_rating: "AI rating",
  incorrect_suggestion: "Incorrect suggestion",
  idea: "Idea",
  feature_request: "Feature request",
  app_feedback: "App feedback",
  bug_report: "Bug report"
};

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function feedbackEmail({ item, payload, user }) {
  const type = feedbackTypeLabels[payload.type] || payload.type;
  const submittedAt = item.createdAt ? new Date(item.createdAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }) : "Just now";
  const userName = user?.name || "Unknown user";
  const userEmail = user?.email || "No email on account";
  const rating = payload.rating ? `${payload.rating}/5` : "Not provided";
  const subject = `[Momentum Feedback] ${type}: ${payload.title}`;
  const text = [
    `New Momentum feedback`,
    ``,
    `Type: ${type}`,
    `Title: ${payload.title}`,
    `Rating: ${rating}`,
    `Submitted: ${submittedAt}`,
    `Feedback ID: ${item._id}`,
    ``,
    `User: ${userName}`,
    `Email: ${userEmail}`,
    `User ID: ${item.userId}`,
    ``,
    `Message:`,
    payload.message
  ].join("\n");
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.5;color:#111827">
      <h2 style="margin:0 0 16px">New Momentum feedback</h2>
      <table style="border-collapse:collapse;width:100%;max-width:640px">
        <tr><td style="padding:6px 0;font-weight:700">Type</td><td>${escapeHtml(type)}</td></tr>
        <tr><td style="padding:6px 0;font-weight:700">Title</td><td>${escapeHtml(payload.title)}</td></tr>
        <tr><td style="padding:6px 0;font-weight:700">Rating</td><td>${escapeHtml(rating)}</td></tr>
        <tr><td style="padding:6px 0;font-weight:700">Submitted</td><td>${escapeHtml(submittedAt)}</td></tr>
        <tr><td style="padding:6px 0;font-weight:700">Feedback ID</td><td>${escapeHtml(item._id)}</td></tr>
        <tr><td style="padding:6px 0;font-weight:700">User</td><td>${escapeHtml(userName)}</td></tr>
        <tr><td style="padding:6px 0;font-weight:700">Email</td><td>${escapeHtml(userEmail)}</td></tr>
        <tr><td style="padding:6px 0;font-weight:700">User ID</td><td>${escapeHtml(item.userId)}</td></tr>
      </table>
      <h3 style="margin:20px 0 8px">Message</h3>
      <div style="white-space:pre-wrap;border:1px solid #e5e7eb;border-radius:8px;padding:12px;background:#f9fafb">${escapeHtml(payload.message)}</div>
    </div>
  `;
  return { subject, text, html };
}

export async function POST(request) {
  try {
    const userId = await requireAuth();
    const payload = validate(feedbackSchema, await request.json());
    await connectDb();
    const item = await Feedback.create({ userId, ...payload });
    const user = await User.findById(userId).select("name email").lean();
    const recipient = process.env.FEEDBACK_NOTIFICATION_EMAIL || "jain77282@gmail.com";
    const email = await emailService.send({
      to: recipient,
      ...feedbackEmail({ item, payload, user }),
      metadata: { feedbackId: String(item._id), userId: String(userId), type: payload.type }
    });
    return apiSuccess({ item, email }, email.queued ? "Feedback submitted and emailed." : "Feedback submitted. Email delivery could not be completed.", 201);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function GET() {
  try {
    const userId = await requireAuth();
    await connectDb();
    const items = await Feedback.find({ userId }).sort({ createdAt: -1 }).limit(10).lean();
    return apiSuccess({ items }, "Feedback history loaded.");
  } catch (error) {
    return handleRouteError(error);
  }
}
