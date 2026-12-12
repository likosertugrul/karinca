import "server-only";
import { eq } from "drizzle-orm";
import { type Db, schema } from "@/lib/db";
import type { Appointment } from "@/lib/db/schema";
import { variantLabel, variantPrice } from "@/lib/shop/types";

/** Randevuda ayrılan takı: "Labret, top uçlu (1,2 mm · 8 mm · Gümüş)" ve fiyatı. */
export async function appointmentJewelry(db: Db, a: Pick<Appointment, "productId" | "variantId">) {
  if (!a.productId) return null;
  const [product] = await db.select().from(schema.products).where(eq(schema.products.id, a.productId));
  if (!product) return null;
  const [variant] = a.variantId ? await db.select().from(schema.productVariants).where(eq(schema.productVariants.id, a.variantId)) : [];
  const label = variant ? variantLabel(product.optionNames, variant.options) : "";
  return {
    product,
    name: label ? `${product.name} (${label})` : product.name,
    priceKurus: variant ? variantPrice(product, variant) : product.priceKurus,
  };
}

/** Sanatçı atanmamışsa gösterilecek ad */
export const STUDIO_ASSIGNS = "Stüdyo atayacak";
