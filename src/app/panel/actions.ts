"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { artistsFor, getActiveArtists, isSlotFree, lockArtist } from "@/lib/booking/data";
import { notifyCancelled, notifyDepositConfirmed, notifyQuoted } from "@/lib/booking/notify";
import { releaseJewelry } from "@/lib/booking/stock";
import { zonedToUtc } from "@/lib/booking/time";
import { getDb, schema } from "@/lib/db";
import type { Appointment } from "@/lib/db/schema";
import { canAccess, requireStaff } from "@/lib/panel/auth";
import { getSettings } from "@/lib/settings";
import { parseLira } from "@/lib/panel/form";

/** Her işlem oturumu ve sanatçı yetkisini yeniden kontrol eder. */
async function load(id: string) {
  const staff = await requireStaff();
  const db = await getDb();
  const [a] = await db.select().from(schema.appointments).where(eq(schema.appointments.id, id));
  if (!a || !canAccess(staff, a.artistId)) throw new Error("Randevu bulunamadı");
  return { a, db };
}

function done(id: string) {
  revalidatePath("/panel");
  revalidatePath(`/panel/randevu/${id}`);
  revalidatePath("/hesabim/randevular");
}

export type QuoteState = { ok?: boolean; error?: string; field?: string };

/** Talebe dönüş: saat, süre, ücret ve kapora belirlenir; kapora varsa saat ayrılır ve kapora beklenir. */
export async function quoteRequest(_prev: QuoteState, form: FormData): Promise<QuoteState> {
  const id = String(form.get("id"));
  const { a, db } = await load(id);
  if (a.status !== "talep") return { error: "Bu talep zaten yanıtlanmış." };
  const date = String(form.get("date") ?? "");
  const time = String(form.get("time") ?? "");
  const duration = Number(form.get("duration"));
  const price = parseLira(form.get("price"));
  const deposit = parseLira(form.get("deposit"));
  const note = String(form.get("note") ?? "").trim().slice(0, 1000) || null;
  // Stüdyoya bırakılmış talepte sanatçı burada seçilir
  const artistId = a.artistId ?? String(form.get("artistId") ?? "");
  const [service] = await db.select().from(schema.services).where(eq(schema.services.id, a.serviceId));
  const artist = artistsFor(service, await getActiveArtists()).find((x) => x.id === artistId);
  if (!artist) return { field: "artistId", error: "Sanatçı seç." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { field: "date", error: "Gün seç." };
  if (!/^\d{2}:\d{2}$/.test(time) || Number(time.slice(3)) % 5 !== 0) return { field: "time", error: "Saati 5 dakikalık aralıkla gir (ör. 14:30)." };
  if (!Number.isInteger(duration) || duration < 15 || duration > 720) return { field: "duration", error: "Süre 15–720 dakika arası olmalı." };
  if (price === undefined) return { field: "price", error: "Ücreti TL olarak gir (boş bırakılabilir)." };
  if (deposit === undefined) return { field: "deposit", error: "Kaporayı TL olarak gir (yoksa boş bırak)." };

  const settings = await getSettings();
  const now = new Date();
  const startsAt = zonedToUtc(date, time);
  if (startsAt <= now) return { field: "date", error: "Geçmiş bir saat seçtin." };
  const endsAt = new Date(startsAt.getTime() + duration * 60_000);
  const holdUntil = deposit ? new Date(Math.min(now.getTime() + settings.booking.depositHoldHours * 3_600_000, startsAt.getTime())) : null;

  const row = await db.transaction(async (tx) => {
    await lockArtist(tx, artistId);
    const free = await isSlotFree(tx, { artistId, date, time, durationMinutes: duration, now, staff: true });
    if (!free) return null;
    const [updated] = await tx
      .update(schema.appointments)
      .set({
        status: deposit ? "kapora_bekliyor" : "onaylandi",
        depositStatus: deposit ? "bekliyor" : "yok",
        startsAt,
        endsAt,
        priceKurus: price,
        depositKurus: deposit,
        holdUntil,
        studioNote: note,
        artistId,
        updatedAt: now,
      })
      .where(and(eq(schema.appointments.id, a.id), eq(schema.appointments.status, "talep")))
      .returning();
    return updated ?? null;
  });
  if (!row) return { field: "time", error: "Bu saat başka bir randevuyla çakışıyor." };
  await notifyQuoted(row);
  done(id);
  return { ok: true };
}

/** "12.500" ya da "12500,50" → kuruş. Boş → null. Hatalı → undefined. */
export async function confirmDeposit(id: string) {
  const { a, db } = await load(id);
  if (a.status !== "kapora_bekliyor") return;
  const [row] = await db
    .update(schema.appointments)
    .set({ status: "onaylandi", depositStatus: "odendi", holdUntil: null, updatedAt: new Date() })
    .where(and(eq(schema.appointments.id, id), eq(schema.appointments.status, "kapora_bekliyor")))
    .returning();
  if (row) await notifyDepositConfirmed(row);
  done(id);
}

/** Stüdyo iptal ederse ödenmiş kapora iade edilir. */
export async function cancelByStudio(id: string) {
  const { a, db } = await load(id);
  if (!["talep", "kapora_bekliyor", "onaylandi"].includes(a.status)) return;
  const [row] = await db
    .update(schema.appointments)
    .set({
      status: "iptal",
      depositStatus: a.depositStatus === "odendi" ? "iade" : a.depositStatus === "bekliyor" ? "yok" : a.depositStatus,
      cancelledAt: new Date(),
      cancelledBy: "studyo",
      updatedAt: new Date(),
    })
    .where(eq(schema.appointments.id, id))
    .returning();
  await releaseJewelry(a);
  if (row) await notifyCancelled(row, "studyo");
  done(id);
}

/** Geçmiş randevuyu kapat. Gelmeyen müşterinin kaporası yanar. */
export async function markOutcome(id: string, outcome: "tamamlandi" | "gelmedi") {
  const { a, db } = await load(id);
  if (a.status !== "onaylandi" || !a.startsAt || a.startsAt > new Date()) return;
  const depositStatus: Appointment["depositStatus"] = outcome === "gelmedi" && a.depositStatus === "odendi" ? "yandi" : a.depositStatus;
  await db.update(schema.appointments).set({ status: outcome, depositStatus, updatedAt: new Date() }).where(eq(schema.appointments.id, id));
  done(id);
}
