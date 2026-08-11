import { auth } from "@/auth";
import { apiSuccess } from "@/lib/api-response";
import { apiError, AppError } from "@/lib/errors";
import { resolveSessionUserId } from "@/lib/middleware/api";
import { universalSearch } from "@/services/productivity-service";

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id && !session?.user?.email) throw new AppError("Unauthorized", 401);
    const user = await resolveSessionUserId(session);
    const { searchParams } = request.nextUrl;
    const q = searchParams.get("q")?.trim();
    if (!q) return apiSuccess({ query: "", resultCount: 0, results: {} }, "Search complete.");
    const scopes = searchParams.get("scopes")?.split(",").map((scope) => scope.trim()).filter(Boolean);
    const data = await universalSearch(user, q, scopes?.length ? scopes : undefined);
    return apiSuccess(data, "Search complete.");
  } catch (error) {
    return apiError(error);
  }
}
