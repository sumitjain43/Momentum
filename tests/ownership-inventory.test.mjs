import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildOwnershipBackfillPlan, classifyOwnership, rollbackOwnershipBackfill, summarizeOwnership, isIdempotentBackfillUpdate } from "../lib/migration/ownership-inventory.mjs";

describe("ownership migration inventory", () => {
  it("classifies mapped, backfillable, and orphaned records", () => {
    assert.equal(classifyOwnership({ user: "u", workspace: "w" }), "mapped");
    assert.equal(classifyOwnership({ user: "u" }), "needs_workspace_backfill");
    assert.equal(classifyOwnership({}), "orphaned");
    assert.deepEqual(summarizeOwnership([{ user: "u", workspace: "w" }, { user: "u" }, {}]), { mapped: 1, needs_workspace_backfill: 1, orphaned: 1 });
  });

  it("recognizes safe reruns without overwriting a different workspace", () => {
    assert.equal(isIdempotentBackfillUpdate({ workspace: "w1" }, "w1"), true);
    assert.equal(isIdempotentBackfillUpdate({ workspace: "w1" }, "w2"), false);
    assert.equal(isIdempotentBackfillUpdate({}, "w1"), false);
  });

  it("builds a reversible synthetic backfill plan", () => {
    const records = [{ _id: "t1", user: "u1" }, { _id: "t2", user: "u2", workspace: "w-old" }];
    const plan = buildOwnershipBackfillPlan(records, { u1: "w1", u2: "w2" });
    assert.deepEqual(plan, [{ id: "t1", workspace: "w1", previousWorkspace: null }]);
    const afterBackfill = [{ ...records[0], workspace: "w1" }, records[1]];
    assert.deepEqual(rollbackOwnershipBackfill(afterBackfill, plan), records);
  });
});
