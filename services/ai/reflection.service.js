import { connectDb } from "@/lib/db";
import { Reflection } from "@/models/AIModels";
import { extractMemories } from "@/services/ai/memory.service";

export async function createReflection(user, data) {
  await connectDb();
  const reflection = await Reflection.create({ ...data, user });
  const memories = await extractMemories(user, reflection.content, { type: "reflection", refId: reflection._id, excerpt: reflection.content });
  reflection.extractedMemoryIds = memories.map((memory) => memory._id);
  await reflection.save();
  return { reflection, memories };
}
