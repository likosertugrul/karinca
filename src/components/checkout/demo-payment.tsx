"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { Ant } from "@/components/brand/ant";
import { formatPrice } from "@/lib/money";
import { cn } from "@/lib/utils";

/**
 * Ödeme bölümü (demo). Gerçek ödemede bu alanın yerini ödeme sağlayıcısının (iyzico/PayTR) güvenli formu alır;
 * kart bilgisi bizim sunucumuza hiç gelmez. Demoda alanlar salt okunur ve örnek değerlerle dolu:
 * kimse buraya gerçek kart bilgisi yazmasın diye. Alanların `name`'i yok, form gönderiminde yer almaz.
 * Kâğıt (.paper) yüzey üstünde kullanılır.
 */
export function DemoPayment({ totalKurus, installments = true }: { totalKurus: number; installments?: boolean }) {
  const [plan, setPlan] = useState(1);
  const plans = installments ? [1, 2, 3] : [1];

  return (
    <div className="space-y-6">
      <p className="flex items-start gap-2.5 border-l-4 border-stencil bg-stencil/10 px-4 py-3 text-[0.92rem] text-murekkep">
        <span>
          <strong>Demo ödeme ekranı.</strong> Kart bilgisi istenmez, para çekilmez. Yayında bu alana ödeme kuruluşunun güvenli formu gelir.
        </span>
      </p>

      <div className="grid gap-6 sm:grid-cols-[minmax(0,15rem)_1fr] sm:items-start">
        {/* Kart görseli */}
        <div aria-hidden className="relative aspect-[1.586] w-full max-w-[17rem] overflow-hidden rounded-lg bg-murekkep p-4 text-kemik shadow-[0_10px_30px_-12px_rgba(14,13,11,0.6)]">
          <Ant className="absolute -right-3 -bottom-4 h-28 w-20 rotate-[-28deg] text-stencil-glow/30" />
          <div className="h-7 w-9 rounded-[5px] bg-gradient-to-br from-[#c9b98a] to-[#8f8160]" />
          <p className="mt-5 font-mono text-[0.82rem] tracking-[0.06em] whitespace-nowrap">4242 •••• •••• 4242</p>
          <div className="mt-3 flex justify-between font-mono text-[0.6rem] tracking-[0.1em] text-kemik/70 uppercase">
            <span>Demo kart</span>
            <span>12/29</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-5">
          <ReadOnly label="Kart üzerindeki ad" value="DEMO KART" className="col-span-2" />
          <ReadOnly label="Kart numarası" value="4242 4242 4242 4242" className="col-span-2" />
          <ReadOnly label="Son kullanma" value="12 / 29" />
          <ReadOnly label="CVC" value="•••" />
        </div>
      </div>

      {plans.length > 1 && (
        <fieldset>
          <legend className="font-mono text-[0.7rem] tracking-[0.12em] text-murekkep/70 uppercase">Taksit</legend>
          <div role="radiogroup" aria-label="Taksit" className="mt-3 divide-y divide-murekkep/15 border-y border-murekkep/15">
            {plans.map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={plan === n}
                onClick={() => setPlan(n)}
                className="flex w-full items-center justify-between gap-4 py-3 text-left"
              >
                <span className="flex items-center gap-3">
                  <span className={cn("grid size-4 place-items-center rounded-full border-2", plan === n ? "border-murekkep" : "border-murekkep/40")}>
                    {plan === n && <span className="size-1.5 rounded-full bg-murekkep" />}
                  </span>
                  {n === 1 ? "Tek çekim" : `${n} taksit`}
                </span>
                <span className="font-mono text-sm text-murekkep/80">
                  {n === 1 ? formatPrice(totalKurus) : `${n} × ${formatPrice(Math.ceil(totalKurus / n))}`}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <p className="flex items-center gap-2 text-sm text-murekkep/65">
        <Lock className="size-4" aria-hidden />
        3D Secure ile onaylanır. Kart bilgin bizde saklanmaz.
      </p>
    </div>
  );
}

function ReadOnly({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={className}>
      <p className="font-mono text-[0.68rem] tracking-[0.12em] text-murekkep/60 uppercase">{label}</p>
      <p className="mt-1 border-b-2 border-dashed border-murekkep/25 pb-1.5 font-mono text-[1.02rem] text-murekkep/55 select-none">{value}</p>
    </div>
  );
}
