import Image from "next/image";
import { InkWord } from "@/components/motion/ink-word";
import { Parallax } from "@/components/motion/parallax";
import { OpenStatus } from "@/components/site/open-status";
import { summarizeHours } from "@/components/site/footer";
import { buttonVariants } from "@/components/ui/button";
import type { SiteSettings } from "@/lib/settings/defaults";
import { StudioMap } from "./studio-map";

/** Konum: solda el çizimi harita, sağda kâğıt üstünde adres ve saatler. */
export function Studio({ settings }: { settings: SiteSettings }) {
  const { studio, hours, social } = settings;
  const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(studio.mapsQuery)}`;

  return (
    <section id="studyo" aria-labelledby="studyo-baslik" className="border-t border-kemik/10">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-10 md:py-32">
        <InkWord as="h2" id="studyo-baslik" text="Stüdyo" className="poster text-[clamp(4rem,2rem+8vw,10rem)] leading-[0.85]" />

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <StudioMap />
          </div>

          <Parallax y={[80, -40]} rotate={[4, -1]} className="lg:col-span-5 lg:mt-10">
          <div className="paper grain relative px-7 py-8">
            <span aria-hidden className="tape -top-3 left-8 rotate-[4deg]" />

            <div className="flex items-start gap-4">
              <Image src="/icons/3d/map-pin-clay.webp" alt="" width={64} height={64} className="-mt-2 -ml-2 mix-blend-multiply" />
              <div>
                <h3 className="font-mono text-[0.7rem] tracking-[0.14em] text-murekkep/60 uppercase">Adres</h3>
                <address className="mt-1 text-lg leading-snug not-italic">
                  {studio.addressLine}
                  <br />
                  {studio.district} / {studio.city}
                </address>
              </div>
            </div>

            <div className="mt-6 flex items-start gap-4">
              <Image src="/icons/3d/clock-clay.webp" alt="" width={64} height={64} className="-mt-2 -ml-2 mix-blend-multiply" />
              <div>
                <h3 className="font-mono text-[0.7rem] tracking-[0.14em] text-murekkep/60 uppercase">Saatler</h3>
                <dl className="mt-1">
                  {summarizeHours(hours).map((h) => (
                    <div key={h.label} className="flex gap-3 text-lg">
                      <dt>{h.label}</dt>
                      <dd className="font-mono text-base leading-7">{h.value}</dd>
                    </div>
                  ))}
                </dl>
                <OpenStatus hours={hours} className="mt-2 text-murekkep/70 [&>span:first-child]:bg-stencil" />
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a href={directions} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "ink" })}>
                Yol tarifi al
              </a>
              <a
                href={social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "outline", className: "border-murekkep/40 text-murekkep hover:border-murekkep hover:bg-murekkep/5" })}
              >
                Instagram&apos;dan yaz
              </a>
            </div>
          </div>
          </Parallax>
        </div>
      </div>
    </section>
  );
}
