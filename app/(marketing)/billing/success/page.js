"use client";

import Link from "next/link";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

export default function Page() {
  const [state, setState] = useState({ loading: true, isPremium: false });

  useEffect(() => {
    fetch("/api/subscriptions")
      .then((response) => response.json())
      .then((data) => setState({ loading: false, isPremium: Boolean(data.data?.isPremium) }))
      .catch(() => setState({ loading: false, isPremium: false }));
  }, []);

  if (state.loading) {
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-4 text-center">
        <Loader2 className="mb-4 h-12 w-12 animate-spin text-primary" />
        <h1 className="text-3xl font-semibold">Confirming Your Subscription</h1>
        <p className="mt-3 text-muted-foreground">Checking your Momentum Brain activation.</p>
      </main>
    );
  }

  if (!state.isPremium) {
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-4 text-center">
        <XCircle className="mb-4 h-14 w-14 text-destructive" />
        <h1 className="text-4xl font-semibold">Activation Pending</h1>
        <p className="mt-3 text-lg text-muted-foreground">We could not confirm an active Momentum Brain subscription yet.</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Button asChild={Link} href="/pricing">Try Again</Button>
          <Button asChild={Link} href="/billing" variant="outline">Check Billing</Button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-4 text-center">
      <CheckCircle2 className="mb-4 h-14 w-14 text-green-600" />
      <h1 className="text-4xl font-semibold">Momentum Brain Activated</h1>
      <p className="mt-3 text-lg text-muted-foreground">Your plan is active with unlimited Pro AI functionality.</p>
      <Button asChild={Link} href="/ai" className="mt-6">Start Exploring</Button>
    </main>
  );
}
