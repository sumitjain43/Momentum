import { z } from "zod";
import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders, validate } from "@/lib/middleware/api";
import { installExtension, listExtensionCatalog, listInstalledExtensions } from "@/services/extension.service";

const schema = z.object({ extensionId: z.string().trim().min(3).max(80), permissions: z.array(z.string().trim().max(80)).max(20).default([]), workspaceId: z.string().trim().optional() });

export async function GET() {
  try {
    const userId = await requireAuth();
    return securityHeaders(apiSuccess({ catalog: listExtensionCatalog(), installed: await listInstalledExtensions(userId) }));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}

export async function POST(request) {
  try {
    const userId = await requireAuth();
    return securityHeaders(apiSuccess({ installation: await installExtension(userId, validate(schema, await request.json())) }, "Extension installed.", 201));
  } catch (error) { return securityHeaders(handleRouteError(error)); }
}
