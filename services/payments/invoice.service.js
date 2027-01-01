import { Invoice } from "@/models/Invoice";

function invoiceNumber() {
  const stamp = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  return `MOM-${stamp}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export async function createInvoice({ userId, subscriptionId, paymentId, planKey, amount, currency = "INR" }) {
  if (paymentId) {
    const existing = await Invoice.findOne({ paymentId }).lean();
    if (existing) return existing;
  }
  const taxableAmount = Math.round(amount / 1.18);
  try {
    return await Invoice.create({ userId, subscriptionId, paymentId, invoiceNumber: invoiceNumber(), planKey, amount, currency, gst: { taxableAmount, taxAmount: amount - taxableAmount, placeOfSupply: "IN" }, paidAt: new Date(), status: "paid" });
  } catch (error) {
    if (error.code === 11000 && paymentId) return Invoice.findOne({ paymentId }).lean();
    throw error;
  }
}

export async function listInvoices(userId) {
  return Invoice.find({ userId }).sort({ createdAt: -1 }).lean();
}
