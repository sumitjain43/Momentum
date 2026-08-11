import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, logRequest, rateLimit, requireAuth, securityHeaders, validate } from "@/lib/middleware/api";
import { searchQuerySchema } from "@/lib/validation/api-schemas";
import { universalSearch } from "@/services/productivity-service";

export async function GET(request) {
  try {
    logRequest(request);
    rateLimit(request, "search", 60);
    const user = await requireAuth();
    const query = validate(searchQuerySchema, Object.fromEntries(request.nextUrl.searchParams), "Invalid search.");
    const scopes = query.scopes?.split(",").map((scope) => scope.trim()).filter(Boolean);
    const data = await universalSearch(user, query.q, scopes?.length ? scopes : undefined, query.limit);
    return securityHeaders(apiSuccess(data, "Search complete."));
  } catch (error) {
    return securityHeaders(handleRouteError(error));
  }
}
