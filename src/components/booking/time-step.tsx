"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { getAvailability, getRequestDays } from "@/app/randevu/actions";
import { Ant } from "@/components/brand/ant";
import { useMediaQuery } from "@/hooks/use-media-query";
import { addDays, formatDayLong, istanbulDate, weekdayOf } from "@/lib/booking/time";
import { atTime } from "@/lib/tr";
import { cn } from "@/lib/utils";
import type { CatalogService, DayPart, WizardState, WizardUpdate } from "./types";

const PARTS: { id: DayPart; label: string }[] = [
  { id: "ogle", label: "Öğlen" },
  { id: "aksam", label: "Akşam" },
  { id: "farketmez", label: "Fark etmez" },
];

/** Saatleri günün bölümlerine ayırır: uzun bir çip duvarı yerine üç kısa satır */
const SLOT_GROUPS = [
  { label: "Öğlen", test: (t: string) => t < "15:00" },
  { label: "Öğleden sonra", test: (t: string) => t >= "15:00" && t < "18:00" },
  { label: "Akşam", test: (t: string) => t >= "18:00" },
];

const WD = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const MONTH = new Intl.DateTimeFormat("tr-TR", { month: "long", timeZone: "UTC" });
const MONTH_YEAR = new Intl.DateTimeFormat("tr-TR", { month: "long", year: "numeric", timeZone: "UTC" });
const asDate = (d: string) => new Date(`${d}T12:00:00Z`);

type Days = { date: string; slots: string[] }[];

export function TimeStep({
  service,
  artistId,
  state,
  update,
  loader = getAvailability,
}: {
  service: CatalogService;
  artistId: string;
  state: Pick<WizardState, "date" | "time" | "preferredDays">;
  update: WizardUpdate;
  /** Ertelemede başka bir kaynak (randevunun kendisi hariç müsaitlik) verilebilir */
  loader?: (serviceId: string, artistId: string) => Promise<Days>;
}) {
  const [loaded, setLoaded] = useState<{ today: string; days: Days } | null>(null);
  const days = loaded?.days ?? null;
  const isRequest = service.bookingMode === "talep";

  useEffect(() => {
    let alive = true;
    const load = isRequest
      ? getRequestDays(service.id, artistId).then((d) => d.map((date) => ({ date, slots: ["*"] })))
      : loader(service.id, artistId);
    // Doğrudan modda liste bugünden başlar; talepte yalnızca açık günler gelir, bugünü tarayıcı bilir
    load.then((d) => alive && setLoaded({ today: isRequest ? istanbulDate(new Date()) : (d[0]?.date ?? istanbulDate(new Date())), days: d }));
    return () => {
      alive = false;
    };
  }, [service.id, artistId, isRequest, loader]);

  // Ekran boş görünmesin: gün seçilmemişse ilk boş gün seçili gelir
  const firstOpen = days?.find((d) => d.slots.length)?.date ?? null;
  useEffect(() => {
    if (!isRequest && firstOpen && !state.date) update({ date: firstOpen, time: null });
  }, [isRequest, firstOpen, state.date, update]);

  if (days === null) {
    return (
      <div aria-busy className="rounded-sm border border-kemik/10 p-6">
        <div className="grid grid-cols-7 gap-2 md:grid-cols-14">
          {Array.from({ length: 14 }, (_, i) => (
            <div key={i} className={cn("h-20 animate-pulse rounded-sm bg-kemik/[0.05]", i >= 7 && "hidden md:block")} />
          ))}
        </div>
        <div className="mt-8 h-32 animate-pulse rounded-sm bg-kemik/[0.04]" />
      </div>
    );
  }

  const open = new Map(days.filter((d) => d.slots.length).map((d) => [d.date, d.slots]));
  if (!open.size) {
    return (
      <p className="rounded-sm border border-kemik/10 p-6 text-kemik/75">
        Önümüzdeki günlerde boş yer kalmadı. Instagram&apos;dan yaz, araya sıkıştırmaya çalışalım.
      </p>
    );
  }
  const first = loaded!.today;
  const last = days.at(-1)!.date;

  if (isRequest) {
    const chosen = state.preferredDays;
    return (
      <div className="rounded-sm border border-kemik/10">
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-5 pt-5 md:px-7 md:pt-6">
          <p className="text-kemik/85">Sana uyan en fazla 3 gün seç, Cem bunlardan birine saat versin.</p>
          <p className="font-mono text-xs text-krom">{chosen.length}/3 gün</p>
        </div>
        <DayStrip
          first={first}
          last={last}
          open={open}
          isSelected={(d) => chosen.some((x) => x.date === d)}
          badge={(d) => {
            const i = chosen.findIndex((x) => x.date === d);
            return i >= 0 ? String(i + 1) : null;
          }}
          multi
          onPick={(date) =>
            update((s) => {
              const list = s.preferredDays;
              if (list.some((d) => d.date === date)) return { preferredDays: list.filter((d) => d.date !== date) };
              if (list.length >= 3) return {};
              return { preferredDays: [...list, { date, part: "farketmez" as DayPart }].sort((a, b) => a.date.localeCompare(b.date)) };
            })
          }
        />
        <div className="border-t border-kemik/10 px-5 py-5 md:px-7">
          {chosen.length === 0 ? (
            <Summary>Yukarıdan gün seç. Üç güne kadar seçebilirsin.</Summary>
          ) : (
            <ul className="divide-y divide-kemik/10">
              {chosen.map((d, i) => (
                <li key={d.date} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-3 first:pt-0 last:pb-0">
                  <span className="flex min-w-[13rem] items-center gap-3">
                    <span className="grid size-6 place-items-center rounded-full bg-stencil font-mono text-[0.7rem] text-kemik">{i + 1}</span>
                    <span className="font-semibold">{formatDayLong(d.date)}</span>
                  </span>
                  <div role="radiogroup" aria-label={`${formatDayLong(d.date)} için saat aralığı`} className="flex rounded-sm border border-kemik/15 p-0.5">
                    {PARTS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        role="radio"
                        aria-checked={d.part === p.id}
                        onClick={() => update((s) => ({ preferredDays: s.preferredDays.map((x) => (x.date === d.date ? { ...x, part: p.id } : x)) }))}
                        className={cn(
                          "h-8 rounded-[2px] px-3 text-sm transition-colors",
                          d.part === p.id ? "bg-stencil text-kemik" : "text-kemik/70 hover:text-kemik"
                        )}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => update((s) => ({ preferredDays: s.preferredDays.filter((x) => x.date !== d.date) }))}
                    className="ml-auto grid size-8 place-items-center rounded-sm text-kemik/50 hover:bg-kemik/5 hover:text-kemik"
                    aria-label={`${formatDayLong(d.date)} gününü çıkar`}
                  >
                    <X className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  const slots = (state.date && open.get(state.date)) || [];

  return (
    <div className="rounded-sm border border-kemik/10">
      <DayStrip
        first={first}
        last={last}
        open={open}
        focusDate={state.date}
        isSelected={(d) => d === state.date}
        count={(d) => open.get(d)?.length ?? 0}
        onPick={(date) => update({ date, time: null })}
      />

      <div className="border-t border-kemik/10 px-5 py-6 md:px-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-lg font-semibold">{state.date ? formatDayLong(state.date) : "Gün seç"}</h3>
          {slots.length > 0 && <p className="font-mono text-xs text-krom">{slots.length} boş saat</p>}
        </div>
        <div role="radiogroup" aria-label="Saat" className="mt-5 space-y-4">
          {SLOT_GROUPS.map((g) => {
            const list = slots.filter(g.test);
            if (!list.length) return null;
            return (
              <div key={g.label} className="grid gap-2 sm:grid-cols-[8.5rem_1fr] sm:items-start">
                <p className="pt-2.5 font-mono text-[0.68rem] tracking-[0.12em] text-krom uppercase">{g.label}</p>
                <div className="flex flex-wrap gap-2">
                  {list.map((t) => (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={state.time === t}
                      aria-label={atTime(t)}
                      onClick={() => update({ time: t })}
                      className={cn(
                        "h-10 w-[4.75rem] rounded-sm border font-mono text-sm transition-colors",
                        state.time === t ? "border-stencil bg-stencil text-kemik" : "border-kemik/15 text-kemik/85 hover:border-stencil-ink hover:text-kemik"
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-t border-kemik/10 px-5 py-4 md:px-7">
        <Summary active={Boolean(state.date && state.time)}>
          {state.date && state.time ? (
            <>
              <span className="text-kemik/60">Seçimin: </span>
              <span className="font-semibold">
                {formatDayLong(state.date)}, {atTime(state.time)}
              </span>
              {service.durationMinutes && <span className="text-kemik/60"> · yaklaşık {service.durationMinutes} dk</span>}
            </>
          ) : (
            "Bir saat seç."
          )}
        </Summary>
      </div>
    </div>
  );
}

function Summary({ children, active }: { children: React.ReactNode; active?: boolean }) {
  return (
    <p aria-live="polite" className="flex items-center gap-3 text-[0.95rem]">
      <Ant aria-hidden className={cn("h-6 w-5 shrink-0 rotate-90 transition-colors", active ? "text-stencil-ink" : "text-kemik/25")} />
      <span>{children}</span>
    </p>
  );
}

/**
 * Gün şeridi: bugünden başlar, mobilde 7, masaüstünde 14 gün gösterir.
 * Kapalı ya da dolu günler soluk ve seçilemez.
 */
function DayStrip({
  first,
  last,
  open,
  isSelected,
  onPick,
  count,
  badge,
  multi,
  focusDate,
}: {
  first: string;
  last: string;
  open: Map<string, string[]>;
  isSelected: (date: string) => boolean;
  onPick: (date: string) => void;
  count?: (date: string) => number;
  badge?: (date: string) => string | null;
  multi?: boolean;
  focusDate?: string | null;
}) {
  const wide = useMediaQuery("(min-width: 768px)");
  const size = wide ? 14 : 7;
  // Şerit bugünden başlar: geçmiş günler yer kaplamasın
  const start = first;
  const [page, setPage] = useState(0);
  const pageStart = addDays(start, page * size);
  const pageDays = Array.from({ length: size }, (_, i) => addDays(pageStart, i));
  const canPrev = page > 0;
  const canNext = addDays(pageStart, size) <= last;

  // Seçili gün başka sayfadaysa (geri dönüşte) oraya git
  useEffect(() => {
    if (!focusDate) return;
    const diff = Math.round((asDate(focusDate).getTime() - asDate(start).getTime()) / 86_400_000);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- seçili günün sayfasına bir kez atla
    if (diff >= 0) setPage(Math.floor(diff / size));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- yalnızca ekran genişliği değişince yeniden hesapla
  }, [size, start]);

  const a = pageDays[0];
  const b = pageDays.at(-1)!;
  const title =
    a.slice(0, 7) === b.slice(0, 7)
      ? MONTH_YEAR.format(asDate(a))
      : `${MONTH.format(asDate(a))} – ${MONTH_YEAR.format(asDate(b))}`;

  return (
    <div className="px-5 pt-5 pb-5 md:px-7 md:pt-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold capitalize" aria-live="polite">
          {title}
        </h3>
        <div className="flex gap-1">
          <button
            type="button"
            aria-label="Önceki günler"
            disabled={!canPrev}
            onClick={() => setPage((p) => p - 1)}
            className="grid size-9 place-items-center rounded-sm border border-kemik/15 text-kemik/80 hover:border-kemik/40 disabled:opacity-25"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Sonraki günler"
            disabled={!canNext}
            onClick={() => setPage((p) => p + 1)}
            className="grid size-9 place-items-center rounded-sm border border-kemik/15 text-kemik/80 hover:border-kemik/40 disabled:opacity-25"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div role={multi ? "group" : "radiogroup"} aria-label="Gün" className="grid grid-cols-7 gap-1.5 md:grid-cols-14">
        {pageDays.map((d) => {
          const on = open.has(d);
          const sel = isSelected(d);
          const n = count?.(d) ?? 0;
          const mark = badge?.(d);
          const label = `${formatDayLong(d)}${on ? (count ? `, ${n} boş saat` : "") : ", uygun değil"}`;
          return (
            <button
              key={d}
              type="button"
              disabled={!on}
              {...(multi ? { "aria-pressed": sel } : { role: "radio", "aria-checked": sel })}
              aria-label={label}
              onClick={() => onPick(d)}
              className={cn(
                "relative flex h-[4.75rem] flex-col items-center justify-center gap-0.5 rounded-sm border transition-colors",
                sel
                  ? "border-stencil bg-stencil text-kemik"
                  : on
                    ? "border-kemik/12 bg-kemik/[0.025] text-kemik hover:border-stencil-ink"
                    : "border-transparent text-kemik/25"
              )}
            >
              <span className={cn("font-mono text-[0.62rem] tracking-[0.1em] uppercase", sel ? "text-kemik/85" : "text-krom", !on && "text-kemik/25")}>
                {d === first ? (
                  <>
                    <span className="md:hidden">{WD[weekdayOf(d)]}</span>
                    <span className="hidden md:inline">Bugün</span>
                  </>
                ) : (
                  WD[weekdayOf(d)]
                )}
              </span>
              <span className={cn("font-mono text-xl leading-none", d === first && !sel && "underline decoration-1 underline-offset-4 md:no-underline")}>
                {Number(d.slice(8))}
              </span>
              <span className={cn("h-3 font-mono text-[0.58rem] leading-3", sel ? "text-kemik/80" : "text-kemik/45")}>
                {on ? (
                  count ? (
                    <>
                      {n}
                      <span className="hidden md:inline"> saat</span>
                    </>
                  ) : (
                    ""
                  )
                ) : d > last ? (
                  ""
                ) : (
                  "dolu"
                )}
              </span>
              {mark && (
                <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-kemik font-mono text-[0.62rem] text-murekkep">
                  {mark}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
