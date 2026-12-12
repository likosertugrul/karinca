"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AutoInkWord } from "@/components/motion/auto-ink-word";
import { buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/money";
import type { CartLine } from "@/lib/shop/cart";
import { LAST_ORDER_KEY } from "./checkout-form";
import { OrderReceipt } from "./order-receipt";

type LastOrder = { orderNo: string; totalKurus: number; shippingKurus: number; delivery: "kargo" | "magaza"; email: string; lines: CartLine[] };

/** Sipariş sonrası. Demo: sipariş kaydı yok, özet tarayıcıdan okunur. */
export function OrderDone() {
  const [order, setOrder] = useState<LastOrder | null | undefined>(undefined);
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- tarayıcı deposundan bir kez oku
      setOrder(JSON.parse(sessionStorage.getItem(LAST_ORDER_KEY) ?? "null"));
    } catch {
      setOrder(null);
    }
  }, []);

  if (order === undefined) return <div className="h-96 animate-pulse bg-is" />;
  if (!order) {
    return (
      <div>
        <h1 className="text-3xl font-semibold">Gösterilecek sipariş yok.</h1>
        <Link href="/magaza" className={buttonVariants({ className: "mt-6" })}>
          Mağazaya git
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div>
        <p className="font-mono text-[0.72rem] tracking-[0.12em] text-krom uppercase">Sipariş {order.orderNo}</p>
        <AutoInkWord as="h1" text="Yolda" className="poster mt-2 text-[clamp(3.5rem,2rem+6vw,7rem)] leading-[0.85]" />
        <p className="mt-6 max-w-md text-lg text-kemik/80">
          {order.delivery === "magaza"
            ? "Takıların hazır olunca haber veririz, stüdyodan alabilirsin."
            : "Siparişini aldık. Kargoya verince takip numarasını e-postayla göndeririz."}
        </p>
        <p className="mt-4 max-w-md border-l-2 border-stencil-glow pl-4 text-sm text-kemik/60">
          Bu bir demo siparişi: ödeme alınmadı, sipariş kaydedilmedi.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/magaza" className={buttonVariants()}>
            Alışverişe devam et
          </Link>
          <Link href="/randevu" className={buttonVariants({ variant: "outline" })}>
            Randevu al
          </Link>
        </div>
      </div>
      <OrderReceipt
        title={`Sipariş fişi · ${order.orderNo}`}
        lines={order.lines.map((l) => ({ key: l.variantId, name: l.name, detail: l.variantLabel, qty: l.qty, amountKurus: (l.priceKurus ?? 0) * l.qty }))}
        totals={[
          { label: order.delivery === "magaza" ? "Teslim (stüdyo)" : "Kargo", amount: order.shippingKurus ? formatPrice(order.shippingKurus) : "Ücretsiz" },
          { label: "Ödendi", amount: formatPrice(order.totalKurus), strong: true },
        ]}
      />
    </div>
  );
}
