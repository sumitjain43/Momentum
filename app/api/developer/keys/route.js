import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createDeveloperApiKey, listDeveloperApiKeys, revokeDeveloperApiKey } from "@/services/developer-api.service";
export async function GET() { try { return securityHeaders(apiSuccess({ keys: await listDeveloperApiKeys(await requireAuth()) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request) { try { return securityHeaders(apiSuccess({ key: await createDeveloperApiKey(await requireAuth(), await request.json()) }, "Developer API key created. Store the token now; it will not be shown again.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function DELETE(request) { try { const id = request.nextUrl.searchParams.get("id"); return securityHeaders(apiSuccess({ key: await revokeDeveloperApiKey(await requireAuth(), id) }, "Developer API key revoked.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
