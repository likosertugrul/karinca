import Image from "next/image";
import Link from "next/link";
import { Parallax } from "@/components/motion/parallax";
import { buttonVariants } from "@/components/ui/button";

/** Kâğıt bandı üstünde randevu çağrısı (cta.gallery → "Button"). Satırlar kaydırırken zıt yönlerden gelir. */
export function CtaBand() {
  return (
    <section aria-labelledby="cta-baslik" className="paper grain overflow-hidden">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-20 md:flex-row md:items-center md:justify-between md:px-10">
        <div className="flex items-center gap-6">
          {/* multiply dönen sarmalayıcıda olmalı: transform yeni bir katman açıyor, img'de kalırsa beyaz zemin görünür */}
          <Parallax rotate={[-24, 12]} y={[30, -30]} className="hidden shrink-0 mix-blend-multiply sm:block">
            <Image src="/icons/3d/calendar-clay.webp" alt="" width={112} height={112} className="-my-4" />
          </Parallax>
          <h2 id="cta-baslik" className="poster text-[clamp(2.5rem,1.5rem+4vw,5rem)] text-murekkep">
            <Parallax x={[-140, 40]}>Fikrin hazırsa,</Parallax>
            <Parallax x={[140, -40]}>saatini seç.</Parallax>
          </h2>
        </div>
        <Link href="/randevu" className={buttonVariants({ variant: "ink", size: "lg", className: "self-start md:self-auto" })}>
          Randevu al
        </Link>
      </div>
    </section>
  );
}
