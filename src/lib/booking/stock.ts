import "server-only";
import { eq, sql } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { getDb, schema } from "@/lib/db";
import type { Appointment } from "@/lib/db/schema";

/** İptal edilen randevuda ayrılan takıyı (varyantı) stoğa geri koy. */
export async function releaseJewelry(a: Pick<Appointment, "variantId">) {
  if (!a.variantId) return;
  const db = await getDb();
  await db
    .update(schema.productVariants)
    .set({ stock: sql`${schema.productVariants.stock} + 1` })
    .where(eq(schema.productVariants.id, a.variantId));
  revalidateTag("products", "max");
}
