import { forgotPasswordSchema } from "@/features/auth/validation";
import { apiSuccess } from "@/lib/api-response";
import { apiError } from "@/lib/errors";
import { emailService } from "@/services/notifications/email-service";
import { createPasswordReset } from "@/services/user-service";

function appUrl(request) {
  return process.env.NEXT_PUBLIC_APP_URL || new globalThis.URL(request.url).origin;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ success: false, message: "Enter a valid email or phone number.", errors: [parsed.error.flatten()] }, { status: 422 });
    }

    const reset = await createPasswordReset(parsed.data);
    if (reset) {
      const resetUrl = `${appUrl(request)}/reset-password?token=${reset.token}`;
      const delivery = await emailService.send({
        to: reset.user.email,
        subject: "Reset your Momentum password",
        text: `Use this link to reset your password: ${resetUrl}`,
        html: `<p>Use this link to reset your password:</p><p><a href="${resetUrl}">Reset password</a></p><p>This link expires in 1 hour.</p>`
      });

      return apiSuccess(
        process.env.NODE_ENV === "production" ? {} : { resetUrl, emailQueued: delivery.queued },
        "If an account exists for that email, a reset link has been sent."
      );
    }

    return apiSuccess({}, "If an account exists for that email, a reset link has been sent.");
  } catch (error) {
    return apiError(error);
  }
}
