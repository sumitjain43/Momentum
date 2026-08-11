import { AuthCard } from "@/features/auth/auth-card";
import { RegisterForm } from "@/features/auth/register-form";

export default function RegisterPage() {
  return (
    <AuthCard title="Start building momentum" description="Create your workspace for habits, goals, streaks, and daily focus.">
      <RegisterForm />
    </AuthCard>
  );
}
