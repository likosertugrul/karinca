"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getDb, schema } from "@/lib/db";
import { requireAdmin } from "@/lib/panel/auth";
import { parseInt0, parseLira, readWeek, text, type ActionState } from "@/lib/panel/form";
import { getSettings } from "@/lib/settings";
import type { SiteSettings } from "@/lib/settings/defaults";

/** Stüdyo ayarları. Her bölüm settings tablosunda bir satır; getSettings varsayılanların üstüne yazar. */

async function save<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
  const db = await getDb();
  await db
    .insert(schema.settings)
    .values({ key, value, updatedAt: new Date() })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedAt: new Date() } });
  updateTag("settings");
  revalidatePath("/panel/studyo");
}

export async function saveHours(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const r = readWeek(form);
  if ("error" in r) return r.error;
  if (r.week.every((d) => d === null)) return { error: "En az bir gün açık olmalı." };
  await save("hours", r.week as SiteSettings["hours"]);
  return { ok: true, message: "Saatler kaydedildi. Sitede ve randevu takviminde hemen geçerli." };
}

export async function saveBooking(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const cur = (await getSettings()).booking;
  const n = (k: string, min: number, max: number, label: string) => {
    const v = parseInt0(form.get(k), min, max);
    if (v === undefined || v === null) throw { field: k, error: `${label} ${min}–${max} arası olmalı.` };
    return v;
  };
  try {
    const iban = text(form.get("iban"), 40).replace(/\s+/g, "").toUpperCase();
    if (iban && !/^TR\d{24}$/.test(iban)) return { field: "iban", error: "IBAN TR ile başlayan 26 karakter olmalı." };
    await save("booking", {
      ...cur,
      cancelWindowHours: n("cancelWindowHours", 0, 336, "İptal süresi"),
      bufferMinutes: n("bufferMinutes", 0, 120, "Ara"),
      slotStepMinutes: n("slotStepMinutes", 10, 120, "Saat aralığı"),
      minNoticeHours: n("minNoticeHours", 0, 168, "En erken"),
      maxDaysAhead: n("maxDaysAhead", 7, 365, "En ileri"),
      depositHoldHours: n("depositHoldHours", 1, 168, "Kapora süresi"),
      reminderHoursBefore: n("reminderHoursBefore", 1, 168, "Hatırlatma"),
      iban: iban || null,
      ibanHolder: text(form.get("ibanHolder"), 80) || null,
    });
  } catch (e) {
    return e as ActionState;
  }
  return { ok: true, message: "Randevu kuralları kaydedildi." };
}

export async function saveShop(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const shipping = parseLira(form.get("shipping"));
  const free = parseLira(form.get("freeOver"));
  if (shipping === undefined || shipping === null) return { field: "shipping", error: "Kargo ücretini TL olarak yaz (ücretsizse 0)." };
  if (free === undefined) return { field: "freeOver", error: "Eşiği TL olarak yaz ya da boş bırak." };
  await save("shop", { shippingKurus: shipping, freeShippingOverKurus: free, pickupEnabled: form.get("pickup") === "on" });
  updateTag("products");
  return { ok: true, message: "Mağaza ayarları kaydedildi." };
}

export async function saveStudio(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const cur = (await getSettings()).studio;
  const addressLine = text(form.get("addressLine"), 160);
  if (addressLine.length < 5) return { field: "addressLine", error: "Adresi yaz." };
  const email = text(form.get("email"), 160);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { field: "email", error: "E-postayı kontrol et." };
  await save("studio", {
    ...cur,
    addressLine,
    district: text(form.get("district"), 60) || cur.district,
    city: text(form.get("city"), 60) || cur.city,
    phone: text(form.get("phone"), 30) || null,
    email: email || null,
  });
  return { ok: true, message: "Stüdyo bilgileri kaydedildi." };
}

/** GEÇİCİ demo ayarlarını açar/kapatır (Stüdyo sekmesinin altı): kayıt olan herkes yönetici, girişsiz panel. */
export async function setDemoFeature(key: "openAdminSignup" | "openPanel", on: boolean): Promise<ActionState> {
  await requireAdmin();
  if (key !== "openAdminSignup" && key !== "openPanel") return { error: "Bilinmeyen ayar." };
  const cur = (await getSettings()).features;
  await save("features", { ...cur, [key]: on });
  revalidatePath("/panel", "layout");
  return { ok: true };
}
