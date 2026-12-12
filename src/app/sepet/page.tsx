import type { Metadata } from "next";
import { CartView } from "@/components/checkout/cart-view";
import { AutoInkWord } from "@/components/motion/auto-ink-word";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Sepet", robots: { index: false } };

export default async function SepetPage() {
  const { shop } = await getSettings();
  return (
    <section className="mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-16">
      <AutoInkWord as="h1" text="Sepet" className="poster text-[clamp(3.5rem,2rem+6vw,7rem)] leading-[0.85]" />
      <CartView rules={shop} />
    </section>
  );
}
