"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Minus, Plus } from "lucide-react";
import { Field, TextAreaField } from "@/components/form/field";
import { buttonVariants } from "@/components/ui/button";
import {
  addVariant,
  createProduct,
  deleteProduct,
  deleteVariant,
  setProductActive,
  updateProduct,
  updateVariant,
} from "@/app/panel/magaza/actions";
import { liraInput } from "@/lib/panel/form";
import { youTubeWatchUrl } from "@/lib/youtube";
import type { Product, ProductVariant } from "@/lib/db/schema";
import { CATEGORY_LABELS } from "@/lib/settings/default-products";
import { cn } from "@/lib/utils";
import { ConfirmButton, FormResult, SaveButton, usePanelForm } from "./admin-ui";

const CATEGORIES = Object.entries(CATEGORY_LABELS) as [Product["category"], string][];

function CategorySelect({ defaultValue, error }: { defaultValue?: string; error?: string }) {
  return (
    <div>
      <label htmlFor="kategori" className="font-mono text-[0.7rem] tracking-[0.12em] text-murekkep/70 uppercase">
        Kategori
      </label>
      <select
        id="kategori"
        name="category"
        defaultValue={defaultValue ?? ""}
        aria-invalid={error ? true : undefined}
        className="mt-1 block h-11 w-full rounded-none border-0 border-b-2 border-murekkep/30 bg-transparent px-0 text-lg text-murekkep focus:border-stencil focus-visible:outline-none"
      >
        <option value="" disabled>
          Seç
        </option>
        {CATEGORIES.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
      {error && <p className="mt-1.5 text-sm font-medium text-pas-koyu">{error}</p>}
    </div>
  );
}

/** YouTube bağlantısı. Kaydedilince ürün sayfasında oynatıcı olarak çıkar; boşaltılırsa kalkar. */
function VideoField({ id, title, error }: { id?: string | null; title?: string | null; error?: string }) {
  return (
    <Field
      label="YouTube videosu"
      name="video"
      type="url"
      inputMode="url"
      defaultValue={id ? youTubeWatchUrl(id) : ""}
      placeholder="https://youtu.be/…"
      error={error}
      hint={
        id ? (
          <>
            Ürün sayfasında gösteriliyor
            {title ? <>: <span className="text-murekkep">{title}</span></> : null}. Kaldırmak için alanı boşalt.
          </>
        ) : (
          "Ürünü anlattığın bir video varsa bağlantısını yapıştır, ürün sayfasında oynatılır."
        )
      }
    />
  );
}

/** Yeni ürün. Ürün gizli açılır: seçenekleri ve stoğu girince "Satışa aç" denir. */
export function NewProductForm() {
  const f = usePanelForm(createProduct);
  const [hasOptions, setHasOptions] = useState(true);
  return (
    <form action={f.action} noValidate className="space-y-6">
      <FormResult state={f.state} ok={false} />
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Ürün adı" name="name" required placeholder="ör. Septum clicker, sade" error={f.err("name")} />
        <CategorySelect error={f.err("category")} />
        <Field label="Malzeme" name="material" placeholder="ör. Titanyum" />
        <Field label="Fiyat (TL)" name="price" inputMode="decimal" placeholder="ör. 180" hint="Seçeneğe göre değişirse seçeneklerde ayrıca girersin." error={f.err("price")} />
      </div>
      <fieldset>
        <legend className="font-mono text-[0.7rem] tracking-[0.12em] text-murekkep/70 uppercase">Ölçü ve renk seçenekleri</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            [true, "Var (kalınlık, çap, renk…)"],
            [false, "Yok, tek tip"],
          ].map(([v, l]) => (
            <label
              key={String(v)}
              className="cursor-pointer rounded-sm border border-murekkep/25 px-3.5 py-2 text-sm has-checked:border-murekkep has-checked:bg-murekkep has-checked:text-kemik has-focus-visible:outline-2 has-focus-visible:outline-stencil"
            >
              <input type="radio" name="hasOptions" checked={hasOptions === v} onChange={() => setHasOptions(v as boolean)} className="sr-only" />
              {l as string}
            </label>
          ))}
        </div>
      </fieldset>
      {hasOptions ? (
        <Field
          label="Seçenek adları"
          name="optionNames"
          defaultValue="Kalınlık, Çap, Renk"
          hint="Virgülle ayır, en fazla 4. Her kombinasyonu ve stoğunu bir sonraki adımda eklersin."
        />
      ) : (
        <Field label="Stok (adet)" name="stock" type="number" inputMode="numeric" min={0} defaultValue={0} error={f.err("stock")} />
      )}
      <TextAreaField label="Açıklama" name="description" rows={3} maxLength={2000} placeholder="Ne için uygun, nasıl takılır…" />
      <VideoField error={f.err("video")} />
      <SaveButton pending={f.pending} busy="Ekleniyor…">
        Ürünü ekle
      </SaveButton>
    </form>
  );
}

export function ProductForm({ product, lockOptions }: { product: Product; lockOptions: boolean }) {
  const f = usePanelForm(updateProduct);
  return (
    <form action={f.action} noValidate className="space-y-6">
      <input type="hidden" name="id" value={product.id} />
      <FormResult state={f.state} />
      <Field label="Ürün adı" name="name" required defaultValue={product.name} error={f.err("name")} />
      <div className="grid gap-6 sm:grid-cols-2">
        <CategorySelect defaultValue={product.category} error={f.err("category")} />
        <Field label="Malzeme" name="material" defaultValue={product.material ?? ""} />
      </div>
      <Field
        label="Taban fiyat (TL)"
        name="price"
        inputMode="decimal"
        defaultValue={liraInput(product.priceKurus)}
        hint="Kendi fiyatı girilmemiş seçenekler bu fiyattan satılır."
        error={f.err("price")}
      />
      {lockOptions ? (
        <div>
          <p className="font-mono text-[0.7rem] tracking-[0.12em] text-murekkep/70 uppercase">Seçenek adları</p>
          <p className="mt-2 text-lg">{product.optionNames.length ? product.optionNames.join(" · ") : "Tek tip"}</p>
          <p className="mt-1.5 text-sm text-murekkep/65">Seçenek eklendikten sonra adlar değişmez. Değiştirmek için seçenekleri sil.</p>
        </div>
      ) : (
        <Field label="Seçenek adları" name="optionNames" defaultValue={product.optionNames.join(", ")} hint="Virgülle ayır. Boş bırakırsan tek tip ürün olur." />
      )}
      <TextAreaField label="Açıklama" name="description" rows={4} maxLength={2000} defaultValue={product.description ?? ""} />
      <VideoField id={product.youtubeId} title={product.youtubeTitle} error={f.err("video")} />
      <SaveButton pending={f.pending} />
    </form>
  );
}

export function ProductStatus({ id, active, sellable }: { id: string; active: boolean; sellable: boolean }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className={cn("font-mono text-xs tracking-[0.1em] uppercase", active ? "text-stencil-ink" : "text-krom")}>
        {active ? "● Satışta" : "○ Gizli"}
      </span>
      <button
        type="button"
        disabled={pending || (!active && !sellable)}
        onClick={() => start(() => setProductActive(id, !active))}
        className={buttonVariants({ variant: active ? "outline" : "default", size: "sm" })}
      >
        {active ? "Satıştan kaldır" : "Satışa aç"}
      </button>
      {!active && !sellable && <span className="text-sm text-kemik/60">Satışa açmak için en az bir seçenek ekle.</span>}
      <ConfirmButton
        className="ml-auto"
        label="Ürünü sil"
        confirm="Ürün ve tüm seçenekleri silinsin mi?"
        onConfirm={async () => {
          const r = await deleteProduct(id);
          if (r.ok) router.push("/panel/magaza");
          return r;
        }}
      />
    </div>
  );
}

/** Seçenek satırı: fiyat, stok (− / +), satışta. Değişiklik "Kaydet" ile yazılır. */
export function VariantRow({ variant, label, basePrice }: { variant: ProductVariant; label: string; basePrice: number | null }) {
  const f = usePanelForm(updateVariant);
  const [stock, setStock] = useState(variant.stock);
  const [price, setPrice] = useState(liraInput(variant.priceKurus));
  const [active, setActive] = useState(variant.active);
  const dirty = stock !== variant.stock || price !== liraInput(variant.priceKurus) || active !== variant.active;
  const [removing, startRemove] = useTransition();
  return (
    <li className={cn("border-b border-kemik/10 py-3", !active && "opacity-60")}>
      <form action={f.action} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 md:grid-cols-[minmax(0,1fr)_7rem_9.5rem_5.5rem_auto]">
        <input type="hidden" name="id" value={variant.id} />
        <span className="min-w-0 font-mono text-sm">
          {label}
          {stock === 0 && <span className="ml-2 text-[0.65rem] tracking-[0.1em] text-krom uppercase">tükendi</span>}
          {stock > 0 && stock <= 2 && <span className="ml-2 text-[0.65rem] tracking-[0.1em] text-stencil-ink uppercase">az kaldı</span>}
        </span>
        <label className="col-start-1 flex items-center gap-1.5 font-mono text-sm md:col-start-auto">
          <span className="text-kemik/50">₺</span>
          <input
            name="price"
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder={basePrice != null ? liraInput(basePrice) : "—"}
            aria-label={`${label} fiyatı (boşsa taban fiyat)`}
            aria-invalid={f.err("price") ? true : undefined}
            className="h-9 w-full border-b border-kemik/25 bg-transparent px-1 placeholder:text-kemik/35 focus:border-stencil-ink focus-visible:outline-none aria-invalid:border-pas"
          />
        </label>
        <span className="flex items-center">
          <button type="button" aria-label="Stoğu azalt" onClick={() => setStock((s) => Math.max(0, s - 1))} className={buttonVariants({ variant: "ghost", size: "icon-sm" })}>
            <Minus />
          </button>
          <input
            name="stock"
            inputMode="numeric"
            value={stock}
            onChange={(e) => setStock(Math.max(0, Math.min(9999, Number(e.target.value.replace(/\D/g, "")) || 0)))}
            aria-label={`${label} stok`}
            className="h-9 w-12 bg-transparent text-center font-mono tabular-nums focus-visible:outline-2 focus-visible:outline-stencil-ink"
          />
          <button type="button" aria-label="Stoğu artır" onClick={() => setStock((s) => Math.min(9999, s + 1))} className={buttonVariants({ variant: "ghost", size: "icon-sm" })}>
            <Plus />
          </button>
        </span>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" name="active" checked={active} onChange={(e) => setActive(e.target.checked)} className="size-4 accent-stencil" />
          Satışta
        </label>
        <span className="col-span-2 flex items-center justify-end gap-1 md:col-span-1">
          {f.state.ok && !dirty && <span role="status" className="mr-1 text-sm text-stencil-ink">Kaydedildi</span>}
          {f.state.error && <span role="alert" className="mr-1 text-sm text-pas-ink">{f.state.error}</span>}
          <button type="submit" disabled={!dirty || f.pending} className={buttonVariants({ size: "sm", variant: dirty ? "default" : "ghost" })}>
            Kaydet
          </button>
          <button
            type="button"
            disabled={removing}
            onClick={() => startRemove(() => deleteVariant(variant.id))}
            aria-label={`${label} seçeneğini sil`}
            className={buttonVariants({ variant: "ghost", size: "sm", className: "text-kemik/50 hover:text-pas-ink" })}
          >
            Sil
          </button>
        </span>
      </form>
    </li>
  );
}

export function AddVariantForm({ productId, optionNames }: { productId: string; optionNames: string[] }) {
  const f = usePanelForm(addVariant);
  const [key, setKey] = useState(0);
  useEffect(() => {
    // Eklenince formu boşalt, ilk alana dön
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (f.state.ok) setKey((k) => k + 1);
  }, [f.state]);
  return (
    <form key={key} action={f.action} noValidate className="space-y-5">
      <input type="hidden" name="productId" value={productId} />
      <FormResult state={f.state} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {optionNames.map((n, i) => (
          <Field key={n} label={n} name={`opt-${i}`} required autoFocus={key > 0 && i === 0} placeholder={n === "Renk" ? "Gümüş" : "ör. 1,2 mm"} error={f.err(`opt-${i}`)} />
        ))}
        <Field label="Fiyat (TL)" name="price" inputMode="decimal" placeholder="Taban fiyat" error={f.err("price")} />
        <Field label="Stok" name="stock" type="number" inputMode="numeric" min={0} defaultValue={1} required error={f.err("stock")} />
      </div>
      <SaveButton pending={f.pending} busy="Ekleniyor…">
        Seçeneği ekle
      </SaveButton>
    </form>
  );
}
