import "server-only";
import { and, asc, count, eq, gt, inArray, isNull, notInArray } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { toShopProduct } from "@/lib/shop/types";

/** Yönetim ekranları için okumalar. Önbelleksiz: panel her zaman güncel veriyi görür. Çağıran requireAdmin yapmış olmalı. */

export async function adminProducts() {
  const db = await getDb();
  const [rows, variants] = await Promise.all([
    db.select().from(schema.products).orderBy(asc(schema.products.sortOrder), asc(schema.products.name)),
    db.select().from(schema.productVariants).orderBy(asc(schema.productVariants.sortOrder)),
  ]);
  return rows.map((p) => toShopProduct(p, variants.filter((v) => v.productId === p.id)));
}

export async function adminProduct(id: string) {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const db = await getDb();
  const [p] = await db.select().from(schema.products).where(eq(schema.products.id, id));
  if (!p) return null;
  const variants = await db
    .select()
    .from(schema.productVariants)
    .where(eq(schema.productVariants.productId, id))
    .orderBy(asc(schema.productVariants.sortOrder));
  return { product: p, variants };
}

const LIVE = ["talep", "kapora_bekliyor", "onaylandi"] as const;

export async function adminArtists(now: Date) {
  const db = await getDb();
  const rows = await db
    .select({ artist: schema.artists, email: schema.users.email })
    .from(schema.artists)
    .leftJoin(schema.users, eq(schema.users.id, schema.artists.userId))
    .orderBy(asc(schema.artists.sortOrder), asc(schema.artists.name));
  const upcoming = await db
    .select({ artistId: schema.appointments.artistId, n: count() })
    .from(schema.appointments)
    .where(and(inArray(schema.appointments.status, [...LIVE]), gt(schema.appointments.startsAt, now)))
    .groupBy(schema.appointments.artistId);
  const custom = await db.selectDistinct({ artistId: schema.artistHours.artistId }).from(schema.artistHours);
  return rows.map((r) => ({
    ...r.artist,
    email: r.email,
    upcoming: upcoming.find((u) => u.artistId === r.artist.id)?.n ?? 0,
    customHours: custom.some((c) => c.artistId === r.artist.id),
  }));
}

export async function adminArtist(id: string, now: Date) {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const db = await getDb();
  const [row] = await db
    .select({ artist: schema.artists, email: schema.users.email })
    .from(schema.artists)
    .leftJoin(schema.users, eq(schema.users.id, schema.artists.userId))
    .where(eq(schema.artists.id, id));
  if (!row) return null;
  const [hours, off, [{ n: total }]] = await Promise.all([
    db.select().from(schema.artistHours).where(eq(schema.artistHours.artistId, id)),
    timeOffList(id, now),
    db.select({ n: count() }).from(schema.appointments).where(eq(schema.appointments.artistId, id)),
  ]);
  return { ...row.artist, email: row.email, hours, timeOff: off, appointmentCount: total };
}

/** Bitmemiş izinler. artistId null → stüdyonun kapalı günleri. */
export async function timeOffList(artistId: string | null, now: Date) {
  const db = await getDb();
  return db
    .select()
    .from(schema.timeOff)
    .where(and(artistId ? eq(schema.timeOff.artistId, artistId) : isNull(schema.timeOff.artistId), gt(schema.timeOff.endsAt, now)))
    .orderBy(asc(schema.timeOff.startsAt));
}

/** Sanatçı hesabı bağlanabilecek kullanıcılar: henüz başka sanatçıya bağlı olmayanlar. */
export async function linkedUserIds(exceptArtistId?: string) {
  const db = await getDb();
  const rows = await db
    .select({ userId: schema.artists.userId })
    .from(schema.artists)
    .where(exceptArtistId ? notInArray(schema.artists.id, [exceptArtistId]) : undefined);
  return rows.map((r) => r.userId).filter(Boolean) as string[];
}
