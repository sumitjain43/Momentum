import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createDeveloperWebhook, listDeveloperWebhooks, revokeDeveloperWebhook } from "@/services/developer-api.service";
export async function GET() { try { return securityHeaders(apiSuccess({ webhooks: await listDeveloperWebhooks(await requireAuth()) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request) { try { return securityHeaders(apiSuccess({ webhook: await createDeveloperWebhook(await requireAuth(), await request.json()) }, "Developer webhook created. Store the signing secret now.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function DELETE(request) { try { const id = request.nextUrl.searchParams.get("id"); return securityHeaders(apiSuccess({ webhook: await revokeDeveloperWebhook(await requireAuth(), id) }, "Developer webhook revoked.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
