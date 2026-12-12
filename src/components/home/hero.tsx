import Link from "next/link";
import { Ant } from "@/components/brand/ant";
import { Parallax } from "@/components/motion/parallax";
import { OpenStatus } from "@/components/site/open-status";
import { buttonVariants } from "@/components/ui/button";
import type { SiteSettings } from "@/lib/settings/defaults";

/**
 * Hero = stencil anı. Dövmeci deriye önce mor stencil'i aktarır, sonra mürekkebi işler.
 * Açılışta: (1) büyük karınca mor stencil çizgisiyle çizilir, (2) "Karınca" önce mor
 * stencil izi olarak belirir, sonra Kemik mürekkeple soldan sağa dolar.
 * Animasyonlar CSS'te (hero.css). Kaydırınca: karınca aşağı kayıp döner, başlık yukarı çıkıp solar.
 * Hareket azaltma açıksa her şey direkt bitmiş halde ve sabit görünür.
 */
export function Hero({ settings }: { settings: SiteSettings }) {
  return (
    <section aria-labelledby="hero-baslik" className="hero grain relative overflow-hidden">
      <div className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-7xl grid-cols-1 items-end gap-8 px-5 pt-10 pb-28 md:grid-cols-12 md:px-10 md:pb-16">
        <Parallax offset="page" y={[0, -110]} opacity={[1, 0.1]} className="relative z-10 md:col-span-8">
          <p className="mb-6 font-mono text-xs tracking-[0.14em] text-krom uppercase">
            {settings.studio.district} · Acıbadem
          </p>

          <h1 id="hero-baslik" className="relative">
            <span className="sr-only">Karınca Tattoo: Kadıköy&apos;de dövme ve piercing</span>
            <span aria-hidden className="hero-word display relative block text-step-4">
              {/* stencil izi: mor kontur, hafif kaymış */}
              <span className="hero-stencil absolute inset-0 translate-x-[0.035em] translate-y-[0.02em] text-transparent [-webkit-text-stroke:1.5px_var(--color-stencil-glow)]">
                Karınca
              </span>
              {/* mürekkep */}
              <span className="hero-ink relative block text-kemik">Karınca</span>
            </span>
            <span aria-hidden lang="en" className="poster mt-3 block text-step-3 text-krom">
              Tattoo <span className="text-stencil-ink">&amp;</span> Piercing
            </span>
          </h1>

          <p className="mt-8 max-w-md text-step-1 leading-snug text-kemik/85">
            Dövme, piercing ve takı. Acıbadem&apos;deki stüdyoda, randevuyla.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/randevu" className={buttonVariants({ size: "lg" })}>
              Randevu al
            </Link>
            <Link href="/magaza" className={buttonVariants({ variant: "outline", size: "lg" })}>
              Takılara bak
            </Link>
          </div>

          <OpenStatus hours={settings.hours} className="mt-6 hidden md:flex" />
        </Parallax>

        {/* Stencil karınca: henüz dövülmemiş bir çizim gibi, yalnızca mor kontur */}
        <div aria-hidden className="pointer-events-none absolute -top-16 -right-28 z-0 w-[22rem] rotate-[18deg] opacity-30 md:static md:col-span-4 md:w-full md:rotate-[8deg] md:self-center md:opacity-100">
          <Parallax offset="page" y={[0, 260]} rotate={[0, 28]} scale={[1, 1.15]}>
            <Ant variant="stencil" strokeWidth={0.32} className="hero-ant w-full text-stencil-glow" />
          </Parallax>
        </div>
      </div>
    </section>
  );
}
