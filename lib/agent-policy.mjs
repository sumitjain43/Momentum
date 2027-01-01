const roleTools = Object.freeze({
  planning: ["list_tasks", "search_knowledge", "draft"], research: ["search_knowledge", "draft"], analytics: ["list_tasks", "draft"],
  project: ["list_tasks", "search_knowledge", "draft"], knowledge: ["search_knowledge", "draft"], review: ["search_knowledge", "draft"],
  learning: ["search_knowledge", "draft"], career: ["search_knowledge", "draft"], automation: ["list_tasks", "draft"]
});

import { assertSafeToolInput } from "./prompt-safety.mjs";

export function validateAgentRun(input = {}) {
  const role = String(input.role || "");
  if (!roleTools[role]) throw new Error("Unsupported agent role.");
  const maxSteps = Math.min(20, Math.max(1, Number(input.maxSteps) || 5));
  const runtimeBudgetMs = Math.min(120000, Math.max(100, Number(input.runtimeBudgetMs) || 30000));
  const steps = Array.isArray(input.steps) ? input.steps.slice(0, maxSteps).map((step) => ({ tool: String(step.tool || ""), input: assertSafeToolInput(step.input || {}), independent: Boolean(step.independent) })) : [];
  if (!steps.length) throw new Error("At least one bounded agent step is required.");
  const allowedTools = roleTools[role];
  const unsupported = steps.find((step) => !allowedTools.includes(step.tool));
  if (unsupported) throw new Error(`Tool ${unsupported.tool} is not allowed for the ${role} agent.`);
  return { role, maxSteps, runtimeBudgetMs, costBudgetMicros: Math.max(0, Number(input.costBudgetMicros) || 0), taskRef: String(input.taskRef || ""), steps, allowedTools };
}

export function isSafeParallelBatch(steps) { return steps.every((step) => step.independent && !["write", "send", "delete"].some((word) => step.tool.includes(word))); }

export { roleTools };
