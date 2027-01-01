export const workspaceCapabilities = Object.freeze({
  viewWorkspace: "workspace:view",
  manageExecution: "workspace:manage-execution",
  writeReview: "workspace:write-review",
  manageSettings: "workspace:manage-settings",
  manageMembers: "workspace:manage-members",
  manageBilling: "workspace:manage-billing"
});

const rolesByCapability = {
  [workspaceCapabilities.viewWorkspace]: ["owner", "admin", "team_lead", "member", "guest"],
  [workspaceCapabilities.manageExecution]: ["owner", "admin", "team_lead"],
  [workspaceCapabilities.writeReview]: ["owner", "admin", "team_lead", "member"],
  [workspaceCapabilities.manageSettings]: ["owner", "admin"],
  [workspaceCapabilities.manageMembers]: ["owner", "admin"],
  [workspaceCapabilities.manageBilling]: ["owner"]
};

export function hasWorkspaceCapability(membership, capability) {
  if (!membership || membership.status !== "active") return false;
  if (!Object.hasOwn(rolesByCapability, capability)) return false;
  return rolesByCapability[capability].includes(membership.role);
}
