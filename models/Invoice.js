import mongoose from "mongoose";

const InvoiceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    subscriptionId: { type: mongoose.Schema.Types.ObjectId, ref: "Subscription" },
    paymentId: { type: mongoose.Schema.Types.ObjectId, ref: "Payment" },
    invoiceNumber: { type: String, required: true, unique: true },
    planKey: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    gst: {
      gstin: String,
      taxableAmount: Number,
      taxAmount: Number,
      placeOfSupply: String
    },
    paidAt: Date,
    status: { type: String, enum: ["draft", "paid", "void"], default: "paid" },
    downloadUrl: String
  },
  { timestamps: true }
);

InvoiceSchema.index({ paymentId: 1 }, { unique: true, sparse: true, name: "invoice_payment_unique" });

export const Invoice = mongoose.models.Invoice || mongoose.model("Invoice", InvoiceSchema);
