import mongoose from "mongoose";

const PaymentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    subscriptionId: { type: mongoose.Schema.Types.ObjectId, ref: "Subscription" },
    planKey: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: { type: String, enum: ["created", "success", "failed", "pending", "refunded"], default: "created" },
    provider: { type: String, enum: ["razorpay", "stripe"], default: "razorpay" },
    transactionId: String,
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    failureReason: String,
    method: String,
    rawPayload: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

PaymentSchema.index({ provider: 1, transactionId: 1 });

export const Payment = mongoose.models.Payment || mongoose.model("Payment", PaymentSchema);
