"use client";

import { useSyncExternalStore } from "react";
import type { WeekHours } from "@/lib/settings/defaults";
import { atTime } from "@/lib/tr";
import { cn } from "@/lib/utils";

/**
 * "Şu an açık · 20:00'de kapanıyor" gibi durum satırı. İstanbul saatine göre
 * tarayıcıda hesaplanır (sayfa önbellekte durduğu için sunucuda hesaplanmaz).
 */

const minuteStore = {
  subscribe(cb: () => void) {
    const id = setInterval(cb, 30_000);
    return () => clearInterval(id);
  },
  get: () => Math.floor(Date.now() / 60_000),
  server: () => null,
};

function istanbulNow(ms: number) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Istanbul",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(ms));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(get("weekday"));
  return { day, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export function getOpenStatus(hours: WeekHours, ms: number) {
  const { day, minutes } = istanbulNow(ms);
  const today = hours[day];
  if (today && minutes >= toMin(today.open) && minutes < toMin(today.close)) {
    return { open: true, text: `Şu an açık · ${atTime(today.close)} kapanıyor` };
  }
  if (today && minutes < toMin(today.open)) {
    return { open: false, text: `Bugün ${atTime(today.open)} açılıyor` };
  }
  for (let i = 1; i <= 7; i++) {
    const next = hours[(day + i) % 7];
    if (next) {
      const when = i === 1 ? "Yarın" : ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"][(day + i) % 7];
      return { open: false, text: `Şu an kapalı · ${when} ${atTime(next.open)} açılıyor` };
    }
  }
  return { open: false, text: "Şu an kapalı" };
}

export function OpenStatus({ hours, className }: { hours: WeekHours; className?: string }) {
  const minute = useSyncExternalStore(minuteStore.subscribe, minuteStore.get, minuteStore.server);
  const status = minute === null ? null : getOpenStatus(hours, minute * 60_000);

  return (
    <p className={cn("flex items-center gap-2 font-mono text-xs text-krom", className)} aria-live="polite">
      <span
        aria-hidden
        className={cn(
          "inline-block size-1.5 rounded-full",
          status === null ? "bg-krom/40" : status.open ? "bg-stencil-ink" : "bg-krom"
        )}
      />
      <span className={cn(status === null && "invisible")}>{status?.text ?? "Saatler yükleniyor"}</span>
    </p>
  );
}
