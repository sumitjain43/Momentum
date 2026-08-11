"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    const form = new FormData(event.currentTarget);
    const password = form.get("password");
    const confirmPassword = form.get("confirmPassword");
    if (password !== confirmPassword) return setError("Passwords do not match.");

    setLoading(true);
    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password })
    });
    const data = await response.json();
    setLoading(false);

    if (!response.ok) return setError(data.message || "Could not update password.");
    setMessage("Password updated. Taking you back to login...");
    globalThis.setTimeout(() => router.push("/login"), 1200);
  }

  if (!token) {
    return <p className="text-sm text-destructive">This reset link is missing a token. Please request a new password reset link.</p>;
  }

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <Input name="password" type="password" placeholder="New password" required minLength={8} />
      <Input name="confirmPassword" type="password" placeholder="Confirm password" required minLength={8} />
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
      <Button className="w-full" type="submit" disabled={loading}>
        {loading ? "Updating..." : "Update password"}
      </Button>
    </form>
  );
}
