import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { AgentRun } from "@/models/AgentRun";
import { validateAgentRun } from "@/lib/agent-policy.mjs";

export async function createBoundedAgentRun(user, input) {
  let run; try { run = validateAgentRun(input); } catch (error) { throw new AppError(error.message, 422); }
  await connectDb();
  return AgentRun.create({ user, workspace: input.workspace || null, ...run });
}

export async function getAgentRun(user, id) {
  await connectDb(); const run = await AgentRun.findOne({ _id: id, user }).lean(); if (!run) throw new AppError("Agent run not found.", 404); return run;
}
