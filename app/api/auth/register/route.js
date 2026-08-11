import { registerSchema } from "@/features/auth/validation";
import { createUser } from "@/services/user-service";
import { apiSuccess } from "@/lib/api-response";
import { apiError } from "@/lib/errors";

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ success: false, message: "Invalid registration details.", errors: [parsed.error.flatten()] }, { status: 422 });
    }
    const user = await createUser(parsed.data);
    return apiSuccess({ user: { id: user.id, name: user.name, email: user.email } }, "Account created.", 201);
  } catch (error) {
    return apiError(error);
  }
}
