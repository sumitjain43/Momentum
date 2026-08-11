import { auth } from "@/auth";
import { apiSuccess } from "@/lib/api-response";
import { apiError, AppError } from "@/lib/errors";
import { profileSchema } from "@/features/auth/validation";
import { updateUserProfile } from "@/services/user-service";
import { connectDb } from "@/lib/db";
import { User } from "@/models/User";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) throw new AppError("Unauthorized", 401);
    await connectDb();
    const user = await User.findById(session.user.id).lean();
    return apiSuccess({ user }, "Profile loaded.");
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) throw new AppError("Unauthorized", 401);

    const payload = await request.json().catch(() => ({}));
    const parsed = profileSchema.safeParse({
      name: payload.name,
      phone: payload.phone,
      bio: payload.bio,
      language: payload.language,
      timezone: payload.timezone,
      themePreference: payload.themePreference
    });

    if (!parsed.success) {
      return Response.json({ success: false, message: "Invalid profile details.", errors: [parsed.error.flatten()] }, { status: 422 });
    }

    const profileUpdate = {
      ...parsed.data,
      ...(payload.profileImage ? { image: payload.profileImage } : {}),
      ...(payload.coverImage ? { coverImage: payload.coverImage } : {})
    };

    const user = await updateUserProfile(session.user.id, profileUpdate);
    return apiSuccess({ user }, "Profile updated.");
  } catch (error) {
    return apiError(error);
  }
}
