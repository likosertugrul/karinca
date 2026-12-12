"use server";

import { and, eq, gt, inArray, sql } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { appointmentCode, manageToken } from "@/lib/booking/codes";
import { ANY_ARTIST } from "@/lib/booking/constants";
import { artistsFor, availability, getActiveArtists, isSlotFree, lockArtist } from "@/lib/booking/data";
import { notifyCancelled, notifyCreated, notifyDepositConfirmed, notifyRescheduled } from "@/lib/booking/notify";
import { manageOptions } from "@/lib/booking/policy";
import { releaseJewelry } from "@/lib/booking/stock";
import { addDays, istanbulDate, zonedToUtc } from "@/lib/booking/time";
import { getDb, schema } from "@/lib/db";
import { normalizeTrPhone } from "@/lib/phone";
import { getSettings } from "@/lib/settings";
import { isDemo } from "@/lib/demo";

/* ─────────── Müsaitlik ─────────── */

type Days = { date: string; slots: string[] }[];

/** Birden çok sanatçının boş saatlerini birleştirir ("stüdyoya bırak"). */
function mergeDays(lists: Days[]): Days {
  const map = new Map<string, Set<string>>();
  for (const list of lists) for (const d of list) map.set(d.date, new Set([...(map.get(d.date) ?? []), ...d.slots]));
  return [...map]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, slots]) => ({ date, slots: [...slots].sort() }));
}

/** Seçim (sanatçı id'si ya da ANY_ARTIST) için uygun sanatçılar */
async function candidatesFor(service: typeof schema.services.$inferSelect, artistId: string) {
  const eligible = artistsFor(service, await getActiveArtists());
  return artistId === ANY_ARTIST ? eligible : eligible.filter((a) => a.id === artistId);
}

async function activeService(serviceId: string) {
  const db = await getDb();
  const [service] = await db.select().from(schema.services).where(and(eq(schema.services.id, serviceId), eq(schema.services.active, true)));
  return service ?? null;
}

export async function getAvailability(serviceId: string, artistId: string): Promise<Days> {
  const service = await activeService(serviceId);
  if (!service || !service.durationMinutes || service.bookingMode !== "dogrudan") return [];
  const artists = await candidatesFor(service, artistId);
  const now = new Date();
  return mergeDays(await Promise.all(artists.map((a) => availability(service.durationMinutes!, a.id, now))));
}

/** Talep modunda uygun gün seçimi: sanatçının (ya da herhangi bir sanatçının) açık ve tamamen dolu olmayan günleri */
export async function getRequestDays(serviceId: string, artistId: string) {
  const service = await activeService(serviceId);
  if (!service || service.bookingMode !== "talep") return [];
  const artists = await candidatesFor(service, artistId);
  const now = new Date();
  const days = mergeDays(await Promise.all(artists.map((a) => availability(60, a.id, now))));
  return days.filter((d) => d.slots.length > 0).map((d) => d.date);
}

/* ─────────── Randevu oluşturma ─────────── */

export type BookingInput = {
  serviceId: string;
  artistId: string;
  /** Doğrudan randevu */
  date?: string;
  time?: string;
  /** Talep */
  preferredDays?: { date: string; part: "ogle" | "aksam" | "farketmez" }[];
  placement?: string;
  sizeCm?: string;
  description?: string;
  referenceImages?: string[];
  /** Ortak */
  phone?: string;
  age: number;
  guardianName?: string;
  guardianPhone?: string;
  /** Piercing: seçilen takının ölçüsü (varyant) */
  variantId?: string | null;
  note?: string;
  acceptPolicy: boolean;
};

export type BookingResult =
  | { ok: true; token: string }
  | { ok: false; error: string; field?: string; code?: "giris" | "dogrulama" | "saat_dolu" };

export async function createBooking(input: BookingInput): Promise<BookingResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, code: "giris", error: "Randevuyu tamamlamak için giriş yap." };
  if (!user.emailVerified && !isDemo()) return { ok: false, code: "dogrulama", error: "Randevu için önce e-posta adresini doğrula." };
  if (!input.acceptPolicy) return { ok: false, field: "acceptPolicy", error: "İptal koşullarını onayla." };

  const db = await getDb();
  const settings = await getSettings();
  const now = new Date();

  const [service] = await db.select().from(schema.services).where(and(eq(schema.services.id, input.serviceId), eq(schema.services.active, true)));
  if (!service) return { ok: false, error: "Bu hizmet artık sunulmuyor." };
  const anyArtist = input.artistId === ANY_ARTIST;
  const candidates = await candidatesFor(service, input.artistId);
  if (!candidates.length) return { ok: false, error: "Bu sanatçı bu hizmet için randevu almıyor." };

  // Yaş
  const age = Math.floor(Number(input.age));
  const lowest = service.guardianAllowedFromAge ?? service.minAge;
  if (!Number.isFinite(age) || age < 1 || age > 120) return { ok: false, field: "age", error: "Yaşını yaz." };
  if (age < lowest) return { ok: false, field: "age", error: `Bu işlem için en az ${lowest} yaşında olmalısın.` };
  const withGuardian = age < service.minAge;
  const guardianPhone = input.guardianPhone ? normalizeTrPhone(input.guardianPhone) : null;
  if (withGuardian) {
    if (!input.guardianName || input.guardianName.trim().length < 2) return { ok: false, field: "guardianName", error: "Velinin adını yaz." };
    if (!guardianPhone) return { ok: false, field: "guardianPhone", error: "Velinin telefonunu 05xx xxx xx xx biçiminde yaz." };
  }
  const phone = input.phone ? normalizeTrPhone(input.phone) : user.phone;
  if (input.phone && !phone) return { ok: false, field: "phone", error: "Telefonu 05xx xxx xx xx biçiminde yaz." };

  const base = {
    code: appointmentCode(),
    manageToken: manageToken(),
    userId: user.id,
    serviceId: service.id,
    anyArtist,
    customerName: user.name,
    customerEmail: user.email,
    customerPhone: phone ?? null,
    ageDeclaration: withGuardian ? ("veli_eslik" as const) : ("yetiskin" as const),
    declaredAge: age,
    guardianName: withGuardian ? input.guardianName!.trim() : null,
    guardianPhone: withGuardian ? guardianPhone : null,
    customerNote: input.note?.trim().slice(0, 1000) || null,
  };

  if (service.bookingMode === "talep") {
    const today = istanbulDate(now);
    const last = addDays(today, settings.booking.maxDaysAhead);
    const days = (input.preferredDays ?? []).filter((d) => d.date >= today && d.date <= last).slice(0, 3);
    if (!days.length) return { ok: false, field: "preferredDays", error: "En az bir uygun gün seç." };
    const description = input.description?.trim() ?? "";
    if (description.length < 10) return { ok: false, field: "description", error: "Fikrini birkaç cümleyle anlat." };
    const images = (input.referenceImages ?? []).filter((k) => k.startsWith(`ref/${user.id}/`)).slice(0, 3);

    const [row] = await db
      .insert(schema.appointments)
      .values({
        ...base,
        // Stüdyoya bırakılan talepte sanatçıyı stüdyo yanıtlarken seçer
        artistId: anyArtist ? null : candidates[0].id,
        status: "talep",
        depositStatus: "yok",
        preferredDays: days,
        placement: input.placement?.trim().slice(0, 120) || null,
        sizeCm: input.sizeCm?.trim().slice(0, 40) || null,
        description: description.slice(0, 2000),
        referenceImages: images,
      })
      .returning();
    await notifyCreated(row);
    revalidatePath("/hesabim/randevular");
    return { ok: true, token: row.manageToken };
  }

  // Doğrudan randevu
  if (!service.durationMinutes) return { ok: false, error: "Bu hizmetin süresi tanımlı değil." };
  if (!input.date || !input.time || !/^\d{4}-\d{2}-\d{2}$/.test(input.date) || !/^\d{2}:\d{2}$/.test(input.time)) {
    return { ok: false, field: "slot", error: "Gün ve saat seç." };
  }
  const startsAt = zonedToUtc(input.date, input.time);
  const endsAt = new Date(startsAt.getTime() + service.durationMinutes * 60_000);
  const deposit = service.depositRequired ? service.depositKurus : null;
  const holdUntil = service.depositRequired
    ? new Date(Math.min(now.getTime() + settings.booking.depositHoldHours * 3_600_000, startsAt.getTime()))
    : null;

  const result = await db.transaction(async (tx) => {
    // Kilitler hep aynı sırayla alınır (kilitlenme olmasın); ilk boş sanatçı randevuyu alır
    const ordered = [...candidates].sort((a, b) => a.id.localeCompare(b.id));
    for (const c of ordered) await lockArtist(tx, c.id);
    let artistId: string | null = null;
    for (const c of candidates) {
      if (await isSlotFree(tx, { artistId: c.id, date: input.date!, time: input.time!, durationMinutes: service.durationMinutes!, now })) {
        artistId = c.id;
        break;
      }
    }
    if (!artistId) return { conflict: true as const };

    let productId: string | null = null;
    let variantId: string | null = null;
    if (input.variantId) {
      // Takı stoktan ayrılır; stok yoksa ya da bu hizmete uymuyorsa randevu takısız devam etmez, kullanıcıya söylenir
      const fitting = tx
        .select({ id: schema.products.id })
        .from(schema.products)
        .where(and(eq(schema.products.active, true), inArray(schema.products.category, service.jewelryCategories)));
      const [v] = await tx
        .update(schema.productVariants)
        .set({ stock: sql`${schema.productVariants.stock} - 1` })
        .where(
          and(
            eq(schema.productVariants.id, input.variantId),
            eq(schema.productVariants.active, true),
            gt(schema.productVariants.stock, 0),
            inArray(schema.productVariants.productId, fitting)
          )
        )
        .returning({ id: schema.productVariants.id, productId: schema.productVariants.productId });
      if (!v) return { noStock: true as const };
      productId = v.productId;
      variantId = v.id;
    }

    const [row] = await tx
      .insert(schema.appointments)
      .values({
        ...base,
        status: service.depositRequired ? "kapora_bekliyor" : "onaylandi",
        depositStatus: service.depositRequired ? "bekliyor" : "yok",
        startsAt,
        endsAt,
        priceKurus: service.priceKurus,
        depositKurus: deposit,
        holdUntil,
        artistId,
        productId,
        variantId,
      })
      .returning();
    return { row };
  });

  if ("conflict" in result) return { ok: false, code: "saat_dolu", field: "slot", error: "Bu saat az önce doldu. Başka bir saat seç." };
  if ("noStock" in result) return { ok: false, field: "variantId", error: "Seçtiğin takı tükendi. Başka bir takı seç ya da takıyı stüdyoda seç." };
  if (result.row.variantId) revalidateTag("products", "max");
  await notifyCreated(result.row);
  revalidatePath("/hesabim/randevular");
  return { ok: true, token: result.row.manageToken };
}

/* ─────────── Yönetim bağlantısı: iptal ve erteleme ─────────── */

async function byToken(token: string) {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const db = await getDb();
  const [row] = await db.select().from(schema.appointments).where(eq(schema.appointments.manageToken, token));
  return row ?? null;
}

export async function cancelByToken(token: string): Promise<{ ok: boolean; error?: string }> {
  const a = await byToken(token);
  if (!a) return { ok: false, error: "Randevu bulunamadı." };
  const settings = await getSettings();
  const opts = manageOptions(a, new Date(), settings.booking.cancelWindowHours);
  if (!opts.canCancel) return { ok: false, error: "Bu randevu artık iptal edilemiyor." };
  const db = await getDb();
  const [row] = await db
    .update(schema.appointments)
    .set({ status: "iptal", depositStatus: opts.depositOnCancel, cancelledAt: new Date(), cancelledBy: "musteri", updatedAt: new Date() })
    .where(and(eq(schema.appointments.id, a.id), eq(schema.appointments.status, a.status)))
    .returning();
  if (!row) return { ok: false, error: "Randevu bu arada değişti, sayfayı yenile." };
  await releaseJewelry(a);
  await notifyCancelled(row, "musteri");
  revalidatePath(`/randevu/yonet/${token}`);
  revalidatePath("/hesabim/randevular");
  return { ok: true };
}

export async function availabilityByToken(token: string) {
  const a = await byToken(token);
  if (!a || !a.startsAt || !a.endsAt || !a.artistId) return [];
  const settings = await getSettings();
  if (!manageOptions(a, new Date(), settings.booking.cancelWindowHours).canReschedule) return [];
  const duration = Math.round((a.endsAt.getTime() - a.startsAt.getTime()) / 60_000);
  // Kendi saati dolu sayılmasın diye randevunun kendisi hariç tutulur
  return availability(duration, a.artistId, new Date(), a.id);
}

export async function rescheduleByToken(token: string, date: string, time: string): Promise<{ ok: boolean; error?: string }> {
  const a = await byToken(token);
  if (!a || !a.startsAt || !a.endsAt || !a.artistId) return { ok: false, error: "Randevu bulunamadı." };
  const artistId = a.artistId;
  const settings = await getSettings();
  const now = new Date();
  if (!manageOptions(a, now, settings.booking.cancelWindowHours).canReschedule) {
    return { ok: false, error: `Randevuya ${settings.booking.cancelWindowHours} saatten az kaldığı için online ertelenemiyor. Stüdyoya yaz.` };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return { ok: false, error: "Gün ve saat seç." };
  const duration = a.endsAt.getTime() - a.startsAt.getTime();
  const startsAt = zonedToUtc(date, time);
  const db = await getDb();
  const result = await db.transaction(async (tx) => {
    await lockArtist(tx, artistId);
    const free = await isSlotFree(tx, { artistId, date, time, durationMinutes: duration / 60_000, now, excludeId: a.id });
    if (!free) return null;
    const [row] = await tx
      .update(schema.appointments)
      .set({ startsAt, endsAt: new Date(startsAt.getTime() + duration), reminderSentAt: null, updatedAt: now })
      .where(eq(schema.appointments.id, a.id))
      .returning();
    return row;
  });
  if (!result) return { ok: false, error: "Bu saat az önce doldu. Başka bir saat seç." };
  await notifyRescheduled(result);
  revalidatePath(`/randevu/yonet/${token}`);
  revalidatePath("/hesabim/randevular");
  return { ok: true };
}

/* ─────────── Kapora ödemesi (demo) ─────────── */

/**
 * Demo: ödeme alınmadan kapora ödenmiş sayılır.
 * TODO(faz4): ödeme sağlayıcısının geri dönüşü (callback) doğrulanınca aynı güncelleme yapılacak.
 */
export async function payDepositDemo(token: string): Promise<{ ok: boolean; error?: string }> {
  if (!isDemo()) return { ok: false, error: "Online kapora ödemesi henüz açılmadı." };
  const a = await byToken(token);
  if (!a || a.status !== "kapora_bekliyor") return { ok: false, error: "Bu randevu için bekleyen kapora yok." };
  const db = await getDb();
  const [row] = await db
    .update(schema.appointments)
    .set({ status: "onaylandi", depositStatus: "odendi", holdUntil: null, updatedAt: new Date() })
    .where(and(eq(schema.appointments.id, a.id), eq(schema.appointments.status, "kapora_bekliyor")))
    .returning();
  if (!row) return { ok: false, error: "Randevu bu arada değişti, sayfayı yenile." };
  await notifyDepositConfirmed(row);
  revalidatePath(`/randevu/yonet/${token}`);
  revalidatePath("/hesabim/randevular");
  revalidatePath("/panel");
  return { ok: true };
}
