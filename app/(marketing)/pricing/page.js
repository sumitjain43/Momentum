import { MarketingNav } from "@/components/layout/marketing-nav";
import { PricingPage } from "@/features/subscription/pricing-page";

export default function Page() {
  return (
    <>
      <MarketingNav />
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <PricingPage />
      </main>
    </>
  );
}
