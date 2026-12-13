"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { JewelryGlyph } from "@/components/brand/jewelry-glyph";
import { YouTubeVideo } from "@/components/media/youtube-video";
import { buttonVariants } from "@/components/ui/button";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { formatPrice } from "@/lib/money";
import { CATEGORY_LABELS } from "@/lib/settings/default-products";
import { cart } from "@/lib/shop/cart";
import { variantLabel, variantPrice, type ShopProduct } from "@/lib/shop/types";
import { cn } from "@/lib/utils";
import { FavoriteButton } from "./favorite-button";
import { flyToCart } from "./fly-to-cart";
import { parseMm, SizeRuler } from "./size-ruler";

/** Cetvelde gösterilecek ölçü: önce uzunluk, yoksa çap */
const MEASURE_KEYS = ["Uzunluk", "Çap"];

export function ProductView({
  product,
  notes,
  booking,
}: {
  product: ShopProduct;
  /** Kargo ve teslim bilgisi satırları */
  notes: string[];
  /** Bu takıyla yapılabilecek piercing randevusu */
  booking: { slug: string; name: string } | null;
}) {
  const reduce = useReducedMotion();
  const addRef = useRef<HTMLButtonElement>(null);
  const variants = product.variants;

  // Her seçeneğin değerleri, varyantlardaki sırayla
  const axes = useMemo(
    () =>
      product.optionNames.map((name) => ({
        name,
        values: [...new Set(variants.map((v) => v.options[name]).filter(Boolean))],
      })),
    [product.optionNames, variants]
  );
  const firstInStock = variants.find((v) => v.stock > 0) ?? variants[0];
  const [selected, setSelected] = useState<Record<string, string>>(firstInStock?.options ?? {});
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const current = variants.find((v) => axes.every((a) => v.options[a.name] === selected[a.name])) ?? null;
  const price = current ? variantPrice(product, current) : product.fromPriceKurus;
  const stock = current?.stock ?? 0;

  /** Bu değer, diğer seçimlerle birlikte stokta var mı? */
  function availability(name: string, value: string) {
    const matches = variants.filter((v) => v.options[name] === value && axes.every((a) => a.name === name || v.options[a.name] === selected[a.name]));
    if (!matches.length) return "yok" as const;
    return matches.some((v) => v.stock > 0) ? ("var" as const) : ("tukendi" as const);
  }

  function choose(name: string, value: string) {
    const next = { ...selected, [name]: value };
    const exact = variants.find((v) => axes.every((a) => v.options[a.name] === next[a.name]));
    // Seçilen kombinasyon yoksa ya da tükendiyse, bu değeri içeren stoktaki ilk varyanta geç
    const fallback = !exact || exact.stock < 1 ? variants.find((v) => v.options[name] === value && v.stock > 0) : null;
    setSelected(fallback ? fallback.options : next);
    setQty(1);
    setAdded(false);
  }

  const measure = axes.find((a) => MEASURE_KEYS.includes(a.name));
  const mm = measure ? parseMm(selected[measure.name]) : null;
  const rulerMax = Math.max(20, Math.ceil(Math.max(0, ...(measure?.values.map((v) => parseMm(v) ?? 0) ?? [0])) / 5) * 5);

  function add() {
    if (!current || stock < 1) return;
    cart.add(
      {
        variantId: current.id,
        productSlug: product.slug,
        name: product.name,
        variantLabel: variantLabel(product.optionNames, current.options),
        category: product.category,
        priceKurus: price,
      },
      qty
    );
    if (addRef.current) flyToCart(addRef.current, reduce);
    setAdded(true);
  }

  return (
    <div className="grid gap-10 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16">
      {/* Sol: çizim + cetvel */}
      <div className="md:sticky md:top-24 md:self-start">
        <div className="relative flex aspect-square flex-col bg-is">
          <span className="absolute top-4 left-4 font-mono text-[0.72rem] text-krom">{CATEGORY_LABELS[product.category]}</span>
          <FavoriteButton productId={product.id} productName={product.name} />
          <div className="grid flex-1 place-items-center">
            <JewelryGlyph category={product.category} className="w-[46%] text-stencil-glow transition-transform duration-500 hover:-rotate-6" />
          </div>
          {measure && (
            <div className="px-6 pb-6 sm:px-10 sm:pb-8">
              <SizeRuler mm={mm} label={measure.name} max={rulerMax} />
            </div>
          )}
        </div>
        <p className="mt-3 font-mono text-[0.68rem] text-kemik/45">Fotoğraflar yakında. Çizim takının türünü gösterir.</p>
      </div>

      {/* Sağ: bilgi ve seçim */}
      <div>
        <nav aria-label="Konum" className="font-mono text-[0.72rem] text-krom">
          <Link href="/magaza" className="hover:text-kemik">
            Mağaza
          </Link>
          <span aria-hidden> / </span>
          <span>{CATEGORY_LABELS[product.category]}</span>
        </nav>
        <h1 className="mt-4 text-[clamp(2.25rem,1.5rem+3vw,3.75rem)] leading-[0.95] font-semibold [font-variation-settings:'wdth'_75]">{product.name}</h1>
        {product.material && <p className="mt-2 text-krom">{product.material}</p>}

        <p className="mt-6 font-mono text-3xl text-kemik" aria-live="polite">
          {formatPrice(price)}
        </p>
        {product.priceVaries && <p className="mt-1 text-sm text-kemik/55">Fiyat seçtiğin ölçüye göre değişir.</p>}

        <div className="mt-8 space-y-6 border-t border-kemik/10 pt-6">
          {axes.map((axis) =>
            axis.values.length === 1 ? (
              <p key={axis.name} className="flex items-baseline justify-between gap-4 text-[0.95rem]">
                <span className="font-mono text-[0.7rem] tracking-[0.12em] text-krom uppercase">{axis.name}</span>
                <span className="font-mono">{axis.values[0]}</span>
              </p>
            ) : (
              <fieldset key={axis.name}>
                <legend className="flex w-full items-baseline justify-between font-mono text-[0.7rem] tracking-[0.12em] text-krom uppercase">
                  <span>{axis.name}</span>
                  <span className="tracking-normal text-kemik/85 normal-case">{selected[axis.name]}</span>
                </legend>
                <div role="radiogroup" aria-label={axis.name} className="mt-3 flex flex-wrap gap-2">
                  {axis.values.map((value) => {
                    const av = availability(axis.name, value);
                    const on = selected[axis.name] === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        aria-label={`${value}${av === "tukendi" ? ", tükendi" : ""}`}
                        disabled={av === "yok"}
                        onClick={() => choose(axis.name, value)}
                        className={cn(
                          "h-10 min-w-[4.25rem] rounded-sm border px-3 font-mono text-sm transition-colors disabled:opacity-25",
                          on ? "border-stencil bg-stencil text-kemik" : "border-kemik/20 text-kemik/85 hover:border-stencil-ink",
                          av === "tukendi" && !on && "text-kemik/40 line-through decoration-kemik/40"
                        )}
                      >
                        {value}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )
          )}
        </div>

        <p className="mt-6 flex items-center gap-2 text-sm">
          <span aria-hidden className={cn("size-2 rounded-full", stock > 2 ? "bg-stencil-ink" : stock > 0 ? "bg-kemik/70" : "bg-pas")} />
          {stock > 2 ? "Stokta" : stock > 0 ? `Son ${stock} adet` : "Bu ölçü tükendi"}
        </p>

        <div className="mt-4 flex gap-3">
          <div className="flex items-center rounded-sm border border-kemik/20" role="group" aria-label="Adet">
            <button type="button" aria-label="Azalt" disabled={qty <= 1} onClick={() => setQty((q) => q - 1)} className="grid size-12 place-items-center text-kemik/80 disabled:opacity-30">
              <Minus className="size-4" />
            </button>
            <span className="w-8 text-center font-mono" aria-live="polite">
              {qty}
            </span>
            <button
              type="button"
              aria-label="Arttır"
              disabled={qty >= Math.min(stock, 10)}
              onClick={() => setQty((q) => q + 1)}
              className="grid size-12 place-items-center text-kemik/80 disabled:opacity-30"
            >
              <Plus className="size-4" />
            </button>
          </div>
          <button ref={addRef} type="button" disabled={!current || stock < 1} onClick={add} className={cn(buttonVariants({ size: "lg" }), "h-12 flex-1")}>
            {stock < 1 ? "Tükendi" : "Sepete ekle"}
          </button>
        </div>
        <p aria-live="polite" className="mt-3 min-h-6 text-sm">
          {added && (
            <>
              <span className="text-kemik/75">Sepete eklendi. </span>
              <Link href="/sepet" className="text-stencil-ink underline-offset-4 hover:underline">
                Sepete git
              </Link>
            </>
          )}
        </p>

        <ul className="mt-6 space-y-2 border-t border-kemik/10 pt-6 font-mono text-[0.75rem] text-kemik/70">
          {notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>

        {product.youtubeId && (
          <section className="mt-10">
            <h2 className="mb-3 font-mono text-[0.7rem] tracking-[0.12em] text-krom uppercase">Videoda</h2>
            <YouTubeVideo id={product.youtubeId} title={product.youtubeTitle} />
          </section>
        )}

        {booking && (
          <Link
            href={`/randevu?hizmet=${booking.slug}`}
            className="group mt-8 flex items-center justify-between gap-4 rounded-sm border border-kemik/15 p-5 transition-colors hover:border-stencil-ink"
          >
            <span>
              <span className="block font-semibold">Deliğin yok mu?</span>
              <span className="block text-sm text-kemik/70">{booking.name} randevusu al, bu takıyı stüdyoda taktır.</span>
            </span>
            <span aria-hidden className="text-stencil-ink transition-transform group-hover:translate-x-1">
              →
            </span>
          </Link>
        )}

        {product.description && (
          <section className="mt-10">
            <h2 className="font-mono text-[0.7rem] tracking-[0.12em] text-krom uppercase">Takı</h2>
            <p className="mt-3 text-kemik/85">{product.description}</p>
          </section>
        )}

        <section className="mt-8">
          <h2 className="font-mono text-[0.7rem] tracking-[0.12em] text-krom uppercase">Ölçü rehberi</h2>
          <dl className="mt-3 divide-y divide-kemik/10 text-[0.95rem]">
            <div className="grid grid-cols-[6.5rem_1fr] gap-4 py-2.5">
              <dt className="font-semibold">Kalınlık</dt>
              <dd className="text-kemik/75">Deliğe giren çubuğun kalınlığı. Deliğinle aynı kalınlığı seç.</dd>
            </div>
            <div className="grid grid-cols-[6.5rem_1fr] gap-4 py-2.5">
              <dt className="font-semibold">Uzunluk</dt>
              <dd className="text-kemik/75">Çubuğun iki ucu arasındaki kullanılabilir mesafe.</dd>
            </div>
            <div className="grid grid-cols-[6.5rem_1fr] gap-4 py-2.5">
              <dt className="font-semibold">Çap</dt>
              <dd className="text-kemik/75">Halkanın ya da tünelin iç çapı.</dd>
            </div>
          </dl>
          <p className="mt-3 text-sm text-kemik/55">Emin değilsen randevunda ölçelim ya da Instagram&apos;dan sor.</p>
        </section>
      </div>
    </div>
  );
}
