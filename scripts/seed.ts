/**
 * Varsayılan sanatçı, hizmet ve ürünleri ekler. Tekrar çalıştırılabilir (slug çakışırsa atlar).
 */
import { createDb } from "../src/lib/db/client";
import { eq } from "drizzle-orm";
import { artists, productVariants, products, services } from "../src/lib/db/schema";
import { DEFAULT_PRODUCTS, DEFAULT_VARIANTS } from "../src/lib/settings/default-products";
import { DEFAULT_SERVICES } from "../src/lib/settings/default-services";

async function main() {
  const conn = await createDb();
  // --bos-ise: yalnızca hiç sanatçı yoksa (ilk kurulum). Dağıtımda her seferinde çalışır, panel düzenlemelerini ezmez.
  if (process.argv.includes("--bos-ise")) {
    const [any] = await conn.db.select({ id: artists.id }).from(artists).limit(1);
    if (any) {
      console.log("Seed atlandı: veritabanı dolu.");
      await conn.close();
      return;
    }
  }
  await conn.db
    .insert(artists)
    .values({ slug: "cem", name: "Bahadır Cem Börekcioğlu", sortOrder: 0 })
    .onConflictDoNothing();
  // Hizmet varsa yalnızca randevu ayarları güncellenir (fiyat/süre panelden girilmiş olabilir)
  for (const svc of DEFAULT_SERVICES) {
    await conn.db
      .insert(services)
      .values(svc)
      .onConflictDoUpdate({
        target: services.slug,
        set: { bookingMode: svc.bookingMode ?? "dogrudan", jewelryCategories: svc.jewelryCategories ?? [] },
      });
  }
  // Ürünler: açıklama ve seçenek adları güncellenir; fiyat yalnızca boşsa doldurulur (TODO(cem): demo fiyatı)
  let variantCount = 0;
  for (const p of DEFAULT_PRODUCTS) {
    const [row] = await conn.db
      .insert(products)
      .values(p)
      .onConflictDoUpdate({ target: products.slug, set: { description: p.description, optionNames: p.optionNames, material: p.material } })
      .returning();
    if (row.priceKurus == null && p.priceKurus != null) {
      await conn.db.update(products).set({ priceKurus: p.priceKurus }).where(eq(products.id, row.id));
    }
    const existing = await conn.db.select({ id: productVariants.id }).from(productVariants).where(eq(productVariants.productId, row.id));
    if (!existing.length) {
      const vs = DEFAULT_VARIANTS[p.slug] ?? [];
      if (vs.length) await conn.db.insert(productVariants).values(vs.map((v) => ({ ...v, productId: row.id })));
      variantCount += vs.length;
    }
  }
  console.log(
    `Seed tamam (${conn.kind}): 1 sanatçı, ${DEFAULT_SERVICES.length} hizmet, ${DEFAULT_PRODUCTS.length} ürün, ${variantCount} yeni varyant.`
  );
  await conn.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
