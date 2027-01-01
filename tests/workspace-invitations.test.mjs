import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createInvitationToken, hashInvitationToken, invitationIsUsable } from "../lib/workspace-invitations.mjs";

describe("workspace invitation primitives", () => {
  it("creates a high-entropy token and stores only its hash", () => {
    const { token, tokenHash } = createInvitationToken();
    assert.match(token, /^[a-f\d]{64}$/);
    assert.equal(tokenHash, hashInvitationToken(token));
    assert.notEqual(token, tokenHash);
  });

  it("accepts only pending, unexpired invitations", () => {
    const now = new Date("2026-12-30T00:00:00.000Z");
    assert.equal(invitationIsUsable({ status: "pending", expiresAt: "2026-12-31T00:00:00.000Z" }, now), true);
    assert.equal(invitationIsUsable({ status: "accepted", expiresAt: "2026-12-31T00:00:00.000Z" }, now), false);
    assert.equal(invitationIsUsable({ status: "pending", expiresAt: "2026-12-29T00:00:00.000Z" }, now), false);
  });
});
