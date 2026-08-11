import { connectDb } from "@/lib/db";
import { Timeline } from "@/models/AIModels";

export async function listTimeline(user, limit = 50) {
  await connectDb();
  return Timeline.find({ user, isDeleted: false }).sort({ occurredAt: -1 }).limit(limit).lean();
}
