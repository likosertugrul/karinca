"use client";

import { useSyncExternalStore } from "react";
import type { ProductCategory } from "@/lib/db/schema";

/**
 * Sepet tarayıcıda (localStorage) tutulur: misafir de alışveriş yapabilir.
 * Satırdaki ad ve fiyat yalnızca gösterim içindir; ödeme adımında sunucu güncel fiyatı ve stoğu yeniden hesaplar.
 * TODO(faz4): üye sepeti DB'de, girişte birleştirme.
 */

export type CartLine = {
  variantId: string;
  productSlug: string;
  name: string;
  variantLabel: string;
  category: ProductCategory;
  priceKurus: number | null;
  qty: number;
};

const KEY = "karinca:sepet";
const MAX_QTY = 10;
const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();
let cache: CartLine[] | null = null;

function read(): CartLine[] {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(raw) ? raw : [];
  } catch {
    cache = [];
  }
  return cache!;
}

function write(lines: CartLine[]) {
  cache = lines;
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  // Başka sekmede değişirse
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    cache = null;
    cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function cartCount(lines: CartLine[]) {
  return lines.reduce((n, l) => n + l.qty, 0);
}

export const cart = {
  /** Hook dışında (efekt, olay) güncel satırlar */
  snapshot() {
    return read();
  },
  add(line: Omit<CartLine, "qty">, qty = 1) {
    const lines = read();
    const existing = lines.find((l) => l.variantId === line.variantId);
    write(
      existing
        ? lines.map((l) => (l.variantId === line.variantId ? { ...l, ...line, qty: Math.min(MAX_QTY, l.qty + qty) } : l))
        : [...lines, { ...line, qty: Math.min(MAX_QTY, qty) }]
    );
  },
  setQty(variantId: string, qty: number) {
    const lines = read();
    write(qty <= 0 ? lines.filter((l) => l.variantId !== variantId) : lines.map((l) => (l.variantId === variantId ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)));
  },
  remove(variantId: string) {
    write(read().filter((l) => l.variantId !== variantId));
  },
  /** Sunucunun döndüğü güncel ad/fiyatla satırları tazeler */
  replace(lines: CartLine[]) {
    write(lines);
  },
  clear() {
    write([]);
  },
};
