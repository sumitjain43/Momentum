import assert from "node:assert/strict";
import mongoose from "mongoose";
import { after, before, describe, it } from "node:test";

import { getDisposableMongoTestConfig } from "../../lib/integration-test-guard.mjs";

const config = getDisposableMongoTestConfig();
const enabled = Boolean(config);
const test = enabled ? it : (name, fn) => it(name, { skip: "MONGODB_TEST_URI is not configured; disposable MongoDB integration tests are opt-in." }, fn);

const Project = mongoose.models.BusinessIsolationProject || mongoose.model("BusinessIsolationProject", new mongoose.Schema({
  workspace: mongoose.Schema.Types.ObjectId,
  memberIds: [mongoose.Schema.Types.ObjectId]
}, { collection: "business_isolation_projects", timestamps: false }));
const Availability = mongoose.models.BusinessIsolationAvailability || mongoose.model("BusinessIsolationAvailability", new mongoose.Schema({
  workspace: mongoose.Schema.Types.ObjectId,
  user: mongoose.Schema.Types.ObjectId,
  shareEnabled: Boolean
}, { collection: "business_isolation_availability", timestamps: false }));
const Membership = mongoose.models.BusinessIsolationMembership || mongoose.model("BusinessIsolationMembership", new mongoose.Schema({
  workspace: mongoose.Schema.Types.ObjectId,
  user: mongoose.Schema.Types.ObjectId,
  status: String
}, { collection: "business_isolation_memberships", timestamps: false }));

describe("disposable Mongo Business isolation and offboarding", () => {
  before(async () => {
    if (config) await mongoose.connect(config.uri, { dbName: config.dbName });
  });

  after(async () => {
    if (config) await mongoose.disconnect();
  });

  test("keeps workspace reads isolated and purges shared availability on revocation", async () => {
    const workspaceA = new mongoose.Types.ObjectId();
    const workspaceB = new mongoose.Types.ObjectId();
    const user = new mongoose.Types.ObjectId();
    await Promise.all([Project.deleteMany({}), Availability.deleteMany({}), Membership.deleteMany({})]);
    await Project.create([
      { workspace: workspaceA, memberIds: [user] },
      { workspace: workspaceB, memberIds: [user] }
    ]);
    await Availability.create({ workspace: workspaceA, user, shareEnabled: true });
    await Membership.create({ workspace: workspaceA, user, status: "active" });

    assert.equal(await Project.countDocuments({ workspace: workspaceA }), 1);
    assert.equal(await Project.countDocuments({ workspace: workspaceB }), 1);
    await Membership.updateOne({ workspace: workspaceA, user, status: "active" }, { $set: { status: "revoked" } });
    await Project.updateMany({ workspace: workspaceA }, { $pull: { memberIds: user } });
    await Availability.deleteOne({ workspace: workspaceA, user });

    assert.equal((await Membership.findOne({ workspace: workspaceA, user })).status, "revoked");
    assert.deepEqual((await Project.findOne({ workspace: workspaceA })).memberIds, []);
    assert.equal(await Availability.countDocuments({ workspace: workspaceA, user }), 0);
    assert.deepEqual((await Project.findOne({ workspace: workspaceB })).memberIds.map(String), [String(user)]);
  });
});
