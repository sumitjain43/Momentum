export function parseVoiceCommand(transcript = "") {
  const text = transcript.trim();
  const lower = text.toLowerCase();
  const base = { transcript: text, confidence: text ? 0.55 : 0 };
  if (/reflect|reflection|today i|i learned|i felt/.test(lower)) {
    return { ...base, resource: "reflection", data: { content: text } };
  }
  if (/habit|every day|weekday|daily|weekly/.test(lower)) {
    return { ...base, resource: "habit", data: { title: text.replace(/^remind me to /i, ""), type: /weekly/.test(lower) ? "weekly" : "daily" } };
  }
  if (/goal|become|finish|achieve/.test(lower)) {
    return { ...base, resource: "goal", data: { title: text, description: text } };
  }
  return { ...base, resource: "task", data: { title: text.replace(/^remind me to /i, "") } };
}
