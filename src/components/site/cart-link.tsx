"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { cartCount, useCart } from "@/lib/shop/cart";
import { cn } from "@/lib/utils";

/** Navbar'daki sepet. Karınca animasyonu #sepet-ikonu'na uçar. */
export function CartLink({ className }: { className?: string }) {
  const n = cartCount(useCart());
  return (
    <Link
      href="/sepet"
      aria-label={n ? `Sepet, ${n} ürün` : "Sepet"}
      className={cn("relative grid size-9 place-items-center text-kemik/75 transition-colors hover:text-kemik", className)}
    >
      <span id="sepet-ikonu" className="relative grid place-items-center">
        <ShoppingBag className="size-[1.2rem]" aria-hidden />
        {n > 0 && (
          <span
            aria-hidden
            className="absolute -top-2 -right-2.5 grid h-4 min-w-4 place-items-center rounded-full bg-stencil px-1 font-mono text-[0.6rem] leading-none text-kemik"
          >
            {n}
          </span>
        )}
      </span>
    </Link>
  );
}
