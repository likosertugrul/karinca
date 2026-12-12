"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { ProductCategory } from "@/lib/db/schema";
import type { ShopProduct } from "@/lib/shop/types";
import { CATEGORY_LABELS } from "@/lib/settings/default-products";
import { cn } from "@/lib/utils";
import { ProductCard } from "./product-card";

/** Kategori filtresi + ürün ızgarası. */
export function ShopGrid({ products }: { products: ShopProduct[] }) {
  const [active, setActive] = useState<ProductCategory | null>(null);
  const categories = [...new Set(products.map((p) => p.category))];
  const shown = active ? products.filter((p) => p.category === active) : products;

  return (
    <>
      <div role="group" aria-label="Kategoriye göre filtrele" className="mt-10 flex flex-wrap gap-2">
        {[null, ...categories].map((c) => (
          <button
            key={c ?? "hepsi"}
            type="button"
            aria-pressed={active === c}
            onClick={() => setActive(c)}
            // Kategori adlarında "Helix", "Bioplast" var: lang="en" olmazsa "HELİX" olur.
            // Türkçe kelimelerde (Tünel, kıkırdak) noktalı i yok, İngilizce kural onları bozmuyor.
            lang={c ? "en" : undefined}
            className={cn(
              "h-9 rounded-sm border px-3.5 text-xs font-semibold tracking-[0.06em] uppercase transition-colors [font-variation-settings:'wdth'_75]",
              active === c ? "border-stencil bg-stencil text-kemik" : "border-kemik/20 text-kemik/75 hover:border-kemik/50 hover:text-kemik"
            )}
          >
            {c ? CATEGORY_LABELS[c] : "Hepsi"}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="mt-16 text-kemik/75">Bu kategoride şu an ürün yok. Başka bir kategoriye bak.</p>
      ) : (
        <motion.ul layout className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <ProductCard product={p} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </>
  );
}
