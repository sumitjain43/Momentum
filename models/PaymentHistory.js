import mongoose from "mongoose";

const PaymentHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    paymentId: { type: mongoose.Schema.Types.ObjectId, ref: "Payment" },
    event: { type: String, required: true },
    status: String,
    transactionId: String,
    payload: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

export const PaymentHistory = mongoose.models.PaymentHistory || mongoose.model("PaymentHistory", PaymentHistorySchema);
