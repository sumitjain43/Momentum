import crypto from "node:crypto";

export function buildBackupManifest({ databaseName, generatedAt = new Date(), collections = [] } = {}) {
  const normalized = collections.map((collection) => ({ name: String(collection.name || "").trim(), count: Math.max(0, Number(collection.count || 0)), checksum: String(collection.checksum || "").trim() })).filter((collection) => collection.name);
  const manifest = { schemaVersion: 1, databaseName: String(databaseName || "unknown"), generatedAt: new Date(generatedAt).toISOString(), collections: normalized };
  manifest.manifestHash = crypto.createHash("sha256").update(JSON.stringify(manifest)).digest("hex");
  return manifest;
}

export function validateRestoreManifest(manifest, { expectedDatabaseName = null } = {}) {
  const validDate = Boolean(manifest?.generatedAt) && !Number.isNaN(new Date(manifest.generatedAt).getTime());
  const validCollections = Array.isArray(manifest?.collections) && manifest.collections.every((item) => item?.name && Number.isInteger(Number(item.count)) && Number(item.count) >= 0);
  const copy = manifest ? { ...manifest } : {};
  delete copy.manifestHash;
  const expectedHash = crypto.createHash("sha256").update(JSON.stringify(copy)).digest("hex");
  const checks = {
    schemaVersion: manifest?.schemaVersion === 1,
    databaseName: !expectedDatabaseName || manifest?.databaseName === expectedDatabaseName,
    generatedAt: validDate,
    collections: validCollections,
    manifestHash: manifest?.manifestHash === expectedHash
  };
  return { valid: Object.values(checks).every(Boolean), checks };
}
