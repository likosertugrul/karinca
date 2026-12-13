"use server";

import { and, count, eq, inArray } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getDb, schema } from "@/lib/db";
import { productCategory, type ProductCategory } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/panel/auth";
import { parseInt0, parseLira, slugify, text, type ActionState } from "@/lib/panel/form";
import { checkYouTubeVideo, parseYouTubeId } from "@/lib/youtube";

/** Mağaza yönetimi. Her işlem yöneticiyi yeniden kontrol eder ve vitrinin önbelleğini tazeler. */

function refreshShop(id?: string) {
  updateTag("products");
  revalidatePath("/panel/magaza");
  if (id) revalidatePath(`/panel/magaza/${id}`);
}

function optionNamesFrom(v: FormDataEntryValue | null) {
  return text(v, 200)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);
}

async function uniqueSlug(base: string, exceptId?: string) {
  const db = await getDb();
  const root = base || "urun";
  for (let i = 0; i < 50; i++) {
    const slug = i ? `${root}-${i + 1}` : root;
    const [hit] = await db.select({ id: schema.products.id }).from(schema.products).where(eq(schema.products.slug, slug));
    if (!hit || hit.id === exceptId) return slug;
  }
  return `${root}-${Date.now().toString(36)}`;
}

type ProductData = {
  name: string;
  category: ProductCategory;
  material: string | null;
  description: string | null;
  priceKurus: number | null;
  youtubeId: string | null;
  youtubeTitle: string | null;
};

/** Video alanı: boş = video yok. Bağlantı YouTube'da doğrulanır, başlığı da oradan alınır. */
async function videoFields(form: FormData): Promise<{ error: ActionState } | { data: Pick<ProductData, "youtubeId" | "youtubeTitle"> }> {
  const raw = text(form.get("video"), 300);
  if (!raw) return { data: { youtubeId: null, youtubeTitle: null } };
  const id = parseYouTubeId(raw);
  if (!id) return { error: { field: "video", error: "Bu bir YouTube video bağlantısı değil. Videonun adresini kopyalayıp yapıştır." } };
  const check = await checkYouTubeVideo(id);
  if (check === "yok") return { error: { field: "video", error: "Bu video bulunamadı. Silinmiş ya da gizli olabilir." } };
  if (check === "kapali") return { error: { field: "video", error: "Bu videonun başka sitelerde oynatılması kapalı. YouTube Studio'dan \"Yerleştirmeye izin ver\"i aç." } };
  return { data: { youtubeId: id, youtubeTitle: check?.title || null } };
}

async function productFields(form: FormData): Promise<{ error: ActionState } | { data: ProductData }> {
  const name = text(form.get("name"), 120);
  const category = String(form.get("category")) as ProductCategory;
  const price = parseLira(form.get("price"));
  if (name.length < 2) return { error: { field: "name", error: "Ürün adını yaz." } };
  if (!productCategory.enumValues.includes(category)) return { error: { field: "category", error: "Kategori seç." } };
  if (price === undefined) return { error: { field: "price", error: "Fiyatı TL olarak yaz (ör. 180 ya da 49,90)." } };
  const video = await videoFields(form);
  if ("error" in video) return video;
  return {
    data: {
      ...video.data,
      name,
      category,
      material: text(form.get("material"), 80) || null,
      description: text(form.get("description"), 2000) || null,
      priceKurus: price,
    },
  };
}

export async function createProduct(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const f = await productFields(form);
  if ("error" in f) return f.error;
  const db = await getDb();
  const optionNames = optionNamesFrom(form.get("optionNames"));
  const stock = parseInt0(form.get("stock"), 0, 9999);
  if (stock === undefined) return { field: "stock", error: "Stok 0 ile 9999 arası bir sayı olmalı." };
  const [{ n }] = await db.select({ n: count() }).from(schema.products);
  const [row] = await db
    .insert(schema.products)
    .values({ ...f.data, optionNames, slug: await uniqueSlug(slugify(f.data.name)), sortOrder: n, active: false })
    .returning({ id: schema.products.id });
  // Seçeneksiz ürün tek varyantla satılır
  if (optionNames.length === 0) {
    await db.insert(schema.productVariants).values({ productId: row.id, options: {}, stock: stock ?? 0 });
  }
  refreshShop();
  redirect(`/panel/magaza/${row.id}?yeni=1`);
}

export async function updateProduct(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = String(form.get("id"));
  const f = await productFields(form);
  if ("error" in f) return f.error;
  const db = await getDb();
  const set: Partial<typeof schema.products.$inferInsert> = { ...f.data };
  // Seçenek adları yalnızca henüz varyant yokken değişir (varyantlar bu adlarla kayıtlı)
  if (form.has("optionNames")) {
    const [{ n }] = await db.select({ n: count() }).from(schema.productVariants).where(eq(schema.productVariants.productId, id));
    if (n === 0) set.optionNames = optionNamesFrom(form.get("optionNames"));
  }
  await db.update(schema.products).set(set).where(eq(schema.products.id, id));
  refreshShop(id);
  return { ok: true, message: "Kaydedildi." };
}

export async function setProductActive(id: string, active: boolean) {
  await requireAdmin();
  const db = await getDb();
  await db.update(schema.products).set({ active }).where(eq(schema.products.id, id));
  refreshShop(id);
}

/** Ürünü siler. Varyantı bir randevuda ayrılmışsa silinmez, satıştan kaldırılır. */
export async function deleteProduct(id: string): Promise<ActionState> {
  await requireAdmin();
  const db = await getDb();
  const variantIds = (await db.select({ id: schema.productVariants.id }).from(schema.productVariants).where(eq(schema.productVariants.productId, id))).map((v) => v.id);
  if (variantIds.length) {
    const [{ n }] = await db
      .select({ n: count() })
      .from(schema.appointments)
      .where(and(inArray(schema.appointments.variantId, variantIds), inArray(schema.appointments.status, ["talep", "kapora_bekliyor", "onaylandi"])));
    if (n > 0) {
      await db.update(schema.products).set({ active: false }).where(eq(schema.products.id, id));
      refreshShop(id);
      return { error: `Bu ürün ${n} randevuda ayrılmış. Silmek yerine satıştan kaldırdım.` };
    }
  }
  await db.delete(schema.products).where(eq(schema.products.id, id));
  refreshShop();
  return { ok: true };
}

export async function addVariant(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const productId = String(form.get("productId"));
  const db = await getDb();
  const [p] = await db.select().from(schema.products).where(eq(schema.products.id, productId));
  if (!p) return { error: "Ürün bulunamadı." };
  const options: Record<string, string> = {};
  for (const [i, name] of p.optionNames.entries()) {
    const v = text(form.get(`opt-${i}`), 40);
    if (!v) return { field: `opt-${i}`, error: `${name} yaz.` };
    options[name] = v;
  }
  const price = parseLira(form.get("price"));
  const stock = parseInt0(form.get("stock"), 0, 9999);
  if (price === undefined) return { field: "price", error: "Fiyatı TL olarak yaz ya da boş bırak." };
  if (stock === undefined) return { field: "stock", error: "Stok 0 ile 9999 arası olmalı." };
  const existing = await db.select().from(schema.productVariants).where(eq(schema.productVariants.productId, productId));
  const same = (v: (typeof existing)[number]) => p.optionNames.every((n) => v.options[n]?.toLowerCase() === options[n].toLowerCase());
  if (existing.some(same)) return { error: "Bu seçenek kombinasyonu zaten var." };
  await db.insert(schema.productVariants).values({ productId, options, priceKurus: price, stock: stock ?? 0, sortOrder: existing.length });
  refreshShop(productId);
  return { ok: true, message: "Seçenek eklendi." };
}

export async function updateVariant(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = String(form.get("id"));
  const price = parseLira(form.get("price"));
  const stock = parseInt0(form.get("stock"), 0, 9999);
  if (price === undefined) return { field: "price", error: "Fiyat geçersiz." };
  if (stock === undefined || stock === null) return { field: "stock", error: "Stok 0–9999." };
  const db = await getDb();
  const [v] = await db
    .update(schema.productVariants)
    .set({ priceKurus: price, stock, active: form.get("active") === "on" })
    .where(eq(schema.productVariants.id, id))
    .returning({ productId: schema.productVariants.productId });
  if (!v) return { error: "Seçenek bulunamadı." };
  refreshShop(v.productId);
  return { ok: true, message: "Kaydedildi." };
}

export async function deleteVariant(id: string) {
  await requireAdmin();
  const db = await getDb();
  const [v] = await db.delete(schema.productVariants).where(eq(schema.productVariants.id, id)).returning({ productId: schema.productVariants.productId });
  if (v) refreshShop(v.productId);
}
