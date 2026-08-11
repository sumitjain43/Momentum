const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1/models";
const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

function getApiKey() {
  return process.env.GEMINI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY || "";
}

function extractText(data) {
  return data?.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim() || "";
}

export async function generateGeminiText(prompt, options = {}) {
  const apiKey = getApiKey();
  if (!apiKey) {
    return {
      provider: "gemini",
      model: options.model || DEFAULT_MODEL,
      text: "",
      raw: null,
      skipped: true,
      reason: "Missing GEMINI_API_KEY."
    };
  }

  const model = options.model || DEFAULT_MODEL;
  const response = await fetch(`${GEMINI_API_URL}/${model}:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: options.temperature ?? 0.3,
        maxOutputTokens: options.maxOutputTokens ?? 1200,
        responseMimeType: options.responseMimeType
      }
    })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || "Gemini request failed.");
  }

  return { provider: "gemini", model, text: extractText(data), raw: data, skipped: false };
}

export function parseJsonResponse(text, fallback) {
  if (!text) return fallback;
  const cleaned = text.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    return fallback;
  }
}
