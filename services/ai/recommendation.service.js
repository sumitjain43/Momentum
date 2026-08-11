import { connectDb } from "@/lib/db";
import { RecommendationHistory } from "@/models/AIModels";

export async function recordRecommendation(user, recommendationType, input, output) {
  await connectDb();
  return RecommendationHistory.create({ user, recommendationType, input, output });
}
