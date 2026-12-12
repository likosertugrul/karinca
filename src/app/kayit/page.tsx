import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { googleEnabled } from "@/lib/auth/config";

export const metadata: Metadata = { title: "Kayıt ol", robots: { index: false } };

export default function KayitPage() {
  return (
    <AuthShell
      title="Kayıt"
      formLabel="Müşteri formu"
      lead="Stüdyoya ilk gelişinde doldurduğun formun kısası. Bir kez doldur, randevu ve siparişte bir daha sormayalım."
      aside={
        <ul className="space-y-3 text-kemik/75">
          <li className="flex gap-3">
            <span aria-hidden className="text-stencil-ink">→</span> Randevu geçmişin ve yaklaşan seansların
          </li>
          <li className="flex gap-3">
            <span aria-hidden className="text-stencil-ink">→</span> Sipariş takibi ve kayıtlı adreslerin
          </li>
          <li className="flex gap-3">
            <span aria-hidden className="text-stencil-ink">→</span> Gözüne kestirdiğin takılar
          </li>
        </ul>
      }
    >
      <Suspense fallback={<div className="h-[36rem]" />}>
        <SignUpForm googleEnabled={googleEnabled} />
      </Suspense>
    </AuthShell>
  );
}
