import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAdmin, securityHeaders } from "@/lib/middleware/api";
import { backfillOwnership, runOwnershipDryRun } from "@/services/migration-audit.service";

export async function GET() {
  try {
    await requireAdmin();
    return securityHeaders(apiSuccess(await runOwnershipDryRun(), "Ownership migration dry-run generated."));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}

export async function POST(request) {
  try {
    await requireAdmin();
    const body = await request.json().catch(() => ({}));
    return securityHeaders(apiSuccess(await backfillOwnership(body), "Ownership backfill completed."));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}
