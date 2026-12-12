import type { Metadata } from "next";
import { InkWord } from "@/components/motion/ink-word";
import { ShopGrid } from "@/components/shop/shop-grid";
import { getActiveProducts } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Mağaza",
  description: "Septum, labret, tünel, göbek ve helix takıları. Karınca Tattoo'nun stüdyoda kullandığı takılar.",
};

/**
 * Mağaza listesi. Faz 4'te: ürün sayfası, varyant seçimi, sepet ve iyzico ödeme.
 */
export default async function MagazaPage() {
  const products = await getActiveProducts();

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 md:px-10 md:py-24">
      <InkWord as="h1" text="Mağaza" range={["start 90%", "start 20%"]} className="poster text-[clamp(4.5rem,2rem+10vw,12rem)] leading-[0.85]" />
      <p className="mt-6 max-w-md text-kemik/75">
        Stüdyoda kullandığımız takılar. Siparişini ver, kargoyla gelsin ya da randevunda stüdyoda taktır.
      </p>
      <ShopGrid products={products} />
    </section>
  );
}
