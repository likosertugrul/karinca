import Link from "next/link";
import { JewelryGlyph } from "@/components/brand/jewelry-glyph";
import type { Product } from "@/lib/db/schema";
import { formatPrice } from "@/lib/money";
import { CATEGORY_LABELS } from "@/lib/settings/default-products";
import { priceRange } from "@/lib/shop/types";
import { FavoriteButton } from "./favorite-button";

export type CardProduct = Pick<Product, "id" | "slug" | "name" | "category" | "material" | "priceKurus"> & {
  youtubeId?: string | null;
  fromPriceKurus?: number | null;
  maxPriceKurus?: number | null;
  stock?: number;
};

/**
 * Ürün kartı. Fotoğraf gelene kadar takı türünün stencil çizimi; üstüne gelince çizim
 * döner ve mürekkep rengine geçer. Kartın tamamı ürün sayfasına gider, kalp düğmesi ayrı çalışır.
 */
export function ProductCard({ product }: { product: CardProduct }) {
  const soldOut = product.stock === 0;
  const price = priceRange(product.fromPriceKurus ?? product.priceKurus, product.maxPriceKurus ?? null, formatPrice);
  return (
    <article className="group relative">
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-is transition-colors group-hover:bg-is-2">
        <JewelryGlyph
          category={product.category}
          className="w-2/5 text-stencil-glow transition-[color,transform] duration-500 ease-out group-hover:-rotate-12 group-hover:scale-110 group-hover:text-kemik"
        />
        {/* Büyük harfe çevrilmiyor: ürün adları Türkçe/İngilizce karışık, "Clicker" → "CLİCKER" olurdu */}
        <span className="absolute top-3 left-3 font-mono text-[0.7rem] text-krom">{CATEGORY_LABELS[product.category]}</span>
        {soldOut && (
          <span className="absolute bottom-3 left-3 rounded-[2px] bg-murekkep/80 px-2 py-0.5 font-mono text-[0.65rem] text-kemik/80">tükendi</span>
        )}
        {product.youtubeId && (
          <span className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-[2px] bg-murekkep/80 px-2 py-0.5 font-mono text-[0.65rem] text-kemik/85">
            <svg aria-hidden viewBox="0 0 24 24" className="size-2.5 text-stencil-ink" fill="currentColor">
              <path d="M7 4.5v15l12.5-7.5z" />
            </svg>
            videolu
          </span>
        )}
        <FavoriteButton productId={product.id} productName={product.name} />
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg leading-tight font-semibold [font-variation-settings:'wdth'_80]">
            {/* Tüm kartı kaplayan bağlantı; kalp düğmesi z-10 ile üstünde kalır */}
            <Link href={`/magaza/${product.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none after:focus-visible:outline-2 after:focus-visible:outline-stencil-ink">
              {product.name}
            </Link>
          </h3>
          {product.material && <p className="mt-1 text-sm text-krom">{product.material}</p>}
        </div>
        <p className="font-mono text-sm whitespace-nowrap text-kemik/85">{price}</p>
      </div>
    </article>
  );
}
