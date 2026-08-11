import { Invoice } from "@/models/Invoice";

function invoiceNumber() {
  const stamp = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  return `MOM-${stamp}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export async function createInvoice({ userId, subscriptionId, paymentId, planKey, amount, currency = "INR" }) {
  const taxableAmount = Math.round(amount / 1.18);
  return Invoice.create({
    userId,
    subscriptionId,
    paymentId,
    invoiceNumber: invoiceNumber(),
    planKey,
    amount,
    currency,
    gst: {
      taxableAmount,
      taxAmount: amount - taxableAmount,
      placeOfSupply: "IN"
    },
    paidAt: new Date(),
    status: "paid"
  });
}

export async function listInvoices(userId) {
  return Invoice.find({ userId }).sort({ createdAt: -1 }).lean();
}
