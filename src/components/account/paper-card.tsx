import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Hesap sayfalarında formlar kâğıt üstünde durur (giriş/kayıt formlarıyla aynı dil). */
export function PaperCard({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("paper grain relative px-6 pt-6 pb-8 sm:px-8", className)}>
      <p className="border-b-2 border-murekkep pb-2.5 font-mono text-[0.7rem] tracking-[0.12em] uppercase">{label}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}

export function CardSkeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("h-72 animate-pulse bg-is", className)} />;
}
