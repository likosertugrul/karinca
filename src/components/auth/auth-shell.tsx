import type { ReactNode } from "react";
import { Ant } from "@/components/brand/ant";
import { AutoInkWord } from "@/components/motion/auto-ink-word";

/**
 * Giriş/kayıt sayfalarının iskeleti. Solda mürekkeplenen başlık, sağda stüdyonun
 * kâğıt müşteri formu. Mobilde başlık üstte, form altta.
 */
export function AuthShell({
  title,
  lead,
  formLabel,
  children,
  aside,
}: {
  title: string;
  lead: ReactNode;
  /** Kâğıdın başlığı, ör. "Müşteri formu" */
  formLabel: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="relative mx-auto grid max-w-7xl gap-10 px-5 py-14 md:px-10 md:py-24 lg:grid-cols-[1fr_minmax(0,32rem)] lg:gap-16">
      <div className="lg:pt-6">
        <AutoInkWord as="h1" text={title} className="poster text-[clamp(3.75rem,2rem+7vw,8.5rem)] leading-[0.85]" />
        <div className="mt-6 max-w-md text-lg text-kemik/80">{lead}</div>
        {aside && <div className="mt-8 hidden max-w-md lg:block">{aside}</div>}
        <Ant aria-hidden className="mt-14 hidden h-24 w-16 -rotate-[24deg] text-stencil-glow/60 lg:block" variant="stencil" />
      </div>

      <div className="paper grain relative px-6 pt-8 pb-9 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.8)] sm:px-10 sm:pt-10 sm:pb-11">
        <span aria-hidden className="tape -top-3 right-10 rotate-[3deg]" />
        <p className="flex items-baseline justify-between border-b-2 border-murekkep pb-3 font-mono text-[0.7rem] tracking-[0.12em] uppercase">
          <span>Karınca Tattoo</span>
          <span>{formLabel}</span>
        </p>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}
