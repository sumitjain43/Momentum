import { auth } from "@/auth";
import { apiError, AppError } from "@/lib/errors";
import { resolveSessionUserId } from "@/lib/middleware/api";
import { createResource, listResource } from "@/services/productivity-service";

async function getUserId(session) {
  if (!session?.user?.id && !session?.user?.email) throw new AppError("Unauthorized", 401);
  return resolveSessionUserId(session);
}

export async function GET(request, { params }) {
  try {
    const user = await getUserId(await auth());
    const { resource } = await params;
    const { searchParams } = request.nextUrl;
    const data = await listResource(resource, user, searchParams);
    return Response.json({ success: true, ...data });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request, { params }) {
  try {
    const user = await getUserId(await auth());
    const { resource } = await params;
    const item = await createResource(resource, user, await request.json());
    return Response.json({ success: true, item }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
