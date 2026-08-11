import { Suspense } from "react";
import { AuthCard } from "@/features/auth/auth-card";
import { ResetPasswordForm } from "@/features/auth/reset-password-form";

export default function ResetPasswordPage() {
  return (
    <AuthCard title="Choose a new password" description="Secure your account with a strong password.">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading reset form...</p>}>
        <ResetPasswordForm />
      </Suspense>
    </AuthCard>
  );
}
