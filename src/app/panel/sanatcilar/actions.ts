"use server";

import { count, eq, inArray } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getDb, schema } from "@/lib/db";
import { serviceKind } from "@/lib/db/schema";
import { zonedToUtc } from "@/lib/booking/time";
import { requireAdmin } from "@/lib/panel/auth";
import { readWeek, slugify, text, type ActionState } from "@/lib/panel/form";

/** Sanatçı yönetimi. Randevu sayfasındaki sanatçı listesi "artists" etiketiyle önbellekte. */

function refreshArtists(id?: string) {
  updateTag("artists");
  revalidatePath("/panel/sanatcilar");
  if (id) revalidatePath(`/panel/sanatcilar/${id}`);
}

type Kind = (typeof serviceKind.enumValues)[number];

async function readArtist(form: FormData, exceptId?: string): Promise<{ error: ActionState } | { data: { name: string; bio: string | null; serviceKinds: Kind[]; userId: string | null } }> {
  const name = text(form.get("name"), 80);
  if (name.length < 2) return { error: { field: "name", error: "Sanatçının adını yaz." } };
  const kinds = form.getAll("kinds").map(String).filter((k): k is Kind => serviceKind.enumValues.includes(k as Kind));
  if (!kinds.length) return { error: { field: "kinds", error: "En az bir hizmet seç." } };
  const email = text(form.get("email"), 160).toLowerCase();
  let userId: string | null = null;
  if (email) {
    const db = await getDb();
    const [u] = await db.select({ id: schema.users.id, role: schema.users.role }).from(schema.users).where(eq(schema.users.email, email));
    if (!u) return { error: { field: "email", error: "Bu e-postayla bir site hesabı yok. Sanatçı önce siteye üye olmalı." } };
    const [other] = await db.select({ id: schema.artists.id }).from(schema.artists).where(eq(schema.artists.userId, u.id));
    if (other && other.id !== exceptId) return { error: { field: "email", error: "Bu hesap başka bir sanatçıya bağlı." } };
    userId = u.id;
    // Panelde kendi randevularını görebilsin (yöneticiyse rolü değişmez)
    if (u.role === "customer") await db.update(schema.users).set({ role: "artist" }).where(eq(schema.users.id, u.id));
  }
  return { data: { name, bio: text(form.get("bio"), 600) || null, serviceKinds: kinds, userId } };
}

export async function createArtist(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const f = await readArtist(form);
  if ("error" in f) return f.error;
  const db = await getDb();
  let slug = slugify(f.data.name) || "sanatci";
  const [hit] = await db.select({ id: schema.artists.id }).from(schema.artists).where(eq(schema.artists.slug, slug));
  if (hit) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  const [{ n }] = await db.select({ n: count() }).from(schema.artists);
  const [row] = await db.insert(schema.artists).values({ ...f.data, slug, sortOrder: n }).returning({ id: schema.artists.id });
  refreshArtists();
  redirect(`/panel/sanatcilar/${row.id}?yeni=1`);
}

export async function updateArtist(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = String(form.get("id"));
  const f = await readArtist(form, id);
  if ("error" in f) return f.error;
  const db = await getDb();
  await db.update(schema.artists).set(f.data).where(eq(schema.artists.id, id));
  refreshArtists(id);
  return { ok: true, message: "Kaydedildi." };
}

export async function setArtistActive(id: string, active: boolean): Promise<ActionState> {
  await requireAdmin();
  const db = await getDb();
  if (!active) {
    const [{ n }] = await db.select({ n: count() }).from(schema.artists).where(eq(schema.artists.active, true));
    if (n <= 1) return { error: "Son aktif sanatçıyı çıkaramazsın: randevu alınamaz olur." };
  }
  await db.update(schema.artists).set({ active }).where(eq(schema.artists.id, id));
  refreshArtists(id);
  return { ok: true };
}

/** Hiç randevusu olmayan sanatçı silinir. Randevusu olan yalnızca pasif yapılabilir (geçmiş kayıtlar bozulmasın). */
export async function deleteArtist(id: string): Promise<ActionState> {
  await requireAdmin();
  const db = await getDb();
  const [{ n }] = await db.select({ n: count() }).from(schema.appointments).where(eq(schema.appointments.artistId, id));
  if (n > 0) return { error: "Bu sanatçının randevu kaydı var. Silmek yerine pasif yap." };
  const [{ n: activeCount }] = await db.select({ n: count() }).from(schema.artists).where(eq(schema.artists.active, true));
  const [me] = await db.select({ active: schema.artists.active }).from(schema.artists).where(eq(schema.artists.id, id));
  if (me?.active && activeCount <= 1) return { error: "Son aktif sanatçıyı silemezsin." };
  await db.delete(schema.artists).where(eq(schema.artists.id, id));
  refreshArtists();
  redirect("/panel/sanatcilar");
}

export async function saveArtistHours(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = String(form.get("id"));
  const db = await getDb();
  if (form.get("mode") === "studyo") {
    await db.delete(schema.artistHours).where(eq(schema.artistHours.artistId, id));
  } else {
    const r = readWeek(form);
    if ("error" in r) return r.error;
    await db.transaction(async (tx) => {
      await tx.delete(schema.artistHours).where(eq(schema.artistHours.artistId, id));
      await tx.insert(schema.artistHours).values(r.week.map((h, weekday) => ({ artistId: id, weekday, open: h?.open ?? null, close: h?.close ?? null })));
    });
  }
  refreshArtists(id);
  return { ok: true, message: "Saatler kaydedildi." };
}

/** İzin / kapalı gün ekler. artistId boşsa tüm stüdyo kapalı. Tarihler İstanbul saatiyle, bitiş günü dahil. */
export async function addTimeOff(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const artistId = text(form.get("artistId"), 40) || null;
  const from = text(form.get("from"), 10);
  const to = text(form.get("to"), 10) || from;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from)) return { field: "from", error: "Başlangıç gününü seç." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(to) || to < from) return { field: "to", error: "Bitiş günü başlangıçtan önce olamaz." };
  const startsAt = zonedToUtc(from, "00:00");
  const endsAt = new Date(zonedToUtc(to, "00:00").getTime() + 24 * 3_600_000);
  const db = await getDb();
  await db.insert(schema.timeOff).values({ artistId, startsAt, endsAt, reason: text(form.get("reason"), 120) || null });
  if (artistId) refreshArtists(artistId);
  revalidatePath("/panel/studyo");
  return { ok: true, message: "Eklendi." };
}

export async function deleteTimeOff(id: string) {
  await requireAdmin();
  const db = await getDb();
  const [row] = await db.delete(schema.timeOff).where(eq(schema.timeOff.id, id)).returning({ artistId: schema.timeOff.artistId });
  if (row?.artistId) refreshArtists(row.artistId);
  revalidatePath("/panel/studyo");
}

export async function moveArtist(id: string, dir: -1 | 1) {
  await requireAdmin();
  const db = await getDb();
  const all = await db.select({ id: schema.artists.id }).from(schema.artists).orderBy(schema.artists.sortOrder, schema.artists.name);
  const i = all.findIndex((a) => a.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= all.length) return;
  [all[i], all[j]] = [all[j], all[i]];
  await db.transaction(async (tx) => {
    for (const [k, a] of all.entries()) await tx.update(schema.artists).set({ sortOrder: k }).where(inArray(schema.artists.id, [a.id]));
  });
  refreshArtists();
}
