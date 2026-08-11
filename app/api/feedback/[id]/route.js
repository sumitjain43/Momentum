import mongoose from "mongoose";

import { apiSuccess } from "@/lib/api-response";
import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { handleRouteError, requireAuth } from "@/lib/middleware/api";
import { Feedback } from "@/models/Feedback";

export async function DELETE(_request, { params }) {
  try {
    const userId = await requireAuth();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError("Invalid feedback id.", 422);
    await connectDb();
    const item = await Feedback.findOneAndDelete({ _id: id, userId }).lean();
    if (!item) throw new AppError("Feedback not found.", 404);
    return apiSuccess({ item }, "Feedback deleted.");
  } catch (error) {
    return handleRouteError(error);
  }
}
