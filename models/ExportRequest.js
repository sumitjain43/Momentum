import mongoose from "mongoose";

const ExportRequestSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    resources: [{ type: String }],
    format: { type: String, enum: ["pdf", "csv", "json"], default: "json" },
    status: { type: String, enum: ["queued", "processing", "ready", "failed"], default: "queued", index: true },
    downloadUrl: String,
    error: String,
    requestedAt: { type: Date, default: Date.now },
    completedAt: Date
  },
  { timestamps: true }
);

export const ExportRequest = mongoose.models.ExportRequest || mongoose.model("ExportRequest", ExportRequestSchema);
