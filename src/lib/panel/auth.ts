import "server-only";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getCurrentUser, requireUser, type SessionUser } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { openPanelActive } from "@/lib/demo";
import { getSettings } from "@/lib/settings";

/** GEÇİCİ (demo, girişsiz panel): oturumu olmayan ziyaretçi bu kimlikle yönetici sayılır. */
const GUEST: SessionUser = { id: "misafir", name: "Misafir", email: "", emailVerified: false, image: null, role: "admin", phone: null };

/**
 * Panel erişimi: yönetici her şeyi, sanatçı yalnızca kendi randevularını görür.
 * Sanatçı, artists.user_id ile hesabına bağlanır.
 */
export async function requireStaff(returnTo = "/panel") {
  const current = await getCurrentUser();
  const isStaff = current?.role === "admin" || current?.role === "artist";
  if (!isStaff && openPanelActive((await getSettings()).features)) {
    return { user: GUEST, isAdmin: true, artistIds: [] as string[] };
  }
  const user = current ?? (await requireUser(returnTo));
  // Yetkisi olmayana panelin varlığını da göstermiyoruz
  if (user.role !== "admin" && user.role !== "artist") notFound();
  const db = await getDb();
  const own = await db.select({ id: schema.artists.id }).from(schema.artists).where(eq(schema.artists.userId, user.id));
  return { user, isAdmin: user.role === "admin", artistIds: own.map((a) => a.id) };
}

export type Staff = Awaited<ReturnType<typeof requireStaff>>;

/** Sanatçısız (stüdyoya bırakılmış) talepleri tüm personel görür. */
export function canAccess(staff: Staff, artistId: string | null) {
  return staff.isAdmin || artistId === null || staff.artistIds.includes(artistId);
}

/** Mağaza, sanatçı ve stüdyo ayarları yalnızca yöneticiye açık. */
export async function requireAdmin(returnTo = "/panel") {
  const staff = await requireStaff(returnTo);
  if (!staff.isAdmin) notFound();
  return staff;
}
