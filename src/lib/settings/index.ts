import "server-only";
import { asc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { getDb, schema } from "@/lib/db";
import type { Service } from "@/lib/db/schema";
import { DEFAULT_PRODUCTS, DEFAULT_VARIANTS } from "./default-products";
import { toShopProduct, type ShopProduct } from "@/lib/shop/types";
import { DEFAULT_SERVICES } from "./default-services";
import { DEFAULT_SETTINGS, type SiteSettings } from "./defaults";

/**
 * Varsayılanların üstüne DB'deki satırları yazar. Her anahtar (studio, hours…) bir satır.
 * Önbellekte tutulur. Panelden ayar değişince revalidateTag("settings") çağrılmalı.
 * DB'ye ulaşılamazsa varsayılanlarla devam eder ve uyarı basar.
 */
export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");
  try {
    const db = await getDb();
    const rows = await db.select().from(schema.settings);
    const merged: Record<string, unknown> = { ...DEFAULT_SETTINGS };
    for (const row of rows) {
      const base = merged[row.key];
      const isPlainObject = (v: unknown) => !!v && typeof v === "object" && !Array.isArray(v);
      merged[row.key] = isPlainObject(base) && isPlainObject(row.value)
        ? { ...(base as object), ...(row.value as object) }
        : row.value;
    }
    return merged as SiteSettings;
  } catch (err) {
    console.warn("[settings] DB okunamadı, varsayılanlar kullanılıyor:", dbError(err));
    return DEFAULT_SETTINGS;
  }
}

/** Aktif hizmetler, sıralı. Panelden hizmet değişince revalidateTag("services"). */
export async function getActiveServices(): Promise<Service[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("services");
  try {
    const db = await getDb();
    return await db
      .select()
      .from(schema.services)
      .where(eq(schema.services.active, true))
      .orderBy(asc(schema.services.sortOrder));
  } catch (err) {
    console.warn("[services] DB okunamadı, varsayılan hizmetler kullanılıyor:", dbError(err));
    return DEFAULT_SERVICES.map((s, i) => ({
      id: `varsayilan-${i}`,
      note: null,
      durationMinutes: null,
      priceKurus: null,
      depositRequired: false,
      depositKurus: null,
      minAge: 18,
      guardianAllowedFromAge: null,
      jewelryIncluded: false,
      bookingMode: "dogrudan" as const,
      jewelryCategories: [],
      active: true,
      sortOrder: i,
      createdAt: new Date(0),
      ...s,
    }));
  }
}

/** Aktif takılar ve varyantları, sıralı. Panelden ürün/stok değişince revalidateTag("products"). */
export async function getActiveProducts(): Promise<ShopProduct[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  try {
    const db = await getDb();
    const [rows, variants] = await Promise.all([
      db.select().from(schema.products).where(eq(schema.products.active, true)).orderBy(asc(schema.products.sortOrder)),
      db.select().from(schema.productVariants),
    ]);
    return rows.map((p) => toShopProduct(p, variants.filter((v) => v.productId === p.id)));
  } catch (err) {
    console.warn("[products] DB okunamadı, varsayılan ürünler kullanılıyor:", dbError(err));
    return DEFAULT_PRODUCTS.map((p, i) => {
      const product = {
        id: `varsayilan-${i}`,
        material: null,
        description: null,
        optionNames: [],
        priceKurus: null,
        active: true,
        sortOrder: i,
        createdAt: new Date(0),
        ...p,
        youtubeId: p.youtubeId ?? null,
        youtubeTitle: p.youtubeTitle ?? null,
      };
      // DB yokken satış yapılamaz: varyantlar stoksuz gösterilir
      const variants = (DEFAULT_VARIANTS[p.slug] ?? []).map((v, j) => ({
        id: `varsayilan-${i}-${j}`,
        productId: product.id,
        sku: null,
        active: true,
        options: {},
        priceKurus: null,
        sortOrder: j,
        ...v,
        stock: 0,
      }));
      return toShopProduct(product, variants);
    });
  }
}

export async function getProductBySlug(slug: string) {
  const all = await getActiveProducts();
  return all.find((p) => p.slug === slug) ?? null;
}

/** Randevu sayfası için sanatçılar (önbellekli). Panelden sanatçı değişince revalidateTag("artists"). */
export async function getActiveArtistsCached() {
  "use cache";
  cacheLife("hours");
  cacheTag("artists");
  try {
    const db = await getDb();
    return await db
      .select({ id: schema.artists.id, slug: schema.artists.slug, name: schema.artists.name, serviceKinds: schema.artists.serviceKinds })
      .from(schema.artists)
      .where(eq(schema.artists.active, true))
      .orderBy(asc(schema.artists.sortOrder));
  } catch (err) {
    console.warn("[artists] DB okunamadı:", dbError(err));
    return [];
  }
}

/** Drizzle hatasının asıl sebebini de yaz (mesaj tek başına yalnızca sorguyu gösterir). */
function dbError(err: unknown) {
  const e = err as Error & { cause?: Error };
  return e.cause ? `${e.message.split("\n")[0]} → ${e.cause.message}` : e.message;
}
