import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { billingPlan, seatLimitAllows } from "@/lib/billing-policy.mjs";
import { Entitlement } from "@/models/Entitlement";
import { WorkspaceMembership } from "@/models/WorkspaceMembership";
import { requireWorkspaceCapability } from "@/services/workspace-access.service";
import { getEntitlement, upsertEntitlement } from "@/services/entitlement.service";
import { workspaceCapabilities } from "@/lib/workspace-access-policy.mjs";

async function authorizeBilling(actor, workspaceId) {
  const access = await requireWorkspaceCapability(actor, workspaceId, workspaceCapabilities.manageBilling);
  await connectDb();
  const activeSeats = await WorkspaceMembership.countDocuments({ workspace: workspaceId, status: "active" });
  return { access, activeSeats };
}

export async function getWorkspaceBilling(actor, workspaceId) {
  const { access, activeSeats } = await authorizeBilling(actor, workspaceId);
  const entitlement = await getEntitlement("workspace", workspaceId);
  const plan = billingPlan(entitlement.plan);
  return { workspaceId, kind: access.workspaceKind, plan: entitlement.plan, features: entitlement.features || {}, limits: { ...plan, ...(entitlement.limits || {}) }, activeSeats, seatsRemaining: Math.max(0, Number(entitlement.limits?.seats ?? plan.seats) - activeSeats), status: entitlement.status, validUntil: entitlement.validUntil || null };
}

export async function setWorkspaceBillingPlan(actor, workspaceId, { plan: planKey, seats = null } = {}) {
  const { activeSeats } = await authorizeBilling(actor, workspaceId);
  const plan = billingPlan(planKey);
  if (!planKey || plan.key !== planKey || planKey === "personal_pro") throw new AppError("Unsupported organization billing plan.", 422);
  const requestedLimit = seats === null ? plan.seats : Math.floor(Number(seats));
  if (!Number.isInteger(requestedLimit) || requestedLimit < 1 || requestedLimit > 10000) throw new AppError("Seat limit must be between 1 and 10000.", 422);
  if (!seatLimitAllows(activeSeats, 0, requestedLimit)) throw new AppError("Seat limit cannot be below active membership count.", 409, { activeSeats, requestedLimit });
  const entitlement = await upsertEntitlement({ subjectType: "workspace", subject: workspaceId, plan: planKey, source: "workspace", features: { business: true, billingManaged: true }, limits: { seats: requestedLimit, aiDailyRequests: plan.aiDailyRequests } });
  return { entitlement, activeSeats, seatsRemaining: requestedLimit - activeSeats };
}

export async function assertWorkspaceSeatAvailable(workspaceId, additionalSeats = 1) {
  await connectDb();
  const entitlement = await Entitlement.findOne({ subjectType: "workspace", subject: workspaceId, status: "active" }).lean();
  const plan = billingPlan(entitlement?.plan);
  const limit = Number(entitlement?.limits?.seats ?? plan.seats);
  const activeSeats = await WorkspaceMembership.countDocuments({ workspace: workspaceId, status: "active" });
  if (!seatLimitAllows(activeSeats, additionalSeats, limit)) throw new AppError("Workspace seat limit reached.", 403, { activeSeats, additionalSeats, limit });
  return { activeSeats, additionalSeats, limit, remaining: limit - activeSeats - additionalSeats };
}
