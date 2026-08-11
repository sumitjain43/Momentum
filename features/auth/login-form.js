"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Chrome } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const result = await signIn("credentials", {
      identifier: form.get("identifier"),
      password: form.get("password"),
      redirect: false
    });
    if (result?.error) return setError("Invalid email, phone, or password.");
    router.push("/dashboard");
  }

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <Input name="identifier" type="text" placeholder="Email or phone number" required />
      <Input name="password" type="password" placeholder="Password" required />
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button className="w-full" type="submit">Login</Button>
      <Button className="w-full" type="button" variant="outline" onClick={() => signIn("google", { callbackUrl: "/dashboard" })}>
        <Chrome className="h-4 w-4" />
        Continue with Google
      </Button>
    </form>
  );
}
