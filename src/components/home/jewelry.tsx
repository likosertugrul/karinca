import Link from "next/link";
import { InkWord } from "@/components/motion/ink-word";
import { ProductCard } from "@/components/shop/product-card";
import { InView } from "@/components/ui/in-view";
import { buttonVariants } from "@/components/ui/button";
import type { ShopProduct } from "@/lib/shop/types";

/** Takı vitrini: sitenin kendi mağazasından ürünler. */
export function Jewelry({ products }: { products: ShopProduct[] }) {
  return (
    <section id="taki" aria-labelledby="taki-baslik" className="border-t border-kemik/10">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-10 md:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <InkWord as="h2" id="taki-baslik" text="Takı" className="poster text-[clamp(4rem,2rem+8vw,10rem)] leading-[0.85]" />
            <p className="mt-6 max-w-sm text-kemik/75">
              Stüdyoda kullandığımız takılar. Siparişini ver, kargoyla gelsin ya da randevunda stüdyoda tak.
            </p>
          </div>
          <Link href="/magaza" className={buttonVariants({ variant: "outline" })}>
            Mağazaya git
          </Link>
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-4">
          {products.slice(0, 6).map((p, i) => (
            <li key={p.id}>
              <InView
                once
                viewOptions={{ margin: "0px 0px -12% 0px" }}
                variants={{ hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0 } }}
                transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: [0.2, 0.7, 0.2, 1] }}
              >
                <ProductCard product={p} />
              </InView>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
