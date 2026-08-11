import { AppError } from "@/lib/errors";

export async function createStripeCheckoutSession() {
  throw new AppError("Stripe payments are prepared for future use but not enabled yet.", 501);
}

export async function cancelStripeSubscription() {
  throw new AppError("Stripe payments are prepared for future use but not enabled yet.", 501);
}
