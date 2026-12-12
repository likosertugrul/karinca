"use client";

import { useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { AntShape } from "./ant";
import { HomeAntLoop } from "./home-ant-loop";

/**
 * İmza öğe: karınca yolu. Sayfa kaydırıldıkça kenarda bir karınca sırası yürür;
 * baştaki karınca kaydırma ilerlemesini gösterir, arkasından gelenler okudukça çoğalır.
 * Bacaklar zamanla değil, kaydırılan mesafeyle adım atar: sayfa durunca karıncalar da durur.
 * Hareket azaltma açıksa düz bir ilerleme çizgisine döner.
 *
 * Masaüstü: sağ kenarda dikey. Mobil: navbar'ın altında yatay.
 * Ana sayfada bunun yerine ekranı boydan boya geçen karınca döngüsü var (HomeAntLoop).
 */

const MAX_ANTS = 14;
const SPACING = 26; // px, karıncalar arası
const STEP_PX = 22; // bu kadar kaydırınca bacak karesi değişir

/** Form ve işlem sayfalarında kenar izi içeriğin üstüne binmesin, dikkat dağıtmasın */
const QUIET = ["/randevu", "/panel", "/sepet", "/odeme"];

export function AntTrail() {
  const reduce = useReducedMotion();
  const pathname = usePathname();
  if (QUIET.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null;
  if (pathname === "/" && !reduce) return <HomeAntLoop />;
  return <EdgeTrail reduce={reduce} />;
}

function EdgeTrail({ reduce }: { reduce: boolean }) {
  const { scrollY, scrollYProgress } = useScroll();
  const [state, setState] = useState({ progress: 0, frame: 0 as 0 | 1 });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const frame = (Math.floor(scrollY.get() / STEP_PX) % 2) as 0 | 1;
    const progress = Math.round(p * 1000) / 1000;
    setState((s) => (s.progress === progress && s.frame === frame ? s : { progress, frame }));
  });

  const { progress, frame } = state;
  const count = 1 + Math.floor(progress * (MAX_ANTS - 1));

  if (reduce) {
    return (
      <>
        <div aria-hidden className="pointer-events-none fixed top-16 right-3 bottom-0 z-40 hidden w-px bg-kemik/10 md:block">
          <div className="w-px origin-top bg-stencil-glow" style={{ height: `${progress * 100}%` }} />
        </div>
        <div aria-hidden className="pointer-events-none fixed inset-x-0 top-16 z-40 h-px bg-kemik/10 md:hidden">
          <div className="h-px bg-stencil-glow" style={{ width: `${progress * 100}%` }} />
        </div>
      </>
    );
  }

  const ants = Array.from({ length: count }, (_, i) => ({
    i,
    // iz düz bir cetvel gibi durmasın diye hafif yalpalama
    wobble: Math.sin(i * 1.7 + 0.4) * 3,
    // komşu karıncalar ters adımda yürüsün
    frame: ((frame + i) % 2) as 0 | 1,
  }));

  return (
    <>
      {/* Masaüstü: dikey, aşağı yürür */}
      <div aria-hidden className="pointer-events-none fixed top-16 right-1 bottom-2 z-40 hidden w-6 md:block">
        <div className="absolute inset-y-0 left-1/2 border-l border-dotted border-kemik/15" />
        <svg className="absolute inset-0 h-full w-full overflow-visible text-stencil-glow">
          <TrailAnts ants={ants} progress={progress} axis="y" />
        </svg>
      </div>
      {/* Mobil: yatay, navbar'ın alt çizgisi üstünde sağa yürür (içeriğin üstüne binmez) */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-[3.3rem] z-[51] h-5 md:hidden">
        <svg className="absolute inset-0 h-full w-full overflow-visible text-stencil-glow">
          <TrailAnts ants={ants} progress={progress} axis="x" />
        </svg>
      </div>
    </>
  );
}

type TrailAnt = { i: number; wobble: number; frame: 0 | 1 };

function TrailAnts({ ants, progress, axis }: { ants: TrailAnt[]; progress: number; axis: "x" | "y" }) {
  // Baştaki karınca ilerleme oranında (0% → 100%), diğerleri arkasından SPACING aralıkla.
  return (
    <>
      {ants.map((ant) => {
        // calc() SVG transform'da çalışmadığı için konumu iç içe <svg> ile veriyoruz
        const leadPct = `${progress * 100}%`;
        const shift = -ant.i * SPACING;
        return (
          <svg
            key={ant.i}
            x={axis === "x" ? leadPct : "50%"}
            y={axis === "y" ? leadPct : "50%"}
            overflow="visible"
          >
            <g
              transform={
                axis === "y"
                  ? `translate(${ant.wobble} ${shift}) rotate(180) scale(0.3) translate(-20 -28)`
                  : `translate(${shift} ${ant.wobble * 0.6}) rotate(90) scale(0.26) translate(-20 -28)`
              }
              opacity={1 - ant.i * 0.045}
            >
              <AntShape frame={ant.frame} variant="solid" strokeWidth={1.6} />
            </g>
          </svg>
        );
      })}
    </>
  );
}
