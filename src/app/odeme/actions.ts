"use server";

import { inArray } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { isDemo } from "@/lib/demo";
import { getDb, schema } from "@/lib/db";
import { normalizeTrPhone } from "@/lib/phone";
import { getSettings } from "@/lib/settings";
import { variantLabel, variantPrice } from "@/lib/shop/types";
import type { CartLine } from "@/lib/shop/cart";

export type PricedCart = {
  lines: (CartLine & { stock: number; lineKurus: number })[];
  subtotalKurus: number;
  /** Fiyatı ya da stoğu değişen ya da kaldırılan satır var mı */
  changed: boolean;
};

/** Sepeti sunucudaki güncel fiyat ve stokla yeniden hesaplar. Tarayıcıdaki fiyata güvenilmez. */
export async function priceCart(input: { variantId: string; qty: number }[]): Promise<PricedCart> {
  const ids = [...new Set(input.map((l) => l.variantId))].filter((id) => /^[0-9a-f-]{36}$/.test(id)).slice(0, 50);
  if (!ids.length) return { lines: [], subtotalKurus: 0, changed: input.length > 0 };
  const db = await getDb();
  const variants = await db.select().from(schema.productVariants).where(inArray(schema.productVariants.id, ids));
  const products = variants.length
    ? await db.select().from(schema.products).where(inArray(schema.products.id, [...new Set(variants.map((v) => v.productId))]))
    : [];
  let changed = false;
  const lines: PricedCart["lines"] = [];
  for (const item of input) {
    const v = variants.find((x) => x.id === item.variantId);
    const p = v && products.find((x) => x.id === v.productId);
    if (!v || !p || !v.active || !p.active) {
      changed = true;
      continue;
    }
    const price = variantPrice(p, v);
    const qty = Math.max(1, Math.min(10, Math.floor(item.qty), v.stock));
    if (v.stock < 1 || price == null) {
      changed = true;
      continue;
    }
    if (qty !== item.qty) changed = true;
    lines.push({
      variantId: v.id,
      productSlug: p.slug,
      name: p.name,
      variantLabel: variantLabel(p.optionNames, v.options),
      category: p.category,
      priceKurus: price,
      qty,
      stock: v.stock,
      lineKurus: price * qty,
    });
  }
  return { lines, subtotalKurus: lines.reduce((n, l) => n + l.lineKurus, 0), changed };
}

export type CheckoutInput = {
  items: { variantId: string; qty: number }[];
  name: string;
  email: string;
  phone: string;
  delivery: "kargo" | "magaza";
  city?: string;
  district?: string;
  address?: string;
  acceptTerms: boolean;
};

export type CheckoutResult =
  | { ok: true; orderNo: string; totalKurus: number }
  | { ok: false; error: string; field?: string; cart?: PricedCart };

/**
 * Demo siparişi: doğrular ve sipariş numarası döner. Ödeme alınmaz, kayıt tutulmaz, stok düşmez.
 * TODO(faz4): orders tablosu, ödeme sağlayıcısı (iyzico/PayTR) ödeme formu ve geri dönüşü, stok düşümü.
 */
export async function placeDemoOrder(input: CheckoutInput): Promise<CheckoutResult> {
  if (!isDemo()) return { ok: false, error: "Online ödeme henüz açılmadı. Siparişin için Instagram'dan yaz." };
  const name = input.name?.trim() ?? "";
  if (name.length < 3) return { ok: false, field: "name", error: "Adını ve soyadını yaz." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email ?? "")) return { ok: false, field: "email", error: "Geçerli bir e-posta yaz." };
  if (!normalizeTrPhone(input.phone ?? "")) return { ok: false, field: "phone", error: "Telefonu 05xx xxx xx xx biçiminde yaz." };
  if (input.delivery === "kargo") {
    if (!input.city?.trim()) return { ok: false, field: "city", error: "İli yaz." };
    if (!input.district?.trim()) return { ok: false, field: "district", error: "İlçeyi yaz." };
    if ((input.address?.trim().length ?? 0) < 10) return { ok: false, field: "address", error: "Açık adresini yaz." };
  }
  if (!input.acceptTerms) return { ok: false, field: "acceptTerms", error: "Ön bilgilendirme formunu ve mesafeli satış sözleşmesini onayla." };

  const cart = await priceCart(input.items);
  if (!cart.lines.length) return { ok: false, error: "Sepetin boş ya da ürünler tükendi.", cart };
  if (cart.changed) return { ok: false, error: "Sepetindeki bazı ürünlerin fiyatı ya da stoğu değişti. Kontrol edip tekrar dene.", cart };

  const { shop } = await getSettings();
  const shipping =
    input.delivery === "magaza" || (shop.freeShippingOverKurus != null && cart.subtotalKurus >= shop.freeShippingOverKurus) ? 0 : shop.shippingKurus;
  await getCurrentUser(); // oturum varsa ileride siparişe bağlanacak
  const orderNo = `K${Date.now().toString(36).slice(-4).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
  return { ok: true, orderNo, totalKurus: cart.subtotalKurus + shipping };
}
