import type { ReactNode } from "react";
import { formatPrice } from "@/lib/money";
import { cn } from "@/lib/utils";

export type ReceiptLine = { key: string; name: string; detail?: string; qty?: number; amountKurus: number | null };

/** Sipariş fişi: randevu fişiyle aynı dil (kesik çizgiler, delikli alt kenar). */
export function OrderReceipt({
  title,
  lines,
  totals,
  footer,
  className,
}: {
  title: string;
  lines: ReceiptLine[];
  totals: { label: string; amount: string; strong?: boolean }[];
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "paper grain relative px-6 pt-6 pb-9 sm:px-7 [mask-image:radial-gradient(circle_at_0.6rem_100%,transparent_0.45rem,black_0.5rem)] [mask-position:0_0] [mask-size:1.2rem_100%] [mask-repeat:repeat-x]",
        className
      )}
    >
      <p className="text-center font-mono text-[0.7rem] tracking-[0.18em] uppercase">{title}</p>
      <ul className="mt-5 border-t-2 border-dashed border-murekkep/40">
        {lines.map((l) => (
          <li key={l.key} className="flex justify-between gap-4 border-b border-dashed border-murekkep/20 py-3">
            <span className="min-w-0">
              <span className="block leading-snug">
                {l.qty && l.qty > 1 ? <span className="font-mono text-sm text-murekkep/60">{l.qty} × </span> : null}
                {l.name}
              </span>
              {l.detail && <span className="block font-mono text-[0.72rem] text-murekkep/60">{l.detail}</span>}
            </span>
            <span className="font-mono text-sm whitespace-nowrap">{formatPrice(l.amountKurus)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-3 space-y-1.5">
        {totals.map((t) => (
          <div key={t.label} className={cn("flex justify-between gap-4", t.strong && "mt-3 border-t-2 border-murekkep pt-3 text-lg font-semibold")}>
            <dt className={t.strong ? "" : "text-murekkep/70"}>{t.label}</dt>
            <dd className="font-mono">{t.amount}</dd>
          </div>
        ))}
      </dl>
      {footer && <div className="mt-6">{footer}</div>}
    </div>
  );
}
