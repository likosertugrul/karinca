"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Verilen yollarla başlayan sayfalarda içeriği gizler. `<Suspense>` içinde kullan. */
export function HideOn({ prefixes, children }: { prefixes: string[]; children: ReactNode }) {
  const pathname = usePathname();
  if (prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null;
  return children;
}
