import Link from "next/link";
import { AuthCard } from "@/features/auth/auth-card";
import { LoginForm } from "@/features/auth/login-form";

export default function LoginPage() {
  return (
    <AuthCard
      title="Welcome back"
      description="Plan today with clarity and keep your progress moving."
      footer={
        <div className="grid gap-3">
          <p className="m-0">
            Don&apos;t have an account?{" "}
            <Link className="text-primary" href="/register">Sign up</Link>
          </p>
          <Link className="text-primary" href="/forgot-password">Forgot password?</Link>
        </div>
      }
    >
      <LoginForm />
    </AuthCard>
  );
}
