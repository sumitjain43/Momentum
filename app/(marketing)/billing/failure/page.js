import Link from "next/link";
import { XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function Page() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-4 text-center">
      <XCircle className="mb-4 h-14 w-14 text-destructive" />
      <h1 className="text-4xl font-semibold">Payment Failed</h1>
      <p className="mt-3 text-lg text-muted-foreground">Your payment could not be completed. Retry payment or contact support.</p>
      <div className="mt-6 flex gap-2">
        <Button asChild={Link} href="/pricing">Retry Payment</Button>
        <Button asChild={Link} href="/profile" variant="outline">Contact Support</Button>
      </div>
    </main>
  );
}
