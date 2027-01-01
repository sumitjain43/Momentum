const PERMISSIONS = Object.freeze(["inbox:write", "tasks:write", "calendar:read", "messages:read", "workspace:read", "analytics:read"]);

const EXTENSION_CATALOG = Object.freeze([
  { id: "browser_capture", name: "Browser capture", version: "0.1.0", status: "deferred", permissions: ["inbox:write"] },
  { id: "developer_ecosystem", name: "Developer ecosystem", version: "0.1.0", status: "experimental", permissions: ["workspace:read", "tasks:write"] },
  { id: "native_client", name: "Native client", version: "0.1.0", status: "deferred", permissions: ["inbox:write", "calendar:read"] },
  { id: "education", name: "Education workspace", version: "0.1.0", status: "deferred", permissions: ["workspace:read", "tasks:write", "analytics:read"] },
  { id: "marketplace", name: "Workflow marketplace", version: "0.1.0", status: "deferred", permissions: ["workspace:read", "tasks:write"] },
  { id: "wearables", name: "Wearable adapter", version: "0.1.0", status: "deferred", permissions: ["inbox:write", "analytics:read"] }
]);

function flagName(id) { return `MOMENTUM_EXTENSION_${id.toUpperCase().replaceAll("-", "_")}_ENABLED`; }

export function extensionCatalog(env = process.env) {
  return EXTENSION_CATALOG.map((extension) => ({ ...extension, enabled: env[flagName(extension.id)] === "true" && extension.status !== "deferred" }));
}

export function getExtensionDefinition(id, env = process.env) {
  return extensionCatalog(env).find((extension) => extension.id === String(id)) || null;
}

export function normalizeExtensionManifest(input = {}) {
  const id = String(input.id || "").trim().toLowerCase();
  const name = String(input.name || "").trim();
  const version = String(input.version || "").trim();
  const permissions = [...new Set((Array.isArray(input.permissions) ? input.permissions : []).map((value) => String(value).trim()).filter(Boolean))];
  if (!/^[a-z][a-z0-9_-]{2,60}$/.test(id) || !name || name.length > 120 || !/^\d+\.\d+\.\d+$/.test(version)) throw new Error("Invalid extension manifest.");
  if (permissions.some((permission) => !PERMISSIONS.includes(permission))) throw new Error("Extension requested an unsupported permission.");
  return { id, name, version, permissions };
}

export function canInstallExtension(id, requestedPermissions, env = process.env) {
  const definition = getExtensionDefinition(id, env);
  if (!definition || !definition.enabled) return { allowed: false, reason: "Extension is not enabled for this environment." };
  const requested = [...new Set(requestedPermissions || [])];
  const allowed = requested.every((permission) => definition.permissions.includes(permission));
  return allowed ? { allowed: true, definition } : { allowed: false, reason: "Requested permission exceeds the extension manifest." };
}

export { EXTENSION_CATALOG, PERMISSIONS };
