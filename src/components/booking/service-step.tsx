"use client";

import { formatPrice } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { CatalogService } from "./types";

const GROUPS: { kinds: CatalogService["kind"][]; title: string; lang?: string; lead: string }[] = [
  { kinds: ["on_gorusme", "dovme"], title: "Dövme", lead: "Fikrini anlat ya da önce yüz yüze konuşalım." },
  { kinds: ["piercing"], title: "Piercing", lang: "en", lead: "Saatini seç, takını istersen şimdi ayır." },
];

export function ServiceStep({
  services,
  selected,
  onSelect,
}: {
  services: CatalogService[];
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="space-y-12">
      {GROUPS.map((g) => {
        const items = services.filter((s) => g.kinds.includes(s.kind));
        if (!items.length) return null;
        return (
          <section key={g.title} aria-labelledby={`grup-${g.title}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-kemik/15 pb-3">
              <h2 id={`grup-${g.title}`} lang={g.lang} className="poster text-[clamp(2rem,1.5rem+2vw,3rem)] leading-none">
                {g.title}
              </h2>
              <p className="text-sm text-kemik/65">{g.lead}</p>
            </div>
            <ul>
              {items.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(s.id)}
                    aria-pressed={selected === s.id}
                    className={cn(
                      "group flex w-full items-center gap-4 border-b border-kemik/10 py-4 text-left transition-colors hover:bg-kemik/[0.03]",
                      selected === s.id && "bg-stencil/10"
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "size-3 shrink-0 rounded-full border-2 transition-colors",
                        selected === s.id ? "border-stencil-ink bg-stencil-ink" : "border-kemik/30 group-hover:border-kemik/60"
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-lg font-semibold">{s.name}</span>
                      <span className="mt-0.5 block text-sm text-kemik/60">
                        {s.bookingMode === "talep" ? "Talep gönderirsin, stüdyo fiyat ve saatle döner" : s.note ?? "Saatini hemen seç"}
                        {s.minAge && s.guardianAllowedFromAge ? ` · ${s.guardianAllowedFromAge}–${s.minAge - 1} yaş velinle` : ""}
                      </span>
                    </span>
                    <span className="shrink-0 text-right font-mono text-sm text-kemik/80">
                      {s.durationMinutes && <span className="block">{s.durationMinutes} dk</span>}
                      <span className="block text-kemik/55">
                        {s.priceKurus ? formatPrice(s.priceKurus) : s.bookingMode === "talep" ? "teklifle" : "stüdyoda"}
                      </span>
                      {s.depositRequired && <span className="block text-stencil-ink">kaporalı</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
