import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth } from "@/lib/middleware/api";
import { connectDb } from "@/lib/db";
import { listInvoices } from "@/services/payments/invoice.service";

export async function GET() {
  try {
    const userId = await requireAuth();
    await connectDb();
    const invoices = await listInvoices(userId);
    return apiSuccess({ items: invoices });
  } catch (error) {
    return handleRouteError(error);
  }
}
