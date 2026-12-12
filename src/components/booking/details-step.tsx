"use client";

import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { JewelryGlyph } from "@/components/brand/jewelry-glyph";
import { Field, TextAreaField } from "@/components/form/field";
import { formatPrice } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { CatalogProduct, CatalogService, WizardState, WizardUpdate } from "./types";

const PLACEMENTS = ["Ön kol", "Üst kol", "Bilek", "El", "Bacak", "Ayak bileği", "Sırt", "Göğüs", "Kaburga", "Boyun", "Diğer"];

export type DetailErrors = Partial<Record<"age" | "guardianName" | "guardianPhone" | "phone" | "description" | "variantId", string>>;

export function DetailsStep({
  service,
  products,
  state,
  update,
  errors,
  signedIn,
}: {
  service: CatalogService;
  products: CatalogProduct[];
  state: WizardState;
  update: WizardUpdate;
  errors: DetailErrors;
  signedIn: boolean;
}) {
  const isRequest = service.bookingMode === "talep";
  const jewelry = products.filter((p) => service.jewelryCategories.includes(p.category));
  const chosen = jewelry.find((p) => p.id === state.productId) ?? null;
  const age = Number(state.age);
  const needsGuardian = Number.isFinite(age) && age > 0 && age < service.minAge && service.guardianAllowedFromAge !== null && age >= service.guardianAllowedFromAge;

  return (
    <div className="space-y-10">
      {isRequest && (
        <section className="space-y-7">
          <h3 className="border-b-2 border-murekkep pb-2 font-mono text-[0.7rem] tracking-[0.12em] uppercase">Fikrin</h3>
          {service.kind === "dovme" && (
            <div>
              <p className="font-mono text-[0.7rem] tracking-[0.12em] text-murekkep/70 uppercase">Bölge</p>
              <div role="radiogroup" aria-label="Dövme bölgesi" className="mt-3 flex flex-wrap gap-2">
                {PLACEMENTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={state.placement === p}
                    onClick={() => update({ placement: state.placement === p ? "" : p })}
                    className={cn(
                      "h-9 rounded-sm border px-3 text-sm transition-colors",
                      state.placement === p ? "border-murekkep bg-murekkep text-kemik" : "border-murekkep/30 text-murekkep/80 hover:border-murekkep"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
          {service.kind === "dovme" && (
            <Field
              label="Yaklaşık boyut"
              value={state.sizeCm}
              onChange={(e) => update({ sizeCm: e.target.value })}
              placeholder="ör. 8 × 12 cm, avuç içi kadar"
              maxLength={40}
            />
          )}
          <TextAreaField
            label={service.kind === "dovme" ? "Ne düşünüyorsun?" : "Saçın ve istediğin model"}
            required
            rows={4}
            maxLength={2000}
            value={state.description}
            onChange={(e) => update({ description: e.target.value })}
            placeholder="Konu, tarz, renkli mi siyah mı, aklındaki her şey…"
            error={errors.description}
          />
          <ReferenceUpload refs={state.refs} onChange={(refs) => update({ refs })} signedIn={signedIn} />
        </section>
      )}

      {jewelry.length > 0 && (
        <section>
          <h3 className="border-b-2 border-murekkep pb-2 font-mono text-[0.7rem] tracking-[0.12em] uppercase">Takın</h3>
          <p className="mt-4 text-[0.95rem] text-murekkep/80">
            Şimdi seçersen senin için ayırırız, stüdyoda takılır. Takı ücreti işlem ücretinden ayrıdır.
          </p>
          <div role="radiogroup" aria-label="Takı" className="mt-5 grid gap-2 sm:grid-cols-2">
            <JewelryOption
              selected={state.productId === null}
              onSelect={() => update({ productId: null, variantId: null })}
              title="Stüdyoda seçerim"
              subtitle="Gelince birlikte bakarız"
            />
            {jewelry.map((p) => (
              <JewelryOption
                key={p.id}
                selected={state.productId === p.id}
                disabled={p.stock < 1}
                onSelect={() => {
                  const inStock = p.variants.filter((v) => v.stock > 0);
                  update({ productId: p.id, variantId: inStock.length === 1 ? inStock[0].id : null });
                }}
                title={p.name}
                subtitle={`${p.material ?? ""}${p.stock < 1 ? " · tükendi" : ""}`}
                price={p.fromPriceKurus ? formatPrice(p.fromPriceKurus) : undefined}
                glyph={<JewelryGlyph category={p.category} className="h-9 w-9 text-stencil" />}
              />
            ))}
          </div>
          {chosen && chosen.variants.length > 1 && (
            <div className="mt-6">
              <p className="font-mono text-[0.68rem] tracking-[0.12em] uppercase">Ölçü</p>
              <div role="radiogroup" aria-label={`${chosen.name} ölçüsü`} className="mt-3 flex flex-wrap gap-2">
                {chosen.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    role="radio"
                    aria-checked={state.variantId === v.id}
                    disabled={v.stock < 1}
                    onClick={() => update({ variantId: v.id })}
                    className={cn(
                      "rounded-sm border-2 px-3 py-2 text-left font-mono text-xs transition-colors disabled:line-through disabled:opacity-35",
                      state.variantId === v.id ? "border-murekkep bg-murekkep text-kemik" : "border-murekkep/20 hover:border-murekkep/50"
                    )}
                  >
                    {v.label}
                    {/* Fiyat yalnızca ölçüye göre değişiyorsa */}
                    {v.priceKurus && new Set(chosen.variants.map((x) => x.priceKurus)).size > 1 ? (
                      <span className="ml-2 opacity-70">{formatPrice(v.priceKurus)}</span>
                    ) : null}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-sm text-murekkep/60">Emin değilsen en yakınını seç, stüdyoda ölçüp gerekirse değiştiririz.</p>
            </div>
          )}
          {errors.variantId && <p className="mt-2 text-sm font-medium text-pas-koyu">{errors.variantId}</p>}
        </section>
      )}

      <section className="space-y-7">
        <h3 className="border-b-2 border-murekkep pb-2 font-mono text-[0.7rem] tracking-[0.12em] uppercase">Sen</h3>
        <div className="grid gap-7 sm:grid-cols-2">
          <Field
            label="Yaşın"
            required
            type="number"
            inputMode="numeric"
            min={1}
            max={120}
            value={state.age}
            onChange={(e) => update({ age: e.target.value })}
            hint={
              service.guardianAllowedFromAge
                ? `${service.minAge} yaş altı ${service.guardianAllowedFromAge} yaşından itibaren velinle.`
                : `Bu işlem için en az ${service.minAge} yaşında olmalısın.`
            }
            error={errors.age}
          />
          <Field
            label="Telefon"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="05xx xxx xx xx"
            value={state.phone}
            onChange={(e) => update({ phone: e.target.value })}
            hint="Gerekirse stüdyo seni arasın diye."
            error={errors.phone}
          />
        </div>
        {needsGuardian && (
          <div className="space-y-6 border-l-4 border-murekkep pl-5">
            <p className="text-[0.95rem] text-murekkep/85">
              {service.minAge} yaşından küçüksen <b>velinle birlikte</b> gelmelisin. İkinizin de kimliği yanınızda olsun, onam formunu stüdyoda
              birlikte dolduracağız.
            </p>
            <div className="grid gap-7 sm:grid-cols-2">
              <Field label="Velinin adı soyadı" required value={state.guardianName} onChange={(e) => update({ guardianName: e.target.value })} error={errors.guardianName} />
              <Field
                label="Velinin telefonu"
                required
                type="tel"
                inputMode="tel"
                placeholder="05xx xxx xx xx"
                value={state.guardianPhone}
                onChange={(e) => update({ guardianPhone: e.target.value })}
                error={errors.guardianPhone}
              />
            </div>
          </div>
        )}
        <TextAreaField
          label="Eklemek istediğin"
          rows={2}
          maxLength={1000}
          value={state.note}
          onChange={(e) => update({ note: e.target.value })}
          placeholder="Alerjin, sorun, bilmemiz gereken bir şey…"
        />
      </section>
    </div>
  );
}

function JewelryOption({
  selected,
  disabled,
  onSelect,
  title,
  subtitle,
  price,
  glyph,
}: {
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
  title: string;
  subtitle: string;
  price?: string;
  glyph?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "flex items-center gap-3 rounded-sm border-2 p-3 text-left transition-colors disabled:opacity-40",
        selected ? "border-murekkep bg-murekkep/[0.06]" : "border-murekkep/20 hover:border-murekkep/50"
      )}
    >
      {glyph}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-murekkep/65">{subtitle}</span>
      </span>
      {price && <span className="font-mono text-xs text-murekkep/75">{price}</span>}
    </button>
  );
}

function ReferenceUpload({
  refs,
  onChange,
  signedIn,
}: {
  refs: { key: string; url: string }[];
  onChange: (refs: { key: string; url: string }[]) => void;
  signedIn: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  return (
    <div>
      <p className="font-mono text-[0.7rem] tracking-[0.12em] text-murekkep/70 uppercase">
        Referans görseller <span className="ml-1.5 tracking-normal normal-case text-murekkep/50">(isteğe bağlı, en fazla 3)</span>
      </p>
      {!signedIn ? (
        <p className="mt-2 text-[0.95rem] text-murekkep/70">Görsel eklemek için son adımda giriş yapman yeterli, sonra geri dönüp ekleyebilirsin.</p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-3">
          {refs.map((r) => (
            <div key={r.key} className="relative size-24 overflow-hidden rounded-sm bg-murekkep/10">
              {/* eslint-disable-next-line @next/next/no-img-element -- korumalı görsel, next/image optimizasyonu gerekmez */}
              <img src={r.url} alt="Referans görsel" className="size-full object-cover" />
              <button
                type="button"
                aria-label="Görseli kaldır"
                onClick={() => onChange(refs.filter((x) => x.key !== r.key))}
                className="absolute top-1 right-1 grid size-7 place-items-center rounded-full bg-murekkep/80 text-kemik"
              >
                <X className="size-4" />
              </button>
            </div>
          ))}
          {refs.length < 3 && (
            <button
              type="button"
              disabled={busy}
              onClick={() => input.current?.click()}
              className="grid size-24 place-items-center rounded-sm border-2 border-dashed border-murekkep/35 text-murekkep/70 transition-colors hover:border-murekkep hover:text-murekkep"
            >
              <span className="flex flex-col items-center gap-1 text-xs">
                <ImagePlus className="size-6" aria-hidden />
                {busy ? "Yükleniyor…" : "Görsel ekle"}
              </span>
            </button>
          )}
          <input
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            tabIndex={-1}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              setBusy(true);
              setError("");
              const body = new FormData();
              body.set("file", file);
              const res = await fetch("/api/referans", { method: "POST", body });
              const json = await res.json().catch(() => ({ error: "Yüklenemedi." }));
              setBusy(false);
              if (!res.ok) setError(json.error ?? "Yüklenemedi.");
              else onChange([...refs, json]);
            }}
          />
        </div>
      )}
      {error && <p className="mt-2 text-sm font-medium text-pas-koyu">{error}</p>}
      <p className="mt-2 text-sm text-murekkep/60">Görselleri yalnızca stüdyo görür.</p>
    </div>
  );
}
