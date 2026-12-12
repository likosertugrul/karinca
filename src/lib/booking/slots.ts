import type { DayHours, SiteSettings, WeekHours } from "@/lib/settings/defaults";
import { addDays, istanbulDate, minutesOf, timeOf, weekdayOf, zonedToUtc } from "./time";

/**
 * Müsait saat hesabı. Saf fonksiyon: veritabanına dokunmaz, test edilebilir.
 * Tüm aralıklar UTC; gün ve saatler İstanbul'a göre.
 */

export type Busy = { start: Date; end: Date };

type SlotRules = Pick<SiteSettings["booking"], "bufferMinutes" | "slotStepMinutes" | "minNoticeHours" | "maxDaysAhead">;

/** Bir gün için boş başlangıç saatleri ("14:30" listesi) */
export function slotsForDay({
  date,
  hours,
  durationMinutes,
  busy,
  now,
  rules,
}: {
  date: string;
  hours: DayHours;
  durationMinutes: number;
  busy: Busy[];
  now: Date;
  rules: SlotRules;
}): string[] {
  if (!hours) return [];
  const open = minutesOf(hours.open);
  const close = minutesOf(hours.close);
  const earliest = now.getTime() + rules.minNoticeHours * 3_600_000;
  const buffer = rules.bufferMinutes * 60_000;
  const result: string[] = [];

  for (let m = open; m + durationMinutes <= close; m += rules.slotStepMinutes) {
    const start = zonedToUtc(date, timeOf(m));
    const end = new Date(start.getTime() + durationMinutes * 60_000);
    if (start.getTime() < earliest) continue;
    // Tampon iki yönlü: önceki randevu bitişinden ve sonrakinin başlangıcından en az buffer kadar uzak
    const clash = busy.some((b) => start.getTime() < b.end.getTime() + buffer && end.getTime() + buffer > b.start.getTime());
    if (!clash) result.push(timeOf(m));
  }
  return result;
}

/** Bugünden itibaren maxDaysAhead gün için gün → boş saatler */
export function slotsForRange({
  weekHours,
  durationMinutes,
  busy,
  now,
  rules,
}: {
  weekHours: WeekHours;
  durationMinutes: number;
  busy: Busy[];
  now: Date;
  rules: SlotRules;
}): { date: string; slots: string[] }[] {
  const today = istanbulDate(now);
  const days: { date: string; slots: string[] }[] = [];
  for (let i = 0; i <= rules.maxDaysAhead; i++) {
    const date = addDays(today, i);
    days.push({ date, slots: slotsForDay({ date, hours: weekHours[weekdayOf(date)], durationMinutes, busy, now, rules }) });
  }
  return days;
}
