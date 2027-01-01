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
    checkoutIdempotencyKey: { type: String, trim: true, maxlength: 180, select: false },
    verificationClaimedAt: { type: Date, default: null },
    failureReason: String,
    method: String,
    rawPayload: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

PaymentSchema.index({ provider: 1, transactionId: 1 });
PaymentSchema.index({ userId: 1, checkoutIdempotencyKey: 1 }, { unique: true, sparse: true, name: "payment_checkout_idempotency" });

export const Payment = mongoose.models.Payment || mongoose.model("Payment", PaymentSchema);
