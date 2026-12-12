/**
 * İstanbul saatiyle tarih/saat yardımcıları. DB'de UTC saklanır, kullanıcıya hep İstanbul saati gösterilir.
 * Kütüphane yok: Intl ile saat dilimi farkı hesaplanır (yaz saati uygulaması gelse de doğru çalışır).
 */
export const TZ = "Europe/Istanbul";

/** "2026-12-20" + "14:30" (İstanbul) → UTC Date */
export function zonedToUtc(date: string, time: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  // O andaki İstanbul farkını bul, bir kez düzelt, tekrar kontrol et
  const offset1 = tzOffsetMinutes(new Date(guess));
  const t = guess - offset1 * 60_000;
  const offset2 = tzOffsetMinutes(new Date(t));
  return new Date(guess - offset2 * 60_000);
}

/** Verilen anda İstanbul'un UTC'den farkı (dk), ör. +180 */
export function tzOffsetMinutes(at: Date): number {
  const parts = partsOf(at);
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return Math.round((asUtc - at.getTime()) / 60_000);
}

function partsOf(at: Date) {
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const o: Record<string, number> = {};
  for (const p of f.formatToParts(at)) if (p.type !== "literal") o[p.type] = Number(p.value);
  return { year: o.year, month: o.month, day: o.day, hour: o.hour % 24, minute: o.minute, second: o.second };
}

/** UTC Date → İstanbul'daki gün "2026-12-20" */
export function istanbulDate(at: Date): string {
  const p = partsOf(at);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

/** UTC Date → İstanbul'daki saat "14:30" */
export function istanbulTime(at: Date): string {
  const p = partsOf(at);
  return `${pad(p.hour)}:${pad(p.minute)}`;
}

/** "2026-12-20" → 0 = Pazartesi … 6 = Pazar */
export function weekdayOf(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
}

/** "2026-12-20" + n gün */
export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

export function minutesOf(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function timeOf(minutes: number): string {
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** "20 Aralık Cumartesi" */
export function formatDayLong(date: string): string {
  return new Intl.DateTimeFormat("tr-TR", { timeZone: "UTC", day: "numeric", month: "long", weekday: "long" }).format(
    new Date(`${date}T12:00:00Z`)
  );
}

/** UTC Date → "20 Aralık Cumartesi, 14:30" (İstanbul) */
export function formatDateTime(at: Date): string {
  return `${formatDayLong(istanbulDate(at))}, ${istanbulTime(at)}`;
}
