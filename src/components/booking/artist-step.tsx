"use client";

import { Ant } from "@/components/brand/ant";
import { ANY_ARTIST } from "@/lib/booking/constants";
import { cn } from "@/lib/utils";
import type { CatalogArtist, CatalogService } from "./types";

const KIND_LABELS: Record<CatalogService["kind"], string> = { dovme: "Dövme", piercing: "Piercing", on_gorusme: "Ön görüşme" };

/**
 * Sanatçı adımı: müşteri randevuyu stüdyoya bırakır (ilk uygun sanatçı) ya da bir sanatçı seçer.
 * Fotoğraf yoksa baş harf damgası; sahte portre kullanılmaz.
 */
export function ArtistStep({
  service,
  artists,
  selected,
  onSelect,
}: {
  service: CatalogService;
  artists: CatalogArtist[];
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  const isRequest = service.bookingMode === "talep";

  return (
    <div role="radiogroup" aria-label="Kiminle?" className="grid gap-3 md:grid-cols-2">
      <Option selected={selected === ANY_ARTIST} onSelect={() => onSelect(ANY_ARTIST)}>
        <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full border border-stencil-glow/50 text-stencil-ink">
          <Ant className="h-8 w-6 -rotate-12" />
        </span>
        <span className="min-w-0">
          <span className="block text-xl font-semibold">Stüdyoya bırak</span>
          <span className="mt-1 block text-[0.95rem] text-kemik/70">
            {isRequest ? "Fikrine en uygun sanatçıyı stüdyo seçer." : "İlk boş saati olan sanatçıyla eşleşirsin. En çok saat seçeneği burada."}
          </span>
        </span>
      </Option>

      {artists.map((a) => (
        <Option key={a.id} selected={selected === a.id} onSelect={() => onSelect(a.id)}>
          <span
            aria-hidden
            className="grid size-14 shrink-0 place-items-center rounded-full bg-kemik/[0.06] font-display text-3xl leading-none text-kemik/90"
          >
            {a.name.trim().charAt(0)}
          </span>
          <span className="min-w-0">
            <span className="block text-xl font-semibold">{a.name}</span>
            {/* lang="en": "Piercing" büyük harfte PİERCİNG olmasın (Dövme'de noktalı i yok) */}
            <span lang="en" className="mt-1 block font-mono text-[0.7rem] tracking-[0.1em] text-krom uppercase">
              {a.serviceKinds.filter((k) => k !== "on_gorusme").map((k) => KIND_LABELS[k]).join(" · ")}
            </span>
          </span>
        </Option>
      ))}
    </div>
  );
}

function Option({ selected, onSelect, children }: { selected: boolean; onSelect: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex items-center gap-5 rounded-sm border p-5 text-left transition-colors md:p-6",
        selected ? "border-stencil-ink bg-stencil/10" : "border-kemik/15 hover:border-kemik/40 hover:bg-kemik/[0.02]"
      )}
    >
      {children}
    </button>
  );
}
