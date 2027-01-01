import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { supportCaseKey } from "@/lib/payment-lifecycle.mjs";
import { BillingCase } from "@/models/BillingCase";

const REASONS = new Set(["payment_failed", "refund_request", "billing_question"]);

export async function createBillingCase(userId, input = {}) {
  const reason = String(input.reason || "").trim();
  if (!REASONS.has(reason)) throw new AppError("Unsupported billing support reason.", 422);
  const providerReference = String(input.providerReference || "").trim().slice(0, 300);
  const note = String(input.note || "").trim().slice(0, 2000);
  const caseKey = supportCaseKey({ userId, reason, providerReference });
  await connectDb();
  try {
    return await BillingCase.create({ userId, reason, providerReference, note, caseKey });
  } catch (error) {
    if (error.code === 11000) return BillingCase.findOne({ userId, caseKey }).lean();
    throw error;
  }
}

export async function listBillingCases(userId) {
  await connectDb();
  return BillingCase.find({ userId }).sort({ createdAt: -1 }).lean();
}
