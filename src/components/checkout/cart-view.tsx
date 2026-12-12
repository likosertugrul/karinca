"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import { priceCart, type PricedCart } from "@/app/odeme/actions";
import { JewelryGlyph } from "@/components/brand/jewelry-glyph";
import { buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/money";
import { cart, useCart, type CartLine } from "@/lib/shop/cart";
import { cn } from "@/lib/utils";
import { OrderReceipt } from "./order-receipt";

export type ShopRules = { shippingKurus: number; freeShippingOverKurus: number | null; pickupEnabled: boolean };

/** Sunucunun fiyatladığı sepeti tarayıcı sepeti satırlarına çevirir */
export function toCartLines(priced: PricedCart): CartLine[] {
  return priced.lines.map((l) => ({
    variantId: l.variantId,
    productSlug: l.productSlug,
    name: l.name,
    variantLabel: l.variantLabel,
    category: l.category,
    priceKurus: l.priceKurus,
    qty: l.qty,
  }));
}

export function shippingFor(subtotal: number, rules: ShopRules, pickup = false) {
  if (pickup || subtotal === 0) return 0;
  return rules.freeShippingOverKurus != null && subtotal >= rules.freeShippingOverKurus ? 0 : rules.shippingKurus;
}

export function CartView({ rules }: { rules: ShopRules }) {
  const lines = useCart();
  const [hydrated, setHydrated] = useState(false);
  const [notice, setNotice] = useState("");

  // Sepet açılınca fiyat ve stok sunucudan tazelenir
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tarayıcı deposu okundu
    setHydrated(true);
    const current = cart.snapshot();
    if (!current.length) return;
    priceCart(current.map((l) => ({ variantId: l.variantId, qty: l.qty }))).then((res) => {
      if (res.changed) setNotice("Sepetindeki bazı ürünlerin fiyatı ya da stoğu değişti, güncelledik.");
      cart.replace(toCartLines(res));
    });
  }, []);

  if (!hydrated) return <div className="mt-12 h-64 animate-pulse bg-is" />;

  if (!lines.length) {
    return (
      <div className="mt-12 border border-kemik/10 p-10 text-center">
        <p className="text-xl font-semibold">Sepetin boş.</p>
        <p className="mt-2 text-kemik/70">Takılara göz at, beğendiğini ölçüsüyle ekle.</p>
        <Link href="/magaza" className={cn(buttonVariants(), "mt-6")}>
          Mağazaya git
        </Link>
      </div>
    );
  }

  const subtotal = lines.reduce((n, l) => n + (l.priceKurus ?? 0) * l.qty, 0);
  const shipping = shippingFor(subtotal, rules);
  const toFree = rules.freeShippingOverKurus != null ? rules.freeShippingOverKurus - subtotal : null;

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div>
        {notice && <p className="mb-4 border-l-4 border-stencil bg-stencil/10 px-4 py-3 text-sm">{notice}</p>}
        <ul className="border-t border-kemik/10">
          {lines.map((l) => (
            <li key={l.variantId} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 border-b border-kemik/10 py-4 sm:grid-cols-[5.5rem_1fr_auto_auto] sm:gap-6">
              <Link href={`/magaza/${l.productSlug}`} className="grid aspect-square place-items-center bg-is" tabIndex={-1} aria-hidden>
                <JewelryGlyph category={l.category} className="w-1/2 text-stencil-glow" />
              </Link>
              <div className="min-w-0">
                <Link href={`/magaza/${l.productSlug}`} className="font-semibold hover:text-stencil-ink">
                  {l.name}
                </Link>
                <p className="font-mono text-[0.75rem] text-krom">{l.variantLabel}</p>
                <p className="mt-1 font-mono text-sm text-kemik/70 sm:hidden">{formatPrice(l.priceKurus)}</p>
              </div>
              <div className="col-start-2 row-start-2 flex items-center sm:col-start-auto sm:row-start-auto" role="group" aria-label={`${l.name} adedi`}>
                <button type="button" aria-label="Azalt" onClick={() => cart.setQty(l.variantId, l.qty - 1)} className="grid size-9 place-items-center rounded-sm border border-kemik/15 text-kemik/80 hover:border-kemik/40">
                  <Minus className="size-3.5" />
                </button>
                <span className="w-9 text-center font-mono">{l.qty}</span>
                <button
                  type="button"
                  aria-label="Arttır"
                  disabled={l.qty >= 10}
                  onClick={() => cart.setQty(l.variantId, l.qty + 1)}
                  className="grid size-9 place-items-center rounded-sm border border-kemik/15 text-kemik/80 hover:border-kemik/40 disabled:opacity-30"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-3 justify-self-end">
                <span className="hidden font-mono text-sm sm:block">{formatPrice((l.priceKurus ?? 0) * l.qty)}</span>
                <button
                  type="button"
                  aria-label={`${l.name} ürününü çıkar`}
                  onClick={() => cart.remove(l.variantId)}
                  className="grid size-9 place-items-center rounded-sm text-kemik/50 hover:bg-kemik/5 hover:text-kemik"
                >
                  <X className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
        <Link href="/magaza" className="mt-6 inline-block text-sm text-kemik/70 underline-offset-4 hover:text-kemik hover:underline">
          Alışverişe devam et
        </Link>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <OrderReceipt
          title="Sepet fişi"
          lines={lines.map((l) => ({ key: l.variantId, name: l.name, detail: l.variantLabel, qty: l.qty, amountKurus: (l.priceKurus ?? 0) * l.qty }))}
          totals={[
            { label: "Ara toplam", amount: formatPrice(subtotal) },
            { label: "Kargo", amount: shipping === 0 ? "Ücretsiz" : formatPrice(shipping) },
            { label: "Toplam", amount: formatPrice(subtotal + shipping), strong: true },
          ]}
          footer={
            <>
              {toFree != null && toFree > 0 && (
                <p className="mb-4 text-sm text-murekkep/70">Kargonun ücretsiz olması için {formatPrice(toFree)} daha ekle.</p>
              )}
              <Link href="/odeme" className={cn(buttonVariants({ variant: "ink", size: "lg" }), "w-full")}>
                Ödemeye geç
              </Link>
              {rules.pickupEnabled && <p className="mt-3 text-center text-xs text-murekkep/60">Stüdyodan teslim almayı ödemede seçebilirsin.</p>}
            </>
          }
        />
      </div>
    </div>
  );
}
