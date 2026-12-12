import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PanelNote, PaperCard } from "@/components/panel/admin-ui";
import { AddVariantForm, ProductForm, ProductStatus, VariantRow } from "@/components/panel/product-forms";
import { adminProduct } from "@/lib/panel/admin-data";
import { requireAdmin } from "@/lib/panel/auth";
import { variantLabel } from "@/lib/shop/types";

export const metadata: Metadata = { title: "Ürün" };

export default function ProductAdminPage(props: PageProps<"/panel/magaza/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse bg-is" />}>
      <ProductAdmin {...props} />
    </Suspense>
  );
}

async function ProductAdmin({ params, searchParams }: PageProps<"/panel/magaza/[id]">) {
  await connection();
  await requireAdmin("/panel/magaza");
  const { id } = await params;
  const fresh = (await searchParams).yeni === "1";
  const data = await adminProduct(id);
  if (!data) notFound();
  const { product: p, variants } = data;
  const single = p.optionNames.length === 0;

  return (
    <div className="space-y-10">
      <div>
        <Link href="/panel/magaza" className="font-mono text-[0.7rem] tracking-[0.12em] text-krom uppercase hover:text-kemik">
          ← Mağaza
        </Link>
        <h1 className="mt-3 text-[clamp(2rem,1.4rem+2.5vw,3.25rem)] leading-tight font-bold [font-variation-settings:'wdth'_75]">{p.name}</h1>
        <div className="mt-4">
          <ProductStatus id={p.id} active={p.active} sellable={variants.some((v) => v.active)} />
        </div>
        {p.active && (
          <Link href={`/magaza/${p.slug}`} className="mt-3 inline-block text-sm text-stencil-ink underline-offset-4 hover:underline">
            Sitede gör →
          </Link>
        )}
      </div>

      {fresh && !p.active && (
        <PanelNote>
          Ürün eklendi, şu an gizli. {single ? "Stoğu kontrol et ve" : "Aşağıdan her ölçü/renk kombinasyonunu stoğuyla ekle, sonra"} &ldquo;Satışa aç&rdquo; de.
        </PanelNote>
      )}

      <div className="grid gap-10 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start">
        <PaperCard title="Ürün bilgisi">
          <ProductForm product={p} lockOptions={variants.length > 0} />
        </PaperCard>

        <div className="space-y-8">
          <section>
            <div className="flex items-baseline justify-between gap-4 border-b border-kemik/15 pb-3">
              <h2 className="text-2xl font-semibold">{single ? "Stok" : "Seçenekler ve stok"}</h2>
              <span className="font-mono text-sm text-kemik/60">{variants.reduce((n, v) => n + v.stock, 0)} adet</span>
            </div>
            {variants.length === 0 ? (
              <p className="mt-4 text-kemik/55">Henüz seçenek yok. Ürün seçenek eklenmeden satılamaz.</p>
            ) : (
              <ul>
                {variants.map((v) => (
                  <VariantRow key={`${v.id}-${v.stock}-${v.priceKurus}-${v.active}`} variant={v} label={single ? "Tek tip" : variantLabel(p.optionNames, v.options)} basePrice={p.priceKurus} />
                ))}
              </ul>
            )}
            <p className="mt-3 text-sm text-kemik/55">Fiyatı boş bırakılan seçenek taban fiyattan satılır. Randevuda ayrılan takılar stoktan otomatik düşer.</p>
          </section>

          {(!single || variants.length === 0) && (
            <PaperCard title="Seçenek ekle" aside={single ? undefined : p.optionNames.join(" · ")}>
              <AddVariantForm productId={p.id} optionNames={p.optionNames} />
            </PaperCard>
          )}
        </div>
      </div>
    </div>
  );
}
