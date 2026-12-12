"use client";

import { useEffect, useRef } from "react";
import { AntShape } from "./ant";

/**
 * Ana sayfa karınca kolonileri. Birkaç karınca sırası ekranda farklı rotalarda dolaşır:
 * her rotanın iki ucu ekran dışında olduğu için karıncalar bir kenardan girip başka bir
 * kenardan çıkar, başa sarma görünmez.
 *
 * Hız = yavaş yürüyüş + kaydırma. Her koloninin kaydırmaya tepkisi farklı (biri tersine yürür).
 * Bacak karesi kat edilen mesafeye bağlı. React render'ı yok: konumlar rAF ile doğrudan yazılır.
 * Hareket azaltma açıksa bu bileşen hiç gösterilmez (bkz. AntTrail).
 */

type Colony = {
  count: number;
  spacing: number; // px, karıncalar arası
  idle: number; // px/sn, sayfa dururken
  scroll: number; // kaydırılan px başına rota üstünde ilerleme (negatif = tersine)
  scale: number;
  phase: number; // px, kolonilerin aynı anda görünmemesi için başlangıç kaydırması
  mobile: boolean; // dar ekranda da göster
  path: (w: number, h: number) => string;
};

const COLONIES: Colony[] = [
  // 1) Üstten girer, solda kıvrılarak iner, sağdan çıkar
  {
    count: 11,
    spacing: 30,
    idle: 16,
    scroll: 0.9,
    scale: 0.34,
    phase: 0,
    mobile: true,
    path: (w, h) =>
      `M ${0.16 * w},-70 C ${0.08 * w},${0.16 * h} ${0.27 * w},${0.27 * h} ${0.21 * w},${0.44 * h} ` +
      `S ${0.28 * w},${0.8 * h} ${0.5 * w},${0.76 * h} S ${0.8 * w},${0.5 * h} ${w + 90},${0.4 * h}`,
  },
  // 2) Sağdan girer, üst bölgede sola yürür, yukarıdan çıkar
  {
    count: 7,
    spacing: 26,
    idle: 22,
    scroll: 0.6,
    scale: 0.28,
    phase: 900,
    mobile: false,
    path: (w, h) =>
      `M ${w + 80},${0.18 * h} C ${0.85 * w},${0.1 * h} ${0.78 * w},${0.32 * h} ${0.66 * w},${0.26 * h} ` +
      `S ${0.52 * w},${0.06 * h} ${0.48 * w},-80`,
  },
  // 3) Alttan girer, sağ tarafta yukarı tırmanır, sağdan çıkar. Kaydırmanın tersine yürür.
  {
    count: 9,
    spacing: 28,
    idle: 14,
    scroll: -0.7,
    scale: 0.31,
    phase: 400,
    mobile: true,
    path: (w, h) =>
      `M ${0.72 * w},${h + 80} C ${0.7 * w},${0.8 * h} ${0.92 * w},${0.78 * h} ${0.86 * w},${0.6 * h} ` +
      `S ${0.74 * w},${0.42 * h} ${0.9 * w},${0.34 * h} S ${w + 40},${0.3 * h} ${w + 90},${0.22 * h}`,
  },
  // 4) Küçük grup: soldan girer, ekranın alt kısmında yürür, aşağıdan çıkar
  {
    count: 5,
    spacing: 24,
    idle: 26,
    scroll: 1.2,
    scale: 0.26,
    phase: 1500,
    mobile: false,
    path: (w, h) =>
      `M -80,${0.9 * h} C ${0.12 * w},${0.82 * h} ${0.22 * w},${0.96 * h} ${0.32 * w},${0.88 * h} ` +
      `S ${0.42 * w},${0.84 * h} ${0.44 * w},${h + 80}`,
  },
];

export function HomeAntLoop() {
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const antRefs = useRef<(SVGGElement | null)[][]>(COLONIES.map(() => []));

  useEffect(() => {
    const lengths: number[] = [];
    let active: boolean[] = [];

    const layout = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const narrow = w < 768;
      active = COLONIES.map((c) => !narrow || c.mobile);
      COLONIES.forEach((c, k) => {
        const path = pathRefs.current[k];
        if (!path) return;
        path.setAttribute("d", c.path(w, h));
        lengths[k] = path.getTotalLength();
      });
    };
    layout();
    window.addEventListener("resize", layout);

    let raf = 0;
    let last = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      const dt = Math.min(now - last, 100) / 1000;
      last = now;
      elapsed += dt;
      const sy = window.scrollY;

      COLONIES.forEach((c, k) => {
        const path = pathRefs.current[k];
        const ants = antRefs.current[k];
        const length = lengths[k];
        if (!path || !length) return;
        if (!active[k]) {
          ants.forEach((g) => g && (g.style.visibility = "hidden"));
          return;
        }
        const period = length + c.count * c.spacing + 200;
        const raw = c.phase + elapsed * c.idle + sy * c.scroll;
        const lead = ((raw % period) + period) % period;

        ants.forEach((g, i) => {
          if (!g) return;
          const s = lead - i * c.spacing;
          if (s < 0 || s > length) {
            g.style.visibility = "hidden";
            return;
          }
          const p = path.getPointAtLength(s);
          const q = path.getPointAtLength(Math.min(s + 2, length));
          const angle = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + 90;
          const wobble = Math.sin(s / 23 + i + k) * 2.5;
          g.style.visibility = "visible";
          g.setAttribute("transform", `translate(${p.x + wobble} ${p.y}) rotate(${angle}) scale(${c.scale}) translate(-20 -28)`);
          const frame = Math.floor(s / 9) % 2;
          (g.children[0] as SVGGElement).style.display = frame === 0 ? "" : "none";
          (g.children[1] as SVGGElement).style.display = frame === 1 ? "" : "none";
        });
      });

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", layout);
    };
  }, []);

  return (
    <svg aria-hidden className="pointer-events-none fixed inset-0 z-30 h-full w-full text-stencil-glow">
      {COLONIES.map((c, k) => (
        <g key={k}>
          <path
            ref={(el) => {
              pathRefs.current[k] = el;
            }}
            fill="none"
            stroke="none"
          />
          {Array.from({ length: c.count }, (_, i) => (
            <g
              key={i}
              ref={(el) => {
                antRefs.current[k][i] = el;
              }}
              style={{ visibility: "hidden" }}
              opacity={1 - i * 0.04}
            >
              <g>
                <AntShape frame={0} strokeWidth={1.7} />
              </g>
              <g>
                <AntShape frame={1} strokeWidth={1.7} />
              </g>
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}
