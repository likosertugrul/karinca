import "server-only";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import type { ConsentKind } from "@/lib/db/schema";

/**
 * Hesap verileri (Data Access Layer). Her fonksiyon oturumu kendisi okur:
 * dışarıdan kullanıcı id'si alınmaz, kimse başkasının verisine ulaşamaz.
 */

export async function getMyAddresses() {
  const user = await getCurrentUser();
  if (!user) return [];
  const db = await getDb();
  return db
    .select()
    .from(schema.addresses)
    .where(eq(schema.addresses.userId, user.id))
    .orderBy(desc(schema.addresses.isDefault), asc(schema.addresses.createdAt));
}

export async function getMyFavoriteProducts() {
  const user = await getCurrentUser();
  if (!user) return [];
  const db = await getDb();
  const rows = await db
    .select({ product: schema.products })
    .from(schema.favorites)
    .innerJoin(schema.products, eq(schema.favorites.productId, schema.products.id))
    .where(and(eq(schema.favorites.userId, user.id), eq(schema.products.active, true)))
    .orderBy(desc(schema.favorites.createdAt));
  return rows.map((r) => r.product);
}

/** Kullanıcının randevuları: yaklaşan/bekleyen ve geçmiş olarak ayrılmış. */
export async function getMyAppointments() {
  const all = await listMyAppointments();
  const now = Date.now();
  const active = all.filter(
    (a) => a.status === "talep" || ((a.status === "onaylandi" || a.status === "kapora_bekliyor") && a.startsAt && a.startsAt.getTime() > now)
  );
  return { active, past: all.filter((a) => !active.includes(a)) };
}

export type MyAppointment = Awaited<ReturnType<typeof listMyAppointments>>[number];

async function listMyAppointments() {
  const user = await getCurrentUser();
  if (!user) return [];
  const db = await getDb();
  return db
    .select({
      id: schema.appointments.id,
      code: schema.appointments.code,
      status: schema.appointments.status,
      startsAt: schema.appointments.startsAt,
      createdAt: schema.appointments.createdAt,
      manageToken: schema.appointments.manageToken,
      depositStatus: schema.appointments.depositStatus,
      serviceName: schema.services.name,
      artistName: schema.artists.name,
    })
    .from(schema.appointments)
    .innerJoin(schema.services, eq(schema.appointments.serviceId, schema.services.id))
    .leftJoin(schema.artists, eq(schema.appointments.artistId, schema.artists.id))
    .where(eq(schema.appointments.userId, user.id))
    .orderBy(desc(schema.appointments.createdAt));
}

/** Her onay türünün en son kaydı. Kayıt yoksa verilmemiş sayılır. */
export async function getMyConsents(): Promise<Record<ConsentKind, boolean>> {
  const result: Record<ConsentKind, boolean> = { aydinlatma: false, pazarlama_eposta: false, pazarlama_sms: false };
  const user = await getCurrentUser();
  if (!user) return result;
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.consents)
    .where(and(eq(schema.consents.userId, user.id), inArray(schema.consents.kind, ["aydinlatma", "pazarlama_eposta", "pazarlama_sms"])))
    .orderBy(asc(schema.consents.createdAt));
  for (const r of rows) result[r.kind] = r.granted;
  return result;
}
