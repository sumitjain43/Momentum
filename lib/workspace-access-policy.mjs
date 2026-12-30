export const workspaceCapabilities = Object.freeze({
  manageSettings: "workspace:manage-settings",
  manageMembers: "workspace:manage-members",
  manageBilling: "workspace:manage-billing"
});

const rolesByCapability = {
  [workspaceCapabilities.manageSettings]: ["owner", "admin"],
  [workspaceCapabilities.manageMembers]: ["owner", "admin"],
  [workspaceCapabilities.manageBilling]: ["owner"]
};

export function hasWorkspaceCapability(membership, capability) {
  if (!membership || membership.status !== "active") return false;
  if (!Object.hasOwn(rolesByCapability, capability)) return false;
  return rolesByCapability[capability].includes(membership.role);
}
