"use client";

import { useEffect, useState } from "react";

import { MomentumBrainBadge } from "@/components/subscription/momentum-brain-badge";

export function PremiumStatusBadge({ className }) {
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    fetch("/api/subscriptions")
      .then((response) => {
        if (!response.ok) throw new Error("Subscription unavailable");
        return response.json();
      })
      .then((data) => setIsPremium(Boolean(data.data?.isPremium)))
      .catch(() => setIsPremium(false));
  }, []);

  if (!isPremium) return null;
  return <MomentumBrainBadge className={className} />;
}
