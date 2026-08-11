"use client";

import Link from "next/link";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { Check, CreditCard, HelpCircle, ShieldCheck, Sparkles, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MOMENTUM_BRAIN_FEATURES, PLANS } from "@/services/payments/plans";

const freeFeatures = PLANS.free.features;
const comparison = [
  ["Tasks", "Unlimited", "Unlimited"],
  ["Habits", "Unlimited", "Unlimited"],
  ["Goals", "Unlimited", "Unlimited"],
  ["AI Requests", "20/day", "Unlimited"],
  ["AI Coach", "Basic", "Unlimited"],
  ["AI Memory", "Limited", "Unlimited"],
  ["Future You", "Limited", "Unlimited"],
  ["Timeline", "Basic", "Unlimited analysis"],
  ["Win Journal", "Basic", "Unlimited"],
  ["Voice", "No", "Unlimited"],
  ["Reports", "Basic", "Unlimited AI reports"],
  ["Smart Scheduling", "No", "Unlimited"],
  ["Analytics", "Basic", "Advanced"],
  ["Priority Support", "No", "Yes"]
];

function CheckMark() {
  return <Check className="h-4 w-4 text-green-600 dark:text-green-400" />;
}

function loadRazorpayCheckout() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve(window.Razorpay);
      return;
    }

    const existingScript = window.document.querySelector("script[src='https://checkout.razorpay.com/v1/checkout.js']");
    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(window.Razorpay), { once: true });
      existingScript.addEventListener("error", () => reject(new Error("Razorpay checkout could not be loaded.")), { once: true });
      return;
    }

    const script = window.document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(window.Razorpay);
    script.onerror = () => reject(new Error("Razorpay checkout could not be loaded."));
    window.document.body.appendChild(script);
  });
}

export function PricingPage() {
  const { status } = useSession();
  const [checkoutState, setCheckoutState] = useState({ loadingCycle: null, error: "" });
  const isAuthenticated = status === "authenticated";
  const testActivationEnabled = process.env.NODE_ENV !== "production";

  const createCheckout = async (billingCycle) => {
    try {
      setCheckoutState({ loadingCycle: billingCycle, error: "" });
      if (testActivationEnabled) {
        const response = await fetch("/api/subscriptions/test-activate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ billingCycle })
        });
        const data = await response.json();
        if (response.status === 401) {
          window.location.href = "/login?callbackUrl=/pricing";
          return;
        }
        if (!data.success) throw new Error(data.message || "Test subscription could not be activated.");
        window.location.href = "/billing/success";
        return;
      }

      const response = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ billingCycle })
      });
      const data = await response.json();
      if (response.status === 401) {
        window.location.href = "/login?callbackUrl=/pricing";
        return;
      }
      if (!data.success) throw new Error(data.message || "Checkout could not be created.");

      const Razorpay = await loadRazorpayCheckout();
      const { order, keyId, plan } = data.data;
      const checkout = new Razorpay({
        key: keyId,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "Momentum",
        description: `${plan.name} ${billingCycle} plan`,
        order_id: order.id,
        theme: { color: "#111827" },
        handler: async (paymentResponse) => {
          try {
            const verifyResponse = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: paymentResponse.razorpay_order_id,
                paymentId: paymentResponse.razorpay_payment_id,
                signature: paymentResponse.razorpay_signature,
                billingCycle
              })
            });
            const verified = await verifyResponse.json();
            if (!verified.success) throw new Error(verified.message || "Payment verification failed.");
            window.location.href = "/billing/success";
          } catch (error) {
            setCheckoutState({ loadingCycle: null, error: error.message || "Payment verification failed." });
          }
        },
        modal: {
          ondismiss: () => setCheckoutState({ loadingCycle: null, error: "Payment was cancelled before completion." })
        }
      });
      checkout.on("payment.failed", (response) => {
        setCheckoutState({ loadingCycle: null, error: response.error?.description || "Payment failed. Please try again." });
      });
      checkout.open();
    } catch (error) {
      setCheckoutState({ loadingCycle: null, error: error.message || "Payment could not be started." });
    }
  };

  return (
    <div className="space-y-14">
      <section className="grid gap-8 py-10 lg:grid-cols-[1fr_0.8fr] lg:items-center">
        <div className="space-y-5">
          <Badge><Sparkles className="mr-1 h-3 w-3" /> Momentum Brain</Badge>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-normal sm:text-5xl">Unlock Momentum Brain</h1>
          <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
            Turn Momentum into a premium AI operating system for decisions, planning, memory, reflections, reports, voice, and Future You.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" onClick={() => createCheckout("yearly")} disabled={checkoutState.loadingCycle !== null}>
              <Star className="h-4 w-4" />
              {checkoutState.loadingCycle === "yearly" ? "Starting Checkout..." : "Start at ₹69/month"}
            </Button>
            <Button asChild={Link} href={isAuthenticated ? "/dashboard" : "/register"} size="lg" variant="outline">
              Continue Free
            </Button>
          </div>
          {checkoutState.error ? <p className="text-sm text-destructive">{checkoutState.error}</p> : null}
        </div>
        <div className="rounded-lg border bg-card p-6 shadow-soft">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Momentum Brain</h2>
            <Badge tone="success">Save ₹360 every year</Badge>
          </div>
          <div className="flex items-end gap-2">
            <span className="text-4xl font-semibold">₹69</span>
            <span className="pb-1 text-muted-foreground">/month billed annually</span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">or ₹99/month</p>
          <div className="mt-6 grid gap-2 text-sm">
            {MOMENTUM_BRAIN_FEATURES.slice(0, 8).map((feature) => (
              <div key={feature} className="flex items-center gap-2"><CheckMark /> {feature}</div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Free</CardTitle>
            <div className="text-3xl font-semibold">₹0</div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2 text-sm">
              {freeFeatures.map((feature) => <div key={feature} className="flex items-center gap-2"><CheckMark /> {feature}</div>)}
            </div>
            <Button asChild={Link} href={isAuthenticated ? "/dashboard" : "/register"} variant="outline" className="w-full">
              {isAuthenticated ? "Continue Free" : "Get Started"}
            </Button>
          </CardContent>
        </Card>
        <Card className="border-primary shadow-soft">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Momentum Brain</CardTitle>
              <Badge><Star className="mr-1 h-3 w-3" /> Premium</Badge>
            </div>
            <div className="text-3xl font-semibold">₹99/month</div>
            <p className="text-sm text-muted-foreground">or ₹828/year, displayed as ₹69/month billed annually</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2 text-sm sm:grid-cols-2">
              {MOMENTUM_BRAIN_FEATURES.map((feature) => <div key={feature} className="flex items-center gap-2"><CheckMark /> {feature}</div>)}
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <Button onClick={() => createCheckout("monthly")} disabled={checkoutState.loadingCycle !== null}>
                <CreditCard className="h-4 w-4" /> {checkoutState.loadingCycle === "monthly" ? "Opening..." : "Monthly"}
              </Button>
              <Button onClick={() => createCheckout("yearly")} variant="outline" disabled={checkoutState.loadingCycle !== null}>
                <ShieldCheck className="h-4 w-4" /> {checkoutState.loadingCycle === "yearly" ? "Opening..." : "Yearly"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="overflow-hidden rounded-lg border">
        <div className="grid grid-cols-3 bg-muted px-4 py-3 text-sm font-medium">
          <span>Feature</span><span>Free</span><span>Momentum Brain</span>
        </div>
        {comparison.map(([feature, free, brain]) => (
          <div key={feature} className="grid grid-cols-3 border-t px-4 py-3 text-sm">
            <span className="font-medium">{feature}</span>
            <span>{free === "No" ? "—" : free}</span>
            <span className="flex items-center gap-2"><CheckMark /> {brain}</span>
          </div>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {["Momentum feels sharper with the Brain plan.", "The AI reports make every week easier to understand.", "Voice and scheduling save time every single day."].map((quote) => (
          <Card key={quote}><CardContent className="pt-6 text-sm leading-6 text-muted-foreground">{quote}</CardContent></Card>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {["Can I keep using Free?", "Does the trial charge me?", "Which payments are supported?", "Can I cancel?"].map((question) => (
          <Card key={question}>
            <CardHeader className="flex flex-row items-center gap-2 space-y-0"><HelpCircle className="h-4 w-4 text-primary" /><CardTitle className="text-base">{question}</CardTitle></CardHeader>
            <CardContent className="text-sm text-muted-foreground">Yes. Momentum keeps the Free plan useful, and Momentum Brain is available when you want unlimited AI power.</CardContent>
          </Card>
        ))}
      </section>

      <section className="rounded-lg border bg-primary p-8 text-primary-foreground">
        <h2 className="text-3xl font-semibold">Unlock Momentum Brain</h2>
        <p className="mt-2 max-w-2xl text-primary-foreground/80">Build with unlimited AI, sharper planning, deeper reflection, and priority processing.</p>
        <Button className="mt-6 bg-background text-foreground hover:bg-background/90" onClick={() => createCheckout("yearly")} disabled={checkoutState.loadingCycle !== null}>Upgrade Now</Button>
      </section>
    </div>
  );
}
