import { connectDb } from "@/lib/db";
import { AIConversation } from "@/models/AIModels";
import { generateGeminiText } from "@/services/ai/gemini.service";
import { listMemories } from "@/services/ai/memory.service";
import { searchKnowledge } from "@/services/knowledge.service";
import { buildGroundedPrompt } from "@/lib/grounded-ai.mjs";
import crypto from "node:crypto";

export async function chatWithMomentum(user, message, conversationId = null, workspaceId = null) {
  await connectDb();
  const { items: memories } = await listMemories(user, { limit: 10 });
  const memoryContext = memories.map((memory) => `- ${memory.title}: ${memory.description}`).join("\n");
  const knowledge = workspaceId ? await searchKnowledge(user, workspaceId, message, 5) : { citations: [] };
  const prompt = buildGroundedPrompt({ question: message, sources: knowledge.citations, context: `User memories:\n${memoryContext || "No memories yet."}` });
  const requestKey = `chat:${user}:${crypto.createHash("sha256").update(`${conversationId || "new"}:${message}`).digest("hex").slice(0, 32)}`;
  const result = await generateGeminiText(prompt, { actor: user, workspace: workspaceId, workflow: "ai.chat", requestKey, temperature: 0.5 });
  const assistantMessage = result.text || (knowledge.answer || "I am ready to help, but AI is currently unavailable. Continue with the manual workflow.");
  const conversation =
    conversationId
      ? await AIConversation.findOneAndUpdate(
          { _id: conversationId, user, isDeleted: false },
          { $push: { messages: [{ role: "user", content: message }, { role: "assistant", content: assistantMessage }] } },
          { new: true }
        )
      : await AIConversation.create({ user, messages: [{ role: "user", content: message }, { role: "assistant", content: assistantMessage }] });

  return { conversation, message: assistantMessage, provider: result.provider, model: result.model, manualFallback: Boolean(result.manualFallback), citations: knowledge.citations || [] };
}
