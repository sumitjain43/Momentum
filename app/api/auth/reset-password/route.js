import { resetPasswordSchema } from "@/features/auth/validation";
import { apiSuccess } from "@/lib/api-response";
import { apiError } from "@/lib/errors";
import { resetPassword } from "@/services/user-service";

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ success: false, message: "Enter a valid reset link and password.", errors: [parsed.error.flatten()] }, { status: 422 });
    }

    await resetPassword(parsed.data);
    return apiSuccess({}, "Password updated.");
  } catch (error) {
    return apiError(error);
  }
}
