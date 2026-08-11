import { apiSuccess } from "@/lib/api-response";
import { connectDb } from "@/lib/db";
import { handleRouteError, requireAdmin } from "@/lib/middleware/api";
import { Payment } from "@/models/Payment";
import { Plan } from "@/models/Plan";
import { Subscription } from "@/models/Subscription";

export async function GET(request) {
  try {
    await requireAdmin();
    await connectDb();
    const status = request.nextUrl.searchParams.get("status");
    const filter = status ? { status } : {};
    const [subscriptions, plans, failedPayments, expiredPlans, cancelledPlans] = await Promise.all([
      Subscription.find(filter).sort({ createdAt: -1 }).limit(100).lean(),
      Plan.find().sort({ price: 1 }).lean(),
      Payment.find({ status: "failed" }).sort({ createdAt: -1 }).limit(50).lean(),
      Subscription.find({ status: "expired" }).sort({ expiryDate: -1 }).limit(50).lean(),
      Subscription.find({ status: "cancelled" }).sort({ updatedAt: -1 }).limit(50).lean()
    ]);
    return apiSuccess({ subscriptions, plans, failedPayments, expiredPlans, cancelledPlans });
  } catch (error) {
    return handleRouteError(error);
  }
}
