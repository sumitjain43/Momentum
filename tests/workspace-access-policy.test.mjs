import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { hasWorkspaceCapability, workspaceCapabilities } from "../lib/workspace-access-policy.mjs";

describe("workspace capability policy", () => {
  it("allows an active owner to manage workspace settings, members, and billing", () => {
    const owner = { role: "owner", status: "active" };

    assert.equal(hasWorkspaceCapability(owner, workspaceCapabilities.manageSettings), true);
    assert.equal(hasWorkspaceCapability(owner, workspaceCapabilities.manageMembers), true);
    assert.equal(hasWorkspaceCapability(owner, workspaceCapabilities.manageBilling), true);
  });

  it("keeps billing owner-only while allowing an active admin to manage settings and members", () => {
    const admin = { role: "admin", status: "active" };

    assert.equal(hasWorkspaceCapability(admin, workspaceCapabilities.manageSettings), true);
    assert.equal(hasWorkspaceCapability(admin, workspaceCapabilities.manageMembers), true);
    assert.equal(hasWorkspaceCapability(admin, workspaceCapabilities.manageBilling), false);
  });

  it("denies broad workspace-management capabilities to team leads, members, and guests", () => {
    for (const role of ["team_lead", "member", "guest"]) {
      const membership = { role, status: "active" };
      for (const capability of Object.values(workspaceCapabilities)) {
        assert.equal(hasWorkspaceCapability(membership, capability), false, `${role} must not receive ${capability}`);
      }
    }
  });

  it("denies inactive memberships, unknown roles, and unknown capabilities", () => {
    assert.equal(hasWorkspaceCapability({ role: "owner", status: "invited" }, workspaceCapabilities.manageSettings), false);
    assert.equal(hasWorkspaceCapability({ role: "owner", status: "revoked" }, workspaceCapabilities.manageSettings), false);
    assert.equal(hasWorkspaceCapability({ role: "platform_admin", status: "active" }, workspaceCapabilities.manageSettings), false);
    assert.equal(hasWorkspaceCapability({ role: "owner", status: "active" }, "workspace:read-all"), false);
    assert.equal(hasWorkspaceCapability({ role: "owner", status: "active" }, "toString"), false);
    assert.equal(hasWorkspaceCapability(null, workspaceCapabilities.manageSettings), false);
  });
});
