"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { AntShape } from "@/components/brand/ant";
import { CompassRose } from "@/components/brand/compass";

/**
 * El çizimi, fantastik harita tarzında temsili Kadıköy haritası.
 * İskeleden Söğütlüçeşme üzerinden Acıbadem'deki stüdyoya karınca yolu.
 * Ölçekli değildir, yön ve mahalleler kabaca doğrudur.
 * Kaydırdıkça rota iskeleden stüdyoya çizilir; çizim bitince çarpı belirir ve karıncalar yürür.
 * TODO(cem): Cem'in kendi çizdiği harita gelince bu SVG değişecek.
 */

const ROUTE = "M178,206 C214,214 246,226 282,214 C318,202 330,184 362,180 C402,176 424,168 452,150 C470,138 486,130 504,128";

// Kıyı çizgisi: kuzeyde Haydarpaşa, ortada iskele koyu, güneybatıda Moda burnu
const COAST =
  "M196,0 C190,30 204,58 214,84 C222,104 200,120 176,132 C160,140 150,160 158,180 C164,196 170,210 160,226 C146,250 108,262 84,290 C68,310 70,334 96,344 C126,356 150,350 170,366 C190,382 204,410 214,440";

const SEA = `${COAST} L0,440 L0,0 Z`;

const ROADS = [
  "M214,84 C260,96 300,92 352,110 C400,126 440,112 488,96 C520,86 560,92 600,84",
  "M170,366 C230,350 280,320 330,300 C380,280 430,290 480,270 C520,254 560,262 600,250",
  "M282,214 C292,260 300,300 330,300",
  "M452,150 C470,200 476,240 480,270",
];

const WAVES = [
  [40, 70], [110, 52], [70, 150], [24, 214], [110, 206], [40, 380], [120, 410], [26, 300],
];

function Label({ x, y, children, size = 11, anchor = "start" as "start" | "middle" | "end", italic = false }: {
  x: number; y: number; children: string; size?: number; anchor?: "start" | "middle" | "end"; italic?: boolean;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={size}
      fill="currentColor"
      style={{
        fontFamily: "var(--font-archivo)",
        fontVariationSettings: "'wdth' 70",
        fontStyle: italic ? "italic" : "normal",
        letterSpacing: "0.08em",
        textTransform: "uppercase",
      }}
    >
      {children}
    </text>
  );
}

export function StudioMap() {
  const reduce = useReducedMotion();
  const ants = [0, 1, 2, 3, 4];
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "center 50%"] });
  const draw = useTransform(scrollYProgress, [0, 0.9], [0, 1]);
  const arrived = useTransform(scrollYProgress, [0.85, 1], [0, 1]);
  const markScale = useTransform(scrollYProgress, [0.85, 1], [0.2, 1]);

  return (
    <figure ref={ref} className="relative">
      <svg
        viewBox="0 0 600 440"
        role="img"
        aria-labelledby="harita-baslik"
        className="block h-auto w-full text-kemik"
      >
        <title id="harita-baslik">
          Temsili harita: Kadıköy iskelesinden Söğütlüçeşme üzerinden Acıbadem&apos;deki stüdyoya giden yol
        </title>
        <defs>
          <path id="karinca-rota" d={ROUTE} />
          {/* rota çizim maskesi: kaydırmayla uzayan düz çizgi, noktalı rotayı açığa çıkarır */}
          <mask id="rota-maske" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="440">
            <motion.path
              d={ROUTE}
              fill="none"
              stroke="white"
              strokeWidth={10}
              strokeLinecap="round"
              {...(reduce ? {} : { style: { pathLength: draw } })}
            />
          </mask>
          <clipPath id="harita-ic">
            <rect x="10" y="10" width="580" height="420" />
          </clipPath>
        </defs>

        {/* çerçeve: eski harita gibi çift çizgi */}
        <rect x="4" y="4" width="592" height="432" fill="none" stroke="currentColor" strokeOpacity={0.35} />
        <rect x="10" y="10" width="580" height="420" fill="none" stroke="currentColor" strokeOpacity={0.15} />

        <g clipPath="url(#harita-ic)">
          {/* deniz */}
          <path d={SEA} fill="var(--color-is)" />
          <path d={COAST} fill="none" stroke="currentColor" strokeWidth={1.4} strokeOpacity={0.7} />
          <path d={COAST} fill="none" stroke="currentColor" strokeWidth={0.6} strokeOpacity={0.25} transform="translate(-7 2)" />
          {WAVES.map(([x, y], i) => (
            <path
              key={i}
              d={`M${x},${y} q5,-4 10,0 t10,0`}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.3}
              strokeWidth={0.9}
              strokeLinecap="round"
            />
          ))}

          {/* yollar */}
          {ROADS.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="currentColor" strokeOpacity={0.16} strokeWidth={1.2} strokeLinecap="round" />
          ))}
        </g>

        {/* yer adları */}
        <text x="56" y="128" fontSize="30" fill="currentColor" fillOpacity={0.55} style={{ fontFamily: "var(--font-grenze)" }}>
          Marmara
        </text>
        <g className="text-krom">
          <Label x={226} y={70}>Haydarpaşa</Label>
          <Label x={112} y={318} italic>Moda</Label>
          <Label x={176} y={234} size={10}>Kadıköy İskelesi</Label>
          <Label x={362} y={204} size={10}>Söğütlüçeşme</Label>
          <Label x={430} y={58} size={13}>Acıbadem</Label>
          <Label x={300} y={384} size={10}>Kadıköy</Label>
        </g>

        {/* iskele ve istasyon işaretleri */}
        <rect x="173" y="201" width="9" height="9" fill="none" stroke="currentColor" strokeWidth={1.2} />
        <circle cx="362" cy="180" r="4" fill="var(--color-murekkep)" stroke="currentColor" strokeWidth={1.2} />

        {/* rota */}
        <use
          href="#karinca-rota"
          mask="url(#rota-maske)"
          fill="none"
          stroke="var(--color-stencil-glow)"
          strokeWidth={1.4}
          strokeDasharray="2 6"
          strokeLinecap="round"
        />

        {/* stüdyo: hazine haritası çarpısı */}
        <g transform="translate(512 126)">
          <motion.g
            stroke="var(--color-stencil-ink)"
            strokeWidth={3}
            strokeLinecap="round"
            style={reduce ? undefined : { scale: markScale, opacity: arrived }}
          >
            <path d="M-9,-9 L9,9 M9,-9 L-9,9" />
          </motion.g>
        </g>
        <text x="530" y="156" fontSize="30" fill="currentColor" textAnchor="middle" style={{ fontFamily: "var(--font-grenze)" }}>
          Karınca
        </text>

        {/* karıncalar */}
        <motion.g className="text-stencil-glow" style={reduce ? undefined : { opacity: arrived }}>
          {ants.map((i) =>
            reduce ? (
              <StaticAnt key={i} t={0.18 + i * 0.16} />
            ) : (
              <g key={i}>
                <g transform="rotate(90) scale(0.32) translate(-20 -28)">
                  <g className="map-ant-a">
                    <AntShape frame={0} strokeWidth={2} />
                  </g>
                  <g className="map-ant-b">
                    <AntShape frame={1} strokeWidth={2} />
                  </g>
                </g>
                <animateMotion dur="11s" repeatCount="indefinite" rotate="auto" begin={`${-i * 2.1}s`} keyPoints="0;1" keyTimes="0;1" calcMode="linear">
                  <mpath href="#karinca-rota" />
                </animateMotion>
              </g>
            )
          )}
        </motion.g>

        {/* pusula */}
        <g transform="translate(528 360) scale(0.72)" className="text-kemik" opacity={0.75}>
          <CompassRose />
        </g>

        <text x="22" y="422" fontSize="9" fill="currentColor" fillOpacity={0.45} style={{ fontFamily: "var(--font-martian)" }}>
          Temsili harita, ölçeksizdir
        </text>
      </svg>
    </figure>
  );
}

/** Hareket azaltma açıkken: karıncalar rota üstünde sabit durur. */
function StaticAnt({ t }: { t: number }) {
  // Rotanın kabaca örneklenmiş noktaları (yön için bir sonraki noktaya bakılıyor)
  const pts: [number, number][] = [
    [178, 206], [230, 220], [282, 214], [330, 192], [362, 180], [410, 174], [452, 150], [504, 128],
  ];
  const f = t * (pts.length - 1);
  const k = Math.min(Math.floor(f), pts.length - 2);
  const r = f - k;
  const [x1, y1] = pts[k];
  const [x2, y2] = pts[k + 1];
  const x = x1 + (x2 - x1) * r;
  const y = y1 + (y2 - y1) * r;
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI + 90;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(0.32) translate(-20 -28)`}>
      <AntShape frame={0} strokeWidth={2} />
    </g>
  );
}
