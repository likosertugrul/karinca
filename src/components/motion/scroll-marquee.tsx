"use client";

import { Fragment, useRef } from "react";
import { motion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { AntShape } from "@/components/brand/ant";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * Konser afişi bandı: iki sıra dev yazı, kaydırdıkça zıt yönlere kayar.
 * Hızlı kaydırınca hafifçe eğilir (skew). Ayraçlar küçük karıncalar.
 *
 * Kayma miktarı sabit pikseldir (DRIFT). Yüzde vermeyin: şerit çok geniş (kelimeler 3 kez tekrar),
 * %30 kaydırmanın iki katı hızla akıyordu ve iki sıra zıt yönde gidince baş döndürüyordu.
 * DRIFT ≈ 280 px, bandın ekrandan geçtiği ~1300 px kaydırmaya yayılır: sayfanın ~1/5 hızı.
 */
const DRIFT = 280;
export function ScrollMarquee({ words }: { words: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress, scrollY } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 200 });
  const skew = useTransform(velocity, [-3000, 0, 3000], [2.5, 0, -2.5], { clamp: true });
  const xA = useTransform(scrollYProgress, [0, 1], [0, -DRIFT]);
  const xB = useTransform(scrollYProgress, [0, 1], [-DRIFT, 0]);

  const row = (outlineEven: boolean) =>
    Array.from({ length: 3 }).flatMap((_, k) =>
      words.map((w, i) => (
        <Fragment key={`${k}-${i}`}>
          <span
            className={cn(
              "poster shrink-0 text-[clamp(3.5rem,2rem+7vw,9rem)]",
              (i % 2 === 0) === outlineEven
                ? "text-transparent [-webkit-text-stroke:1.5px_var(--color-stencil-glow)]"
                : "text-kemik"
            )}
          >
            {w}
          </span>
          <svg viewBox="0 0 40 56" aria-hidden className="mx-[0.4em] h-[0.5em] w-auto shrink-0 rotate-90 self-center text-stencil-glow" style={{ fontSize: "clamp(3.5rem,2rem+7vw,9rem)" }}>
            <AntShape frame={(i % 2) as 0 | 1} strokeWidth={1.6} />
          </svg>
        </Fragment>
      ))
    );

  return (
    <div ref={ref} aria-hidden className="overflow-hidden border-y border-kemik/10 py-6 select-none md:py-10">
      <motion.div className="flex w-max items-center whitespace-nowrap" style={reduce ? undefined : { x: xA, skewX: skew }}>
        {row(true)}
      </motion.div>
      <motion.div className="mt-2 flex w-max items-center whitespace-nowrap" style={reduce ? undefined : { x: xB, skewX: skew }}>
        {row(false)}
      </motion.div>
    </div>
  );
}
