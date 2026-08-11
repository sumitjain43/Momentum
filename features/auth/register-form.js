"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const searchParams = new window.URLSearchParams(window.location.search);
    const ref = searchParams.get("ref");
    if (ref) form.referralCode = ref;
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    if (!response.ok) {
      const data = await response.json();
      return setError(data.message || "Could not create account.");
    }
    router.push("/login");
  }

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <Input name="name" placeholder="Full name" required />
      <Input name="email" type="email" placeholder="you@example.com" required />
      <Input name="phone" placeholder="Phone number" />
      <Input name="password" type="password" placeholder="Create password" required minLength={8} />
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button className="w-full" type="submit">Create account</Button>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account? <Link className="text-primary" href="/login">Login</Link>
      </p>
    </form>
  );
}
