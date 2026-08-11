import { apiSuccess } from "@/lib/api-response";
import { connectDb } from "@/lib/db";
import { handleRouteError, requireAuth } from "@/lib/middleware/api";
import { Invoice } from "@/models/Invoice";
import { Payment } from "@/models/Payment";

export async function GET() {
  try {
    const userId = await requireAuth();
    await connectDb();
    const [payments, invoices] = await Promise.all([
      Payment.find({ userId }).sort({ createdAt: -1 }).lean(),
      Invoice.find({ userId }).sort({ createdAt: -1 }).lean()
    ]);
    return apiSuccess({ payments, invoices });
  } catch (error) {
    return handleRouteError(error);
  }
}
