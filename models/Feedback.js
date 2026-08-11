import mongoose from "mongoose";

const FeedbackSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["ai_rating", "incorrect_suggestion", "idea", "feature_request", "app_feedback", "bug_report"], required: true, index: true },
    rating: { type: Number, min: 1, max: 5 },
    title: { type: String, trim: true, required: true },
    message: { type: String, trim: true, required: true },
    status: { type: String, enum: ["new", "reviewing", "planned", "closed"], default: "new", index: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

export const Feedback = mongoose.models.Feedback || mongoose.model("Feedback", FeedbackSchema);
