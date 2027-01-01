import { AppError } from "@/lib/errors";
import { authorizeBusinessWorkspace } from "@/services/business-workspace.service";
import { compareScenarios, simulateScenario } from "@/lib/scenario-simulator.mjs";

export async function runScenario(actor, workspaceId, input) {
  await authorizeBusinessWorkspace(actor, workspaceId);
  try {
    const baseline = { baseline: input?.baseline || [], capacityMin: input?.capacityMin, changes: input?.changes || {} };
    return input?.alternatives ? { baseline: simulateScenario(baseline), alternatives: compareScenarios(baseline, input.alternatives) } : simulateScenario(baseline);
  } catch (error) { throw new AppError(error.message, 422); }
}
