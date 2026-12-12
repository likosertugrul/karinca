import type { Product, ProductVariant } from "@/lib/db/schema";

/** Mağazada gösterilen ürün: varyantları ve onlardan türetilen stok/fiyat bilgisiyle. */
export type ShopProduct = Product & {
  variants: ProductVariant[];
  /** Tüm aktif varyantların toplam stoğu */
  stock: number;
  /** En düşük varyant fiyatı (kuruş). null = fiyat yok */
  fromPriceKurus: number | null;
  /** En yüksek varyant fiyatı (kuruş) */
  maxPriceKurus: number | null;
  /** Varyant fiyatları farklıysa true */
  priceVaries: boolean;
};

export function variantPrice(product: Pick<Product, "priceKurus">, v: Pick<ProductVariant, "priceKurus">) {
  return v.priceKurus ?? product.priceKurus;
}

/** "1,2 mm · 8 mm · Gümüş" (tek değerli seçenekler dahil, ürünün seçenek sırasıyla) */
export function variantLabel(optionNames: string[], options: Record<string, string>) {
  return optionNames.map((n) => options[n]).filter(Boolean).join(" · ");
}

export function toShopProduct(p: Product, variants: ProductVariant[]): ShopProduct {
  const active = variants.filter((v) => v.active).sort((a, b) => a.sortOrder - b.sortOrder);
  const prices = active.map((v) => variantPrice(p, v)).filter((x): x is number => x != null);
  const min = prices.length ? Math.min(...prices) : p.priceKurus;
  return {
    ...p,
    variants: active,
    stock: active.reduce((n, v) => n + Math.max(0, v.stock), 0),
    fromPriceKurus: min,
    maxPriceKurus: prices.length ? Math.max(...prices) : p.priceKurus,
    priceVaries: new Set(prices).size > 1,
  };
}

/** "₺180" ya da "₺180 – ₺210" (Türkçe ek uyumu gerektirmeyen aralık) */
export function priceRange(from: number | null, to: number | null, format: (k: number | null) => string) {
  if (from == null) return format(null);
  return to != null && to !== from ? `${format(from)} – ${format(to)}` : format(from);
}
