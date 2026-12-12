"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { AntShape } from "@/components/brand/ant";
import { InkWord } from "@/components/motion/ink-word";
import { buttonVariants } from "@/components/ui/button";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import type { Service } from "@/lib/db/schema";

/**
 * Hizmetler. Masaüstünde bölüm ekrana sabitlenir; dikey kaydırma panelleri yatay kaydırır.
 * Her panelde dev kelime önce stencil konturu, panel ortaya gelirken mürekkeple dolar.
 * Altta bir karınca, panellerin üstünde yürüyerek ilerlemeyi gösterir.
 * Mobilde ve hareket azaltmada paneller alt alta.
 */

type Panel = {
  key: string;
  word: string;
  lang?: string;
  lead: string;
  body: string;
  items: Service[];
};

function buildPanels(services: Service[]): Panel[] {
  const panels: Panel[] = [
    {
      key: "dovme",
      word: "Dövme",
      lead: "Önce konuşuruz.",
      body: "Fikrini, yerini ve boyutunu yaz, varsa referans görsel ekle. Stüdyo fiyat ve uygun günle döner. Kaporayı ödediğinde saatin kesinleşir.",
      items: services.filter((s) => s.kind === "dovme" || s.kind === "on_gorusme"),
    },
    {
      key: "piercing",
      word: "Piercing",
      lang: "en",
      lead: "Direkt saat seç.",
      body: "Takını önceden seçip stüdyoda taktırabilirsin. 18 yaşından küçüksen velinle birlikte gel.",
      items: services.filter((s) => s.kind === "piercing"),
    },
  ];
  return panels.filter((p) => p.items.length > 0);
}

function detail(s: Service) {
  if (s.note) return s.note;
  if (s.durationMinutes) return `${s.durationMinutes} dk`;
  return "";
}

export function Services({ services }: { services: Service[] }) {
  const panels = buildPanels(services);
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const reduce = useReducedMotion();
  const pinned = isDesktop && !reduce;

  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => setDistance(Math.max(0, track.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [pinned]);

  return (
    <section
      id="hizmetler"
      ref={sectionRef}
      aria-labelledby="hizmetler-baslik"
      className="relative border-t border-kemik/10"
      style={pinned ? { height: `${panels.length * 100}vh` } : undefined}
    >
      <div className={pinned ? "sticky top-16 flex h-[calc(100vh-4rem)] flex-col overflow-hidden" : ""}>
        <div className="mx-auto flex w-full max-w-7xl items-end justify-between px-5 pt-16 md:px-10 md:pt-12">
          <h2 id="hizmetler-baslik" className="font-mono text-xs tracking-[0.14em] text-krom uppercase">
            Hizmetler
          </h2>
          <p aria-hidden className="hidden font-mono text-xs text-krom md:block">
            {panels.map((p) => p.word).join(" · ")}
          </p>
        </div>

        <motion.div
          ref={trackRef}
          className={pinned ? "flex w-max flex-1 items-stretch" : "flex flex-col"}
          style={pinned ? { x } : undefined}
        >
          {panels.map((panel, i) => (
            <ServicePanel key={panel.key} panel={panel} index={i} count={panels.length} progress={scrollYProgress} pinned={pinned} />
          ))}
        </motion.div>

        {pinned && <PanelProgress progress={scrollYProgress} />}
      </div>
    </section>
  );
}

function ServicePanel({
  panel,
  index,
  count,
  progress,
  pinned,
}: {
  panel: Panel;
  index: number;
  count: number;
  progress: MotionValue<number>;
  pinned: boolean;
}) {
  // Sabitli modda panel i, ilerlemenin [i/n, (i+0.6)/n] aralığında mürekkeplenir.
  const fill = useTransform(progress, [index / count, (index + 0.6) / count], [0, 1]);

  return (
    <article
      className={
        pinned
          ? "flex w-[82vw] max-w-[1180px] shrink-0 flex-col justify-center border-r border-kemik/10 px-10 first:pl-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] last:border-r-0 last:pr-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] lg:px-16"
          : "mx-auto w-full max-w-7xl border-b border-kemik/10 px-5 py-16 last:border-b-0 md:px-10"
      }
    >
      <InkWord
        as="h3"
        text={panel.word}
        lang={panel.lang}
        progress={pinned ? fill : undefined}
        className="poster text-[clamp(5rem,2rem+12vw,15rem)] leading-[0.85]"
      />

      <div className="mt-8 grid gap-8 md:mt-12 md:grid-cols-2 md:gap-12">
        <div>
          <p className="text-step-1 font-semibold">{panel.lead}</p>
          <p className="mt-3 max-w-md text-kemik/75">{panel.body}</p>
          <Link href="/randevu" className={buttonVariants({ className: "mt-8" })}>
            Randevu al
          </Link>
        </div>
        <ul className="self-start border-t border-kemik/15">
          {panel.items.map((s) => (
            <li key={s.id} className="border-b border-kemik/15">
              {/* Satır doğrudan o hizmetle randevu sihirbazını açar */}
              <Link
                href={`/randevu?hizmet=${s.slug}`}
                className="group flex items-baseline justify-between gap-4 py-3 transition-colors hover:text-stencil-ink focus-visible:text-stencil-ink"
              >
                <span className="text-lg">
                  {s.name}
                  <span aria-hidden className="ml-2 inline-block -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100">
                    →
                  </span>
                </span>
                <span className="font-mono text-xs whitespace-nowrap text-krom">{detail(s)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

/** Altta ince çizgi üstünde yürüyen karınca: yatay ilerleme göstergesi. */
function PanelProgress({ progress }: { progress: MotionValue<number> }) {
  const left = useTransform(progress, [0, 1], ["0%", "100%"]);
  const [frame, setFrame] = useState<0 | 1>(0);

  // bacak karesi ilerlemeyle değişir: kaydırma durunca karınca da durur
  useMotionValueEvent(progress, "change", (p) => {
    const f = (Math.floor(p * 60) % 2) as 0 | 1;
    setFrame((prev) => (prev === f ? prev : f));
  });

  return (
    <div aria-hidden className="mx-auto mb-8 w-full max-w-7xl px-10">
      <div className="relative h-5">
        <div className="absolute inset-x-0 top-1/2 border-t border-dotted border-kemik/20" />
        <motion.div className="absolute top-1/2 left-0 h-px bg-stencil-glow" style={{ width: left }} />
        <motion.div className="absolute top-1/2" style={{ left }}>
          <svg viewBox="0 0 40 56" className="h-5 w-auto -translate-x-1/2 -translate-y-1/2 rotate-90 text-stencil-glow">
            <AntShape frame={frame} strokeWidth={1.6} />
          </svg>
        </motion.div>
      </div>
    </div>
  );
}
