import mongoose from "mongoose";

import { ObjectId, ownedFields, priorityValues, registerModel, schemaOptions, taskStatusValues } from "@/models/schema-helpers";

const AttachmentSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, required: true },
    url: { type: String, trim: true, required: true },
    type: { type: String, trim: true, default: "link" },
    size: { type: Number, min: 0, default: 0 }
  },
  { _id: false }
);

const RecurringRuleSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: false },
    frequency: { type: String, enum: ["daily", "weekly", "monthly", "yearly", "custom"], default: "daily" },
    interval: { type: Number, min: 1, default: 1 },
    daysOfWeek: [{ type: Number, min: 0, max: 6 }],
    daysOfMonth: [{ type: Number, min: 1, max: 31 }],
    endsAt: { type: Date, default: null }
  },
  { _id: false }
);

const TaskSchema = new mongoose.Schema(
  {
    ...ownedFields,
    title: { type: String, required: true, trim: true, maxlength: 180, text: true },
    description: { type: String, trim: true, default: "", text: true },
    priority: { type: String, enum: priorityValues, default: "medium", index: true },
    category: { type: ObjectId, ref: "Category", default: null, index: true },
    project: { type: ObjectId, ref: "PersonalProject", default: null, index: true },
    goal: { type: ObjectId, ref: "Goal", default: null, index: true },
    goalMilestone: { type: ObjectId, ref: "GoalMilestone", default: null, index: true },
    parentTask: { type: ObjectId, ref: "Task", default: null, index: true },
    deadline: { type: Date, default: null, index: true },
    reminderTime: { type: Date, default: null, index: true },
    estimatedDuration: { type: Number, min: 0, default: 0 },
    actualDuration: { type: Number, min: 0, max: 10080, default: null },
    completionNote: { type: String, trim: true, maxlength: 4000, default: "" },
    evidence: [{ type: String, trim: true, maxlength: 2000 }],
    tags: [{ type: String, trim: true, lowercase: true, index: true }],
    color: { type: String, trim: true, default: "#2563eb" },
    notes: { type: String, trim: true, default: "", text: true },
    attachments: [AttachmentSchema],
    status: { type: String, enum: taskStatusValues, default: "todo", index: true },
    completionPercentage: { type: Number, min: 0, max: 100, default: 0 },
    recurringRule: { type: RecurringRuleSchema, default: () => ({}) },
    recurrenceSeriesId: { type: ObjectId, ref: "Task", default: null, index: true },
    occurrenceAt: { type: Date, default: null, index: true },
    completedAt: { type: Date, default: null },
    archivedAt: { type: Date, default: null },
    pinned: { type: Boolean, default: false, index: true },
    favorited: { type: Boolean, default: false, index: true },
    duplicatedFrom: { type: ObjectId, ref: "Task", default: null }
  },
  schemaOptions()
);

TaskSchema.index({ user: 1, status: 1, deadline: 1, isDeleted: 1 });
TaskSchema.index({ user: 1, priority: 1, isDeleted: 1 });
TaskSchema.index({ user: 1, tags: 1, isDeleted: 1 });
TaskSchema.index({ user: 1, project: 1, status: 1, isDeleted: 1 });
TaskSchema.index({ user: 1, goal: 1, goalMilestone: 1, isDeleted: 1 });
TaskSchema.index({ user: 1, recurrenceSeriesId: 1, occurrenceAt: 1 }, { unique: true, sparse: true });
TaskSchema.index({ title: "text", description: "text", notes: "text", tags: "text" });

export const Task = registerModel("Task", TaskSchema);
