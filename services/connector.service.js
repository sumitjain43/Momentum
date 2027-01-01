import mongoose from "mongoose";
import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { ConnectorConnection } from "@/models/ConnectorConnection";
import { ExternalReference } from "@/models/ExternalReference";
import { Workspace } from "@/models/Workspace";
import { Organization } from "@/models/Organization";
import { requireWorkspaceCapability } from "@/services/workspace-access.service";
import { workspaceCapabilities } from "@/lib/workspace-access-policy.mjs";
import { connectorScopes, normalizeConnectorSnapshot, resolveConnectorVersion } from "@/lib/connector-sync.mjs";
import { buildConnectorAuthorizationUrl, connectorOAuthProviders, createConnectorOAuthState, normalizeConnectorOAuthCallback, verifyConnectorOAuthState } from "@/lib/connector-oauth.mjs";
import { ingestionDedupeKey, ingestionMetadata, normalizeIngestionEvent } from "@/lib/connector-ingestion.mjs";
import { InboxCapture } from "@/models/InboxCapture";

async function authorize(actor, workspaceId, capability = workspaceCapabilities.viewWorkspace) {
  if (!mongoose.Types.ObjectId.isValid(workspaceId)) throw new AppError("Workspace not found.", 404);
  const access = await requireWorkspaceCapability(actor, workspaceId, capability);
  await connectDb();
  const workspace = await Workspace.findOne({ _id: workspaceId, status: "active" }).lean();
  if (!workspace || (access.workspaceKind === "business" && !(await Organization.exists({ _id: workspace.organization, status: "active" })))) throw new AppError("Workspace not found.", 404);
  return { workspace, access };
}

function safeTokenVaultRef(value) { return /^[A-Za-z0-9._:-]{1,200}$/.test(String(value || "").trim()); }

export async function createConnector(actor, workspaceId, input) {
  const { workspace } = await authorize(actor, workspaceId, workspaceCapabilities.manageSettings);
  const provider = input?.provider;
  if (!connectorScopes[provider] || !safeTokenVaultRef(input?.tokenVaultRef)) throw new AppError("A supported provider and safe token vault reference are required.", 422);
  const scopes = Array.isArray(input.scopes) ? input.scopes.map(String) : connectorScopes[provider];
  if (scopes.some((scope) => !connectorScopes[provider].includes(scope))) throw new AppError("Connector requested an unsupported scope.", 422);
  if (await ConnectorConnection.exists({ workspace: workspace._id, user: actor, provider, status: "active" })) throw new AppError("An active connector for this provider already exists.", 409);
  return ConnectorConnection.create({ workspace: workspaceId, user: actor, provider, tokenVaultRef: String(input.tokenVaultRef).trim(), scopes });
}

export async function listConnectors(actor, workspaceId) {
  await authorize(actor, workspaceId, workspaceCapabilities.viewWorkspace);
  return ConnectorConnection.find({ workspace: workspaceId, status: { $ne: "revoked" } }).select("provider scopes syncCursor lastSyncAt status error").lean();
}

export async function revokeConnector(actor, workspaceId, id) {
  await authorize(actor, workspaceId, workspaceCapabilities.manageSettings);
  const item = await ConnectorConnection.findOneAndUpdate({ _id: id, workspace: workspaceId, user: actor, status: "active" }, { $set: { status: "revoked", error: "" } }, { new: true }).select("provider status").lean();
  if (!item) throw new AppError("Connector not found.", 404);
  await ExternalReference.updateMany({ connector: id, workspace: workspaceId }, { $set: { syncStatus: "stale" } });
  return item;
}

export async function upsertExternalReference(actor, workspaceId, connectorId, input) {
  await authorize(actor, workspaceId, workspaceCapabilities.viewWorkspace);
  const connector = await ConnectorConnection.findOne({ _id: connectorId, workspace: workspaceId, user: actor, status: "active" });
  if (!connector) throw new AppError("Active connector not found.", 404);
  let snapshot;
  try { snapshot = normalizeConnectorSnapshot(input); } catch (error) { throw new AppError(error.message, 422); }
  const existing = await ExternalReference.findOne({ connector: connectorId, entityType: snapshot.entityType, providerId: snapshot.providerId });
  const decision = resolveConnectorVersion(existing?.upstreamVersion, snapshot.upstreamVersion, input?.previousUpstreamVersion);
  if (decision.status === "conflict") {
    if (existing) { existing.syncStatus = "conflict"; await existing.save(); }
    throw new AppError("Upstream changed; refusing to overwrite newer local state.", 409);
  }
  return ExternalReference.findOneAndUpdate(
    { connector: connectorId, entityType: snapshot.entityType, providerId: snapshot.providerId },
    { $set: { workspace: workspaceId, resourceId: snapshot.resourceId, upstreamVersion: snapshot.upstreamVersion, upstreamUrl: snapshot.upstreamUrl, syncStatus: "synced", lastSeenAt: new Date() } },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
  ).lean();
}

// Provider adapters call this with a normalized, read-only snapshot. It never writes upstream data.
export async function applyConnectorSyncBatch(actor, workspaceId, connectorId, input = {}) {
  const snapshots = Array.isArray(input.items) ? input.items.slice(0, 100) : [];
  if (input.items && input.items.length > 100) throw new AppError("Connector sync batch is limited to 100 items.", 422);
  const results = [];
  try {
    for (const snapshot of snapshots) results.push(await upsertExternalReference(actor, workspaceId, connectorId, snapshot));
    await ConnectorConnection.updateOne({ _id: connectorId, workspace: workspaceId, user: actor, status: "active" }, { $set: { syncCursor: String(input.nextCursor || ""), lastSyncAt: new Date(), error: "" } });
    return { synced: results.length, cursor: String(input.nextCursor || ""), items: results };
  } catch (error) {
    await ConnectorConnection.updateOne({ _id: connectorId, workspace: workspaceId, user: actor, status: "active" }, { $set: { status: "error", error: String(error.message || "Connector sync failed").slice(0, 1000) } });
    throw error;
  }
}

export async function startConnectorOAuth(actor, workspaceId, input = {}) {
  await authorize(actor, workspaceId, workspaceCapabilities.manageSettings);
  const provider = String(input.provider || "");
  if (!connectorOAuthProviders[provider]) throw new AppError("Unsupported connector OAuth provider.", 422);
  const redirectUri = String(input.redirectUri || "").trim();
  if (!redirectUri || !/^https:\/\//i.test(redirectUri)) throw new AppError("A public HTTPS redirect URI is required.", 422);
  const state = createConnectorOAuthState({ workspaceId, userId: actor, provider, redirectUri });
  const clientId = process.env[`MOMENTUM_${provider.toUpperCase()}_CLIENT_ID`];
  return { provider, state, authorizationUrl: buildConnectorAuthorizationUrl(provider, state, clientId), sandbox: !clientId, scopes: connectorOAuthProviders[provider].defaultScopes };
}

export async function validateConnectorOAuthCallback(actor, input = {}) {
  const callback = normalizeConnectorOAuthCallback(input);
  const state = verifyConnectorOAuthState(callback.state);
  if (String(state.userId) !== String(actor)) throw new AppError("OAuth state does not belong to the current user.", 403);
  return { provider: callback.provider, workspaceId: state.workspaceId, redirectUri: state.redirectUri, codeReceived: true, sandbox: true };
}

export async function ingestConnectorBatch(actor, workspaceId, connectorId, input = {}) {
  await authorize(actor, workspaceId, workspaceCapabilities.viewWorkspace);
  const connector = await ConnectorConnection.findOne({ _id: connectorId, workspace: workspaceId, user: actor, status: "active" }).lean();
  if (!connector) throw new AppError("Active connector not found.", 404);
  if (!["email", "chat", "meeting"].includes(connector.provider)) throw new AppError("This connector does not support message ingestion.", 422);
  if (!Array.isArray(input.items) || input.items.length > 100) throw new AppError("Ingestion batch must contain between 1 and 100 items.", 422);
  const captures = [];
  for (const raw of input.items) {
    let event;
    try { event = normalizeIngestionEvent({ ...raw, provider: connector.provider }); } catch (error) { throw new AppError(error.message, 422); }
    const dedupeKey = ingestionDedupeKey({ workspaceId, connectorId, provider: event.provider, externalId: event.externalId });
    try {
      captures.push(await InboxCapture.create({ user: actor, workspace: workspaceId, source: event.source, title: event.title, content: event.content, metadata: ingestionMetadata(event), dedupeKey }));
    } catch (error) {
      if (error.code !== 11000) throw error;
      captures.push(await InboxCapture.findOne({ user: actor, dedupeKey }));
    }
  }
  await ConnectorConnection.updateOne({ _id: connectorId, workspace: workspaceId, user: actor, status: "active" }, { $set: { syncCursor: String(input.nextCursor || ""), lastSyncAt: new Date(), error: "" } });
  return { ingested: captures.length, cursor: String(input.nextCursor || ""), items: captures, idempotent: true };
}
