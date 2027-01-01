import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";
const MarketWatchSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", default: null, index: true },
  topic: { type: String, required: true, trim: true, maxlength: 300 },
  geography: { type: String, trim: true, maxlength: 200, default: "" },
  purpose: { type: String, enum: ["career", "business"], required: true },
  sourceAllowlist: [{ type: String, trim: true, maxlength: 500 }],
  cadence: { type: String, enum: ["manual", "daily", "weekly"], default: "manual" },
  items: [{ url: String, title: String, observedAt: Date, publicationDate: Date, sourceType: String, classification: { type: String, enum: ["fact", "commentary"] }, summary: String, lastCheckedAt: Date }],
  status: { type: String, enum: ["active", "paused"], default: "active", index: true }
}, schemaOptions());
MarketWatchSchema.index({ user: 1, topic: 1, status: 1 });
export const MarketWatch = registerModel("MarketWatch", MarketWatchSchema);
