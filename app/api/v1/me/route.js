import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, securityHeaders } from "@/lib/middleware/api";
import { DEVELOPER_API_VERSION } from "@/lib/developer-api-contract.mjs";
import { authenticateDeveloperRequest } from "@/services/developer-api.service";
export async function GET(request) {
  try {
    const details = await authenticateDeveloperRequest(request, "read", true);
    const response = securityHeaders(apiSuccess({ userId: details.userId, keyId: details.keyId, scopes: details.scopes, apiVersion: DEVELOPER_API_VERSION }, "Developer API identity."));
    response.headers.set("X-API-Version", DEVELOPER_API_VERSION);
    return response;
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}
