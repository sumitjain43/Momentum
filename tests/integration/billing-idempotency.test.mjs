import assert from "node:assert/strict";
import mongoose from "mongoose";
import test from "node:test";
import { getDisposableMongoTestConfig, mongoIntegrationSkipReason } from "../../lib/integration-test-guard.mjs";

const skipReason = mongoIntegrationSkipReason();

test("disposable Mongo payment provider event dedupe keeps one callback record", { skip: skipReason || false }, async () => {
  const config = getDisposableMongoTestConfig();
  const connection = await mongoose.createConnection(config.uri, { dbName: config.dbName, bufferCommands: false, maxPoolSize: 8, serverSelectionTimeoutMS: 5000 }).asPromise();
  const schema = new mongoose.Schema({ provider: String, eventId: String, status: String, occurredAt: Date }, { collection: "c5_payment_provider_events" });
  schema.index({ provider: 1, eventId: 1 }, { unique: true });
  const Event = connection.models.C5PaymentProviderEvent || connection.model("C5PaymentProviderEvent", schema);
  try {
    await Event.deleteMany({});
    await Event.init();
    const results = await Promise.allSettled(Array.from({ length: 8 }, () => Event.create({ provider: "razorpay", eventId: "evt_same", status: "processing", occurredAt: new Date() })));
    assert.equal(results.filter((item) => item.status === "fulfilled").length, 1);
    assert.equal(await Event.countDocuments({ provider: "razorpay", eventId: "evt_same" }), 1);
  } finally {
    await Event.deleteMany({});
    await connection.close();
  }
});
