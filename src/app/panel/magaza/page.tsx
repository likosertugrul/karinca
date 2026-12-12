import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PaperCard } from "@/components/panel/admin-ui";
import { NewProductForm } from "@/components/panel/product-forms";
import { formatPrice } from "@/lib/money";
import { adminProducts } from "@/lib/panel/admin-data";
import { requireAdmin } from "@/lib/panel/auth";
import { CATEGORY_LABELS } from "@/lib/settings/default-products";
import { priceRange } from "@/lib/shop/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Mağaza" };

export default function ShopAdminPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse bg-is" />}>
      <ShopAdmin />
    </Suspense>
  );
}

async function ShopAdmin() {
  await connection();
  await requireAdmin("/panel/magaza");
  const products = await adminProducts();
  const live = products.filter((p) => p.active);
  const out = products.flatMap((p) => p.variants.filter((v) => v.active && v.stock === 0).map(() => p)).length;
  const low = products.reduce((n, p) => n + p.variants.filter((v) => v.active && v.stock > 0 && v.stock <= 2).length, 0);

  return (
    <div className="space-y-12">
      <div>
        <h1 className="poster text-[clamp(2.75rem,1.5rem+5vw,5rem)] leading-none">Mağaza</h1>
        <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3 font-mono text-sm">
          <Stat label="Satışta" value={live.length} />
          <Stat label="Gizli" value={products.length - live.length} />
          <Stat label="Az kalan seçenek" value={low} hot={low > 0} />
          <Stat label="Tükenen seçenek" value={out} hot={out > 0} />
        </dl>
      </div>

      <section>
        <h2 className="border-b border-kemik/15 pb-3 text-2xl font-semibold">Ürünler</h2>
        {products.length === 0 ? (
          <p className="mt-4 text-kemik/55">Henüz ürün yok. Aşağıdan ilk ürünü ekle.</p>
        ) : (
          <ul>
            <li aria-hidden className="hidden grid-cols-[1fr_9rem_7rem_6rem] gap-5 border-b border-kemik/10 py-2 font-mono text-[0.65rem] tracking-[0.12em] text-krom uppercase md:grid">
              <span>Ürün</span>
              <span>Fiyat</span>
              <span>Stok</span>
              <span>Durum</span>
            </li>
            {products.map((p) => {
              const outN = p.variants.filter((v) => v.active && v.stock === 0).length;
              return (
                <li key={p.id}>
                  <Link
                    href={`/panel/magaza/${p.id}`}
                    className="grid gap-1 border-b border-kemik/10 py-3.5 transition-colors hover:bg-kemik/[0.03] md:grid-cols-[1fr_9rem_7rem_6rem] md:items-center md:gap-5"
                  >
                    <span>
                      <span className="font-semibold">{p.name}</span>
                      <span className="block text-sm text-kemik/55">
                        {CATEGORY_LABELS[p.category]}
                        {p.material ? ` · ${p.material}` : ""} · {p.variants.length} seçenek
                      </span>
                    </span>
                    <span className="font-mono text-sm">{p.fromPriceKurus != null ? priceRange(p.fromPriceKurus, p.maxPriceKurus, formatPrice) : <span className="text-pas-ink">fiyat yok</span>}</span>
                    <span className="font-mono text-sm">
                      {p.stock} adet
                      {outN > 0 && <span className="block text-xs text-krom">{outN} seçenek tükendi</span>}
                    </span>
                    <span className={cn("font-mono text-xs tracking-[0.1em] uppercase", p.active ? "text-stencil-ink" : "text-krom")}>{p.active ? "● Satışta" : "○ Gizli"}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <PaperCard title="Yeni ürün" aside="Gizli açılır, seçenekleri girince satışa açarsın">
        <NewProductForm />
      </PaperCard>
    </div>
  );
}

function Stat({ label, value, hot }: { label: string; value: number; hot?: boolean }) {
  return (
    <div className="flex items-baseline gap-2">
      <dd className={cn("text-2xl", hot ? "text-stencil-ink" : "text-kemik")}>{value}</dd>
      <dt className="text-xs tracking-[0.08em] text-kemik/60 uppercase">{label}</dt>
    </div>
  );
}
