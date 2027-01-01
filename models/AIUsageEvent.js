import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const AIUsageEventSchema = new mongoose.Schema(
  {
    // actor/workflow/requestKey are populated by the central meter. The legacy billing
    // service still writes userId/feature/status, so keep those fields during migration.
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", default: null, index: true },
    workflow: { type: String, trim: true, maxlength: 80, default: "legacy" },
    feature: { type: String, trim: true, maxlength: 80, default: "legacy" },
    status: { type: String, enum: ["success", "limited", "failed", "legacy"], default: "legacy" },
    provider: { type: String, trim: true, maxlength: 80 },
    model: { type: String, trim: true, maxlength: 120 },
    inputTokens: { type: Number, min: 0, default: 0 },
    outputTokens: { type: Number, min: 0, default: 0 },
    costMicros: { type: Number, min: 0, default: 0 },
    requestKey: { type: String, trim: true, maxlength: 160, default: () => `legacy:${new mongoose.Types.ObjectId().toString()}` },
    metadata: { type: mongoose.Schema.Types.Mixed, default: () => ({}) }
  },
  schemaOptions()
);

AIUsageEventSchema.index({ actor: 1, requestKey: 1 }, { unique: true, sparse: true, name: "ai_usage_request_unique" });
AIUsageEventSchema.index({ actor: 1, createdAt: 1 });
export const AIUsageEvent = registerModel("AIUsageEvent", AIUsageEventSchema);
