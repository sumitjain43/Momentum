import Link from "next/link";
import { AuthCard } from "@/features/auth/auth-card";
import { ForgotPasswordForm } from "@/features/auth/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Reset your password" description="Enter your email or phone number and Momentum will prepare a reset flow for your account." footer={<Link href="/login" className="text-primary">Back to login</Link>}>
      <ForgotPasswordForm />
    </AuthCard>
  );
}
