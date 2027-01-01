import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import { getDisposableMongoTestConfig, mongoIntegrationSkipReason } from "../../lib/integration-test-guard.mjs";

const skipReason = mongoIntegrationSkipReason();

test("disposable Mongo atomically allows only one Action Center execution claimant", { skip: skipReason || false }, async () => {
  const config = getDisposableMongoTestConfig();
  const connection = await mongoose.createConnection(config.uri, { dbName: config.dbName, bufferCommands: false, maxPoolSize: 8, serverSelectionTimeoutMS: 5000 }).asPromise();
  const schema = new mongoose.Schema({ status: String, expiresAt: Date, executionAttempt: Number }, { collection: "actionproposals" });
  const Proposal = connection.models.C2ActionProposal || connection.model("C2ActionProposal", schema);
  try {
    await Proposal.deleteMany({ _id: { $exists: true } });
    const item = await Proposal.create({ status: "approved", expiresAt: new Date(Date.now() + 60_000), executionAttempt: 0 });
    const claims = await Promise.all(Array.from({ length: 8 }, () => Proposal.findOneAndUpdate(
      { _id: item._id, status: "approved", expiresAt: { $gt: new Date() } },
      { $set: { status: "executing" }, $inc: { executionAttempt: 1 } },
      { new: true }
    ).lean()));
    assert.equal(claims.filter(Boolean).length, 1);
    assert.equal((await Proposal.findById(item._id).lean()).executionAttempt, 1);
  } finally {
    await Proposal.deleteMany({ _id: { $exists: true } });
    await connection.close();
  }
});
