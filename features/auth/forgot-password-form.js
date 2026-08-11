"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ForgotPasswordForm() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [resetUrl, setResetUrl] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setResetUrl("");
    setLoading(true);

    const form = Object.fromEntries(new FormData(event.currentTarget));
    const response = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const data = await response.json();
    setLoading(false);

    if (!response.ok) return setError(data.message || "Could not send reset link.");
    setMessage(data.message || "Reset link sent.");
    if (data.data?.resetUrl) setResetUrl(data.data.resetUrl);
  }

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <Input name="identifier" type="text" placeholder="Email or phone number" required />
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
      {resetUrl ? (
        <a className="block break-all text-sm text-primary" href={resetUrl}>
          Open local reset link
        </a>
      ) : null}
      <Button className="w-full" type="submit" disabled={loading}>
        {loading ? "Sending..." : "Send reset link"}
      </Button>
    </form>
  );
}
