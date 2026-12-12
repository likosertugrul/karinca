import "server-only";
import { and, asc, eq, gt, inArray, isNull, lt, ne, or, sql } from "drizzle-orm";
import { getDb, schema, type Db } from "@/lib/db";
import type { Service } from "@/lib/db/schema";
import { getSettings } from "@/lib/settings";
import type { WeekHours } from "@/lib/settings/defaults";
import { slotsForDay, slotsForRange, type Busy } from "./slots";
import { addDays, istanbulDate, weekdayOf, zonedToUtc } from "./time";

/** Saati dolu sayılan durumlar. Kapora bekleyen, ayırma süresi dolmadıysa doludur. */
const BLOCKING = ["onaylandi", "kapora_bekliyor", "tamamlandi", "gelmedi"] as const;

export async function getActiveArtists() {
  const db = await getDb();
  return db.select().from(schema.artists).where(eq(schema.artists.active, true)).orderBy(asc(schema.artists.sortOrder));
}

export function artistsFor(service: Pick<Service, "kind">, artists: Awaited<ReturnType<typeof getActiveArtists>>) {
  return artists.filter((a) => a.serviceKinds.includes(service.kind));
}

export async function weekHoursFor(db: Db, artistId: string, fallback: WeekHours): Promise<WeekHours> {
  const rows = await db.select().from(schema.artistHours).where(eq(schema.artistHours.artistId, artistId));
  if (!rows.length) return fallback;
  const week = [...fallback] as WeekHours;
  for (let d = 0; d < 7; d++) {
    const row = rows.find((r) => r.weekday === d);
    if (row) week[d] = row.open && row.close ? { open: row.open, close: row.close } : null;
  }
  return week;
}

/** Sanatçının [from, to) aralığındaki dolu zamanları: randevular + izinler */
export async function loadBusy(db: Db, artistId: string, from: Date, to: Date, now: Date, excludeId?: string): Promise<Busy[]> {
  const appts = await db
    .select({ start: schema.appointments.startsAt, end: schema.appointments.endsAt })
    .from(schema.appointments)
    .where(
      and(
        eq(schema.appointments.artistId, artistId),
        inArray(schema.appointments.status, [...BLOCKING]),
        lt(schema.appointments.startsAt, to),
        gt(schema.appointments.endsAt, from),
        // Ayırma süresi dolmuş kapora bekleyenler saati tutmaz
        or(ne(schema.appointments.status, "kapora_bekliyor"), isNull(schema.appointments.holdUntil), gt(schema.appointments.holdUntil, now)),
        excludeId ? ne(schema.appointments.id, excludeId) : undefined
      )
    );
  const off = await db
    .select({ start: schema.timeOff.startsAt, end: schema.timeOff.endsAt })
    .from(schema.timeOff)
    .where(
      and(
        or(eq(schema.timeOff.artistId, artistId), isNull(schema.timeOff.artistId)),
        lt(schema.timeOff.startsAt, to),
        gt(schema.timeOff.endsAt, from)
      )
    );
  return [...appts, ...off].filter((b): b is Busy => Boolean(b.start && b.end));
}

/** Takvim için: önümüzdeki günler ve boş saatleri */
export async function availability(serviceDuration: number, artistId: string, now: Date, excludeId?: string) {
  const db = await getDb();
  const settings = await getSettings();
  const rules = settings.booking;
  const today = istanbulDate(now);
  const from = zonedToUtc(today, "00:00");
  const to = zonedToUtc(addDays(today, rules.maxDaysAhead + 1), "00:00");
  const [week, busy] = await Promise.all([weekHoursFor(db, artistId, settings.hours), loadBusy(db, artistId, from, to, now, excludeId)]);
  return slotsForRange({ weekHours: week, durationMinutes: serviceDuration, busy, now, rules });
}

/**
 * Seçilen saat hâlâ boş mu? Randevu yazılmadan hemen önce, kilit altında çağrılır.
 * Personel için minNotice uygulanmaz (stüdyo kısa süreli randevu verebilir).
 */
export async function isSlotFree(
  db: Db,
  opts: { artistId: string; date: string; time: string; durationMinutes: number; now: Date; excludeId?: string; staff?: boolean }
) {
  const settings = await getSettings();
  const rules = { ...settings.booking, ...(opts.staff ? { minNoticeHours: 0 } : {}) };
  const from = zonedToUtc(opts.date, "00:00");
  const to = zonedToUtc(addDays(opts.date, 1), "00:00");
  const [week, busy] = await Promise.all([
    weekHoursFor(db, opts.artistId, settings.hours),
    loadBusy(db, opts.artistId, from, to, opts.now, opts.excludeId),
  ]);
  // Personel çalışma saatleri dışına da randevu verebilir: yalnızca çakışma kontrol edilir
  const hours = opts.staff ? { open: "00:00", close: "23:59" } : week[weekdayOf(opts.date)];
  const slots = slotsForDay({
    date: opts.date,
    hours,
    durationMinutes: opts.durationMinutes,
    busy,
    now: opts.now,
    rules: { ...rules, slotStepMinutes: opts.staff ? 5 : rules.slotStepMinutes },
  });
  return slots.includes(opts.time);
}

/** Aynı sanatçıya eşzamanlı iki randevu yazılmasın: sanatçı satırını işlem boyunca kilitler. */
export async function lockArtist(tx: Db, artistId: string) {
  await tx.execute(sql`select id from ${schema.artists} where id = ${artistId} for update`);
}
