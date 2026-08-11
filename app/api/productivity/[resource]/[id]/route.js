import { auth } from "@/auth";
import { apiError, AppError } from "@/lib/errors";
import { resolveSessionUserId } from "@/lib/middleware/api";
import { deleteResource, updateResource } from "@/services/productivity-service";

async function getUserId(session) {
  if (!session?.user?.id && !session?.user?.email) throw new AppError("Unauthorized", 401);
  return resolveSessionUserId(session);
}

export async function PATCH(request, { params }) {
  try {
    const user = await getUserId(await auth());
    const { resource, id } = await params;
    const item = await updateResource(resource, user, id, await request.json());
    return Response.json({ success: true, item });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request, { params }) {
  try {
    const user = await getUserId(await auth());
    const { resource, id } = await params;
    const item = await deleteResource(resource, user, id);
    return Response.json({ success: true, item });
  } catch (error) {
    return apiError(error);
  }
}
