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

  it("grants only the least-privilege execution capabilities to team leads, members, and guests", () => {
    assert.equal(hasWorkspaceCapability({ role: "team_lead", status: "active" }, workspaceCapabilities.viewWorkspace), true);
    assert.equal(hasWorkspaceCapability({ role: "team_lead", status: "active" }, workspaceCapabilities.manageExecution), true);
    assert.equal(hasWorkspaceCapability({ role: "team_lead", status: "active" }, workspaceCapabilities.writeReview), true);
    assert.equal(hasWorkspaceCapability({ role: "member", status: "active" }, workspaceCapabilities.viewWorkspace), true);
    assert.equal(hasWorkspaceCapability({ role: "member", status: "active" }, workspaceCapabilities.manageExecution), false);
    assert.equal(hasWorkspaceCapability({ role: "member", status: "active" }, workspaceCapabilities.writeReview), true);
    assert.equal(hasWorkspaceCapability({ role: "guest", status: "active" }, workspaceCapabilities.viewWorkspace), true);
    assert.equal(hasWorkspaceCapability({ role: "guest", status: "active" }, workspaceCapabilities.manageExecution), false);
    assert.equal(hasWorkspaceCapability({ role: "guest", status: "active" }, workspaceCapabilities.writeReview), false);
  });

  it("denies inactive memberships, unknown roles, and unknown capabilities", () => {
    assert.equal(hasWorkspaceCapability({ role: "owner", status: "invited" }, workspaceCapabilities.manageSettings), false);
    assert.equal(hasWorkspaceCapability({ role: "owner", status: "revoked" }, workspaceCapabilities.manageSettings), false);
    assert.equal(hasWorkspaceCapability({ role: "platform_admin", status: "active" }, workspaceCapabilities.manageSettings), false);
    assert.equal(hasWorkspaceCapability({ role: "owner", status: "active" }, "workspace:read-all"), false);
    assert.equal(hasWorkspaceCapability({ role: "owner", status: "active" }, "toString"), false);
    assert.equal(hasWorkspaceCapability(null, workspaceCapabilities.manageSettings), false);
  });

  it("keeps the authorization matrix explicit for every role/capability pair", () => {
    const allowed = {
      owner: new Set(Object.values(workspaceCapabilities)),
      admin: new Set([
        workspaceCapabilities.viewWorkspace,
        workspaceCapabilities.manageExecution,
        workspaceCapabilities.writeReview,
        workspaceCapabilities.manageSettings,
        workspaceCapabilities.manageMembers
      ]),
      team_lead: new Set([workspaceCapabilities.viewWorkspace, workspaceCapabilities.manageExecution, workspaceCapabilities.writeReview]),
      member: new Set([workspaceCapabilities.viewWorkspace, workspaceCapabilities.writeReview]),
      guest: new Set([workspaceCapabilities.viewWorkspace])
    };
    for (const [role, capabilities] of Object.entries(allowed)) {
      for (const capability of Object.values(workspaceCapabilities)) {
        assert.equal(hasWorkspaceCapability({ role, status: "active" }, capability), capabilities.has(capability), `${role}:${capability}`);
      }
    }
  });
});
