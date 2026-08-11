import Link from "next/link";
import { AuthCard } from "@/features/auth/auth-card";
import { LoginForm } from "@/features/auth/login-form";

export default function LoginPage() {
  return (
    <AuthCard
      title="Welcome back"
      description="Plan today with clarity and keep your progress moving."
      footer={<Link className="text-primary" href="/forgot-password">Forgot password?</Link>}
    >
      <LoginForm />
    </AuthCard>
  );
}
