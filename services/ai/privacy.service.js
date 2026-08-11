import { AIConversation, AIMemory, AIPreferences, AISuggestion, PromptHistory, Timeline } from "@/models/AIModels";

export async function exportAIData(user) {
  const [memories, timeline, conversations, suggestions, promptHistory, preferences] = await Promise.all([
    AIMemory.find({ user, isDeleted: false }).lean(),
    Timeline.find({ user, isDeleted: false }).lean(),
    AIConversation.find({ user, isDeleted: false }).lean(),
    AISuggestion.find({ user, isDeleted: false }).lean(),
    PromptHistory.find({ user, isDeleted: false }).lean(),
    AIPreferences.findOne({ user, isDeleted: false }).lean()
  ]);
  return { memories, timeline, conversations, suggestions, promptHistory, preferences, exportedAt: new Date().toISOString() };
}

export async function clearAIData(user, scope = "conversations") {
  const update = { isDeleted: true, deletedAt: new Date() };
  const scopes = {
    memories: () => AIMemory.updateMany({ user, isDeleted: false }, update),
    timeline: () => Timeline.updateMany({ user, isDeleted: false }, update),
    conversations: () => AIConversation.updateMany({ user, isDeleted: false }, update),
    suggestions: () => AISuggestion.updateMany({ user, isDeleted: false }, update),
    history: () => PromptHistory.updateMany({ user, isDeleted: false }, update)
  };
  return (scopes[scope] || scopes.conversations)();
}
