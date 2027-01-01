const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1/models";
const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";
import { estimateTokenCostMicros } from "@/lib/ai-evaluation.mjs";

async function enforceAIGuardrails(options) {
  if (process.env.AI_KILL_SWITCH === "true") {
    return { blocked: true, reason: "AI temporarily disabled by operator." };
  }
  if (!options.actor) return { blocked: false };
  const { assertAIDailyBudget, recordAIUsage } = await import("@/services/entitlement.service");
  await assertAIDailyBudget(options.actor, options.workspace || null);
  return { blocked: false, recordAIUsage };
}

function getApiKey() {
  return process.env.GEMINI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY || "";
}

function extractText(data) {
  return data?.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim() || "";
}

export async function generateGeminiText(prompt, options = {}) {
  const startedAt = Date.now();
  const guardrails = await enforceAIGuardrails(options);
  if (guardrails.blocked) return { provider: "none", model: options.model || DEFAULT_MODEL, text: "", raw: null, skipped: true, manualFallback: true, reason: guardrails.reason, latencyMs: Date.now() - startedAt };
  const apiKey = getApiKey();
  if (!apiKey) {
    return {
      provider: "gemini",
      model: options.model || DEFAULT_MODEL,
      text: "",
      raw: null,
      skipped: true,
      manualFallback: true,
      reason: "Missing GEMINI_API_KEY.",
      latencyMs: Date.now() - startedAt
    };
  }

  const model = options.model || DEFAULT_MODEL;
  let data;
  try {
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
    data = await response.json();
  if (!response.ok) throw new Error(data?.error?.message || "Gemini request failed.");
  } catch (error) {
    return { provider: "gemini", model, text: "", raw: null, skipped: true, manualFallback: true, reason: "AI provider unavailable; use manual workflow.", errorCode: error.name === "AbortError" ? "timeout" : "provider_error", latencyMs: Date.now() - startedAt };
  }

  const usage = data?.usageMetadata || {};
  const inputTokens = Number(usage.promptTokenCount) || 0;
  const outputTokens = Number(usage.candidatesTokenCount) || 0;
  const costMicros = options.costMicros ?? estimateTokenCostMicros(inputTokens, outputTokens, { inputMicrosPerToken: Number(process.env.GEMINI_INPUT_MICROS_PER_TOKEN) || 0, outputMicrosPerToken: Number(process.env.GEMINI_OUTPUT_MICROS_PER_TOKEN) || 0 });
  if (guardrails.recordAIUsage) {
    await guardrails.recordAIUsage({ actor: options.actor, workspace: options.workspace || null, workflow: options.workflow || "gemini.generate", provider: "gemini", model, inputTokens, outputTokens, costMicros, requestKey: options.requestKey || `${options.workflow || "gemini.generate"}:${Date.now()}` });
  }
  return { provider: "gemini", model, text: extractText(data), raw: data, skipped: false, manualFallback: false, latencyMs: Date.now() - startedAt, usage: { inputTokens, outputTokens, costMicros } };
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
