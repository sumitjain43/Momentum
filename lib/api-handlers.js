import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, logRequest, rateLimit, requireAuth, securityHeaders, validate } from "@/lib/middleware/api";
import { listQuerySchema, resourceSchemas } from "@/lib/validation/api-schemas";
import { createResource, deleteResource, listResource, updateResource } from "@/services/productivity-service";

function schemaFor(resource, partial = false) {
  const schema = resourceSchemas[resource];
  if (!schema) return null;
  return partial ? schema.partial() : schema;
}

export function createCollectionHandlers(resource) {
  return {
    async GET(request) {
      try {
        logRequest(request);
        rateLimit(request, resource);
        const user = await requireAuth();
        const query = validate(listQuerySchema, Object.fromEntries(request.nextUrl.searchParams), "Invalid query.");
        const data = await listResource(resource, user, query);
        return securityHeaders(apiSuccess(data, `${resource} loaded.`));
      } catch (error) {
        return securityHeaders(handleRouteError(error));
      }
    },
    async POST(request) {
      try {
        logRequest(request);
        rateLimit(request, resource);
        const user = await requireAuth();
        const schema = schemaFor(resource);
        const body = await request.json();
        const payload = schema ? validate(schema, body, `Invalid ${resource} details.`) : body;
        const item = await createResource(resource, user, payload);
        return securityHeaders(apiSuccess({ item }, `${resource} created.`, 201));
      } catch (error) {
        return securityHeaders(handleRouteError(error));
      }
    }
  };
}

export function createItemHandlers(resource) {
  return {
    async PATCH(request, { params }) {
      try {
        logRequest(request);
        rateLimit(request, resource);
        const user = await requireAuth();
        const { id } = await params;
        const schema = schemaFor(resource, true);
        const body = await request.json();
        const payload = schema ? validate(schema, body, `Invalid ${resource} details.`) : body;
        const item = await updateResource(resource, user, id, payload);
        return securityHeaders(apiSuccess({ item }, `${resource} updated.`));
      } catch (error) {
        return securityHeaders(handleRouteError(error));
      }
    },
    async DELETE(request, { params }) {
      try {
        logRequest(request);
        rateLimit(request, resource);
        const user = await requireAuth();
        const { id } = await params;
        const item = await deleteResource(resource, user, id);
        return securityHeaders(apiSuccess({ item }, `${resource} deleted.`));
      } catch (error) {
        return securityHeaders(handleRouteError(error));
      }
    }
  };
}
