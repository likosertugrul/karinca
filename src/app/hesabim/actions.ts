"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { LEGAL_VERSIONS } from "@/lib/legal/versions";
import { normalizeTrPhone } from "@/lib/phone";

/**
 * Hesap işlemleri. Her action oturumu yeniden okur (istemciye güvenilmez),
 * yalnızca oturumdaki kullanıcının satırlarına dokunur.
 */

async function requireUserId() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Oturum yok");
  return user.id;
}

/* ─────────── Onaylar (KVKK / İYS) ─────────── */

export async function recordSignupConsents(input: { email: boolean; sms: boolean }) {
  const userId = await requireUserId();
  const db = await getDb();
  await db.insert(schema.consents).values([
    { userId, kind: "pazarlama_eposta", granted: input.email, textVersion: LEGAL_VERSIONS.acikRiza, source: "kayit" },
    { userId, kind: "pazarlama_sms", granted: input.sms, textVersion: LEGAL_VERSIONS.acikRiza, source: "kayit" },
  ]);
}

export async function setMarketingConsent(kind: "pazarlama_eposta" | "pazarlama_sms", granted: boolean) {
  const userId = await requireUserId();
  const db = await getDb();
  await db.insert(schema.consents).values({
    userId,
    kind,
    granted,
    textVersion: LEGAL_VERSIONS.acikRiza,
    source: "hesabim",
  });
  revalidatePath("/hesabim");
}

/* ─────────── Adresler ─────────── */

export type AddressFormState = {
  ok?: boolean;
  errors?: Partial<Record<"title" | "fullName" | "phone" | "city" | "district" | "line" | "postalCode", string>>;
  message?: string;
};

export async function saveAddress(_prev: AddressFormState, form: FormData): Promise<AddressFormState> {
  const userId = await requireUserId();
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const id = get("id") || null;
  const data = {
    title: get("title") || "Ev",
    fullName: get("fullName"),
    phone: normalizeTrPhone(get("phone")),
    city: get("city"),
    district: get("district"),
    line: get("line"),
    postalCode: get("postalCode") || null,
    isDefault: form.get("isDefault") === "on",
  };

  const errors: AddressFormState["errors"] = {};
  if (data.fullName.length < 2) errors.fullName = "Teslim alacak kişinin adını yaz.";
  if (!data.phone) errors.phone = "Telefonu 05xx xxx xx xx biçiminde yaz.";
  if (!data.city) errors.city = "İli yaz.";
  if (!data.district) errors.district = "İlçeyi yaz.";
  if (data.line.length < 10) errors.line = "Mahalle, sokak, bina ve daire numarasını yaz.";
  if (data.postalCode && !/^\d{5}$/.test(data.postalCode)) errors.postalCode = "Posta kodu 5 haneli olmalı.";
  if (Object.keys(errors).length) return { errors };

  const db = await getDb();
  const existing = await db.select({ id: schema.addresses.id }).from(schema.addresses).where(eq(schema.addresses.userId, userId));
  // İlk adres her zaman varsayılan
  const isDefault = data.isDefault || existing.length === 0 || (existing.length === 1 && existing[0].id === id);
  const values = { ...data, phone: data.phone!, isDefault };

  let savedId = id;
  if (id) {
    const updated = await db
      .update(schema.addresses)
      .set(values)
      .where(and(eq(schema.addresses.id, id), eq(schema.addresses.userId, userId)))
      .returning({ id: schema.addresses.id });
    if (!updated.length) return { message: "Adres bulunamadı." };
  } else {
    const [row] = await db.insert(schema.addresses).values({ ...values, userId }).returning({ id: schema.addresses.id });
    savedId = row.id;
  }
  if (isDefault && savedId) {
    await db
      .update(schema.addresses)
      .set({ isDefault: false })
      .where(and(eq(schema.addresses.userId, userId), ne(schema.addresses.id, savedId)));
  }
  revalidatePath("/hesabim/adresler");
  return { ok: true };
}

export async function deleteAddress(id: string) {
  const userId = await requireUserId();
  const db = await getDb();
  const [removed] = await db
    .delete(schema.addresses)
    .where(and(eq(schema.addresses.id, id), eq(schema.addresses.userId, userId)))
    .returning({ isDefault: schema.addresses.isDefault });
  // Varsayılan silindiyse kalan ilk adres varsayılan olur
  if (removed?.isDefault) {
    const [next] = await db.select({ id: schema.addresses.id }).from(schema.addresses).where(eq(schema.addresses.userId, userId)).limit(1);
    if (next) await db.update(schema.addresses).set({ isDefault: true }).where(eq(schema.addresses.id, next.id));
  }
  revalidatePath("/hesabim/adresler");
}

/* ─────────── Favoriler ─────────── */

/** Oturum yoksa boş liste (ürün kartları giriş yapılmamış haliyle görünür). */
export async function getMyFavoriteIds(): Promise<string[]> {
  const user = await getCurrentUser();
  if (!user) return [];
  const db = await getDb();
  const rows = await db.select({ id: schema.favorites.productId }).from(schema.favorites).where(eq(schema.favorites.userId, user.id));
  return rows.map((r) => r.id);
}

export async function toggleFavorite(productId: string, on: boolean): Promise<{ ok: boolean }> {
  const userId = await requireUserId();
  const db = await getDb();
  try {
    if (on) await db.insert(schema.favorites).values({ userId, productId }).onConflictDoNothing();
    else await db.delete(schema.favorites).where(and(eq(schema.favorites.userId, userId), eq(schema.favorites.productId, productId)));
  } catch {
    // Ürün DB'de yoksa (yer tutucu ürünler) favoriye eklenemez
    return { ok: false };
  }
  revalidatePath("/hesabim/favoriler");
  return { ok: true };
}
