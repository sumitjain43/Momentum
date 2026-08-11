import { connectDb } from "@/lib/db";
import { AIConversation } from "@/models/AIModels";
import { generateGeminiText } from "@/services/ai/gemini.service";
import { listMemories } from "@/services/ai/memory.service";

export async function chatWithMomentum(user, message, conversationId = null) {
  await connectDb();
  const { items: memories } = await listMemories(user, { limit: 10 });
  const memoryContext = memories.map((memory) => `- ${memory.title}: ${memory.description}`).join("\n");
  const prompt = `You are Momentum, an AI life companion. Use remembered context when helpful.

Memories:
${memoryContext || "No memories yet."}

User:
${message}`;
  const result = await generateGeminiText(prompt, { temperature: 0.5 });
  const assistantMessage = result.text || "I am ready to help, but Gemini is not configured yet.";
  const conversation =
    conversationId
      ? await AIConversation.findOneAndUpdate(
          { _id: conversationId, user, isDeleted: false },
          { $push: { messages: [{ role: "user", content: message }, { role: "assistant", content: assistantMessage }] } },
          { new: true }
        )
      : await AIConversation.create({ user, messages: [{ role: "user", content: message }, { role: "assistant", content: assistantMessage }] });

  return { conversation, message: assistantMessage, provider: result.provider, model: result.model };
}
