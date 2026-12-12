import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { AutoInkWord } from "@/components/motion/auto-ink-word";
import { isDemo } from "@/lib/demo";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Ödeme", robots: { index: false } };

export default async function OdemePage() {
  const { shop, studio } = await getSettings();
  return (
    <section className="mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-16">
      <AutoInkWord as="h1" text="Ödeme" className="poster text-[clamp(3.5rem,2rem+6vw,7rem)] leading-[0.85]" />
      <Suspense fallback={<div className="mt-12 h-96 animate-pulse bg-is" />}>
        <CheckoutForm rules={shop} demo={isDemo()} studioAddress={`${studio.name}, ${studio.addressLine}, ${studio.district}/${studio.city}`} />
      </Suspense>
    </section>
  );
}
