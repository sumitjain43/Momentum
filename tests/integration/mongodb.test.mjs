import assert from "node:assert/strict";
import test from "node:test";

import { getDisposableMongoTestConfig, mongoIntegrationSkipReason } from "../../lib/integration-test-guard.mjs";

const skipReason = mongoIntegrationSkipReason();

test("MongoDB disposable integration target is reachable", { skip: skipReason || false }, async () => {
  const config = getDisposableMongoTestConfig();
  const { default: mongoose } = await import("mongoose");
  const connection = await mongoose.createConnection(config.uri, {
    dbName: config.dbName,
    bufferCommands: false,
    maxPoolSize: 1,
    serverSelectionTimeoutMS: 5_000
  }).asPromise();
  try {
    const result = await connection.db.command({ ping: 1 });
    assert.equal(result.ok, 1);
  } finally {
    await connection.close();
  }
});
