import mongoose from "mongoose";

import { ownedFields, registerModel, schemaOptions } from "@/models/schema-helpers";

const SearchHistorySchema = new mongoose.Schema(
  {
    ...ownedFields,
    query: { type: String, required: true, trim: true, maxlength: 200, index: true },
    scopes: [{ type: String, trim: true }],
    resultCount: { type: Number, min: 0, default: 0 },
    searchedAt: { type: Date, default: Date.now, index: true }
  },
  schemaOptions()
);

SearchHistorySchema.index({ user: 1, searchedAt: -1, isDeleted: 1 });

export const SearchHistory = registerModel("SearchHistory", SearchHistorySchema);
