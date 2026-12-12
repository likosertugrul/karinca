"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { InkWord } from "@/components/motion/ink-word";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";
import { STYLES, WORKS, type Style, type Work } from "@/lib/works";

/**
 * Portföy önizlemesi. Stiller Instagram öne çıkanlarıyla aynı; filtrede yalnızca işi olan stiller görünür.
 * Üç sütun kaydırırken farklı hızlarda kayar (paralaks), filtre değişince fotoğraflar yer değiştirir.
 */

// Sütun başına kaydırma mesafesi (px): giriş → çıkış
const COLUMN_SHIFT: [number, number][] = [
  [40, -60],
  [140, -110],
  [70, -40],
];

export function Works({ instagramUrl }: { instagramUrl: string }) {
  const [active, setActive] = useState<Style | null>(null);
  const available = STYLES.filter((s) => WORKS.some((w) => w.styles.includes(s)));
  const shown = active ? WORKS.filter((w) => w.styles.includes(active)) : WORKS;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  const columns: Work[][] = [[], [], []];
  shown.forEach((w, i) => columns[i % 3].push(w));

  return (
    <section id="isler" aria-labelledby="isler-baslik" className="overflow-hidden border-t border-kemik/10">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-10 md:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <InkWord as="h2" id="isler-baslik" text="İşler" className="poster text-[clamp(4rem,2rem+8vw,10rem)] leading-[0.85]" />
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-stencil-ink underline-offset-4 hover:underline"
          >
            Hepsi Instagram&apos;da →
          </a>
        </div>

        <div role="group" aria-label="Stile göre filtrele" className="mt-8 flex flex-wrap gap-2">
          <Chip pressed={active === null} onClick={() => setActive(null)}>
            Hepsi
          </Chip>
          {available.map((s) => (
            <Chip key={s} pressed={active === s} onClick={() => setActive(s)} lang="en">
              {s}
            </Chip>
          ))}
        </div>

        <div ref={ref} className="mt-12 grid grid-cols-2 items-start gap-3 md:grid-cols-3 md:gap-5">
          {columns.map((col, c) => (
            <WorkColumn key={c} items={col} shift={COLUMN_SHIFT[c]} progress={scrollYProgress} />
          ))}
        </div>
      </div>
    </section>
  );
}

function WorkColumn({ items, shift, progress }: { items: Work[]; shift: [number, number]; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const y = useTransform(progress, [0, 1], shift);
  return (
    <motion.ul className="flex flex-col gap-3 md:gap-5" style={reduce ? undefined : { y }}>
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((w) => (
          <motion.li
            key={w.id}
            layout
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3 }}
          >
            <figure className="group relative overflow-hidden bg-is">
              <Image
                src={w.src}
                alt={w.alt}
                width={w.width}
                height={w.height}
                sizes="(min-width: 768px) 30vw, 48vw"
                className="h-auto w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              {/* stencil çerçevesi: üstüne gelince mor kontur belirir */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-2 border border-stencil-glow/0 transition-colors duration-500 group-hover:border-stencil-glow/80"
              />
              <figcaption
                lang="en"
                className="absolute bottom-0 left-0 flex gap-2 bg-gradient-to-t from-murekkep/80 to-transparent p-3 pt-10 font-mono text-[0.7rem] tracking-[0.1em] text-kemik uppercase opacity-0 transition-opacity duration-300 group-hover:opacity-100 max-md:opacity-100 w-full"
              >
                {w.styles.join(" · ")}
              </figcaption>
            </figure>
          </motion.li>
        ))}
      </AnimatePresence>
    </motion.ul>
  );
}

function Chip({
  pressed,
  onClick,
  children,
  lang,
}: {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
  lang?: string;
}) {
  // Stil adları İngilizce: lang="en" olmazsa büyük harfe çevirirken "i" → "İ" oluyor
  return (
    <button
      type="button"
      lang={lang}
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "h-9 rounded-sm border px-3.5 text-xs font-semibold tracking-[0.06em] uppercase transition-colors [font-variation-settings:'wdth'_75]",
        pressed ? "border-stencil bg-stencil text-kemik" : "border-kemik/20 text-kemik/75 hover:border-kemik/50 hover:text-kemik"
      )}
    >
      {children}
    </button>
  );
}
