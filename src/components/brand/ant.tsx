import type { SVGProps } from "react";

/**
 * Karınca maskotu, Burton çizgisinde: ince uzun ve çizgili karın, eğri dizli uzun bacaklar,
 * ucu spiral kıvrılan antenler. Üstten görünüş, baş yukarı (-y) bakıyor.
 * Cem abinin çizimi gelince bu dosya onun SVG'siyle değişecek.
 *
 * frame: yürüme karesi. 0 ve 1 arasında geçiş yapınca üçlü (tripod) yürüyüş olur.
 */

type Pt = [number, number];
type Leg = { a: Pt[]; b: Pt[] };

// Sol bacaklar. Sağdakiler x → 40 - x aynası. a = öne uzanmış, b = geriye itmiş.
const LEFT_LEGS: Leg[] = [
  // ön: diz yukarı kırılır, ayak öne uzanır
  { a: [[17, 19.5], [12, 15], [9, 7], [7.5, 2.5]], b: [[17, 19.5], [11.5, 17], [7, 12], [5, 9]] },
  // orta: yana açılır
  { a: [[17, 22.5], [10, 19], [4, 17], [1, 13]], b: [[17, 22.5], [10, 24], [4, 28], [1.5, 32]] },
  // arka: uzun, geriye
  { a: [[17, 25.5], [11, 29], [8, 38], [7, 45]], b: [[17, 25.5], [10.5, 28], [4, 35], [2, 41]] },
];

const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [40 - x, y]);
const toPath = (pts: Pt[]) => "M" + pts.map((p) => p.join(",")).join(" L");

// Tripod: sol-ön, sağ-orta, sol-arka birlikte hareket eder.
function legsFor(frame: 0 | 1) {
  const pick = (leg: Leg, forward: boolean) => (forward ? leg.a : leg.b);
  const f = frame === 0;
  return [
    pick(LEFT_LEGS[0], f),
    pick(LEFT_LEGS[1], !f),
    pick(LEFT_LEGS[2], f),
    mirror(pick(LEFT_LEGS[0], !f)),
    mirror(pick(LEFT_LEGS[1], f)),
    mirror(pick(LEFT_LEGS[2], !f)),
  ].map(toPath);
}

const ANTENNA_LEFT = "M18.4,9 C17,4.5 13.5,2.6 11.2,3.4 C9.6,4 10,6.3 11.7,5.9";
const ANTENNA_RIGHT = "M21.6,9 C23,4.5 26.5,2.6 28.8,3.4 C30.4,4 30,6.3 28.3,5.9";

export type AntProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  frame?: 0 | 1;
  /** "solid": dolu gövde (küçük boyutlar). "stencil": yalnızca kontur (hero). */
  variant?: "solid" | "stencil";
  strokeWidth?: number;
};

export function AntShape({ frame = 0, variant = "solid", strokeWidth = 1.1 }: Pick<AntProps, "frame" | "variant" | "strokeWidth">) {
  const fill = variant === "solid" ? "currentColor" : "none";
  return (
    <g fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {legsFor(frame).map((d, i) => (
        <path key={i} d={d} pathLength={1} className="ant-line" />
      ))}
      <path d={ANTENNA_LEFT} pathLength={1} className="ant-line" />
      <path d={ANTENNA_RIGHT} pathLength={1} className="ant-line" />
      {/* baş */}
      <ellipse cx="20" cy="12" rx="3.6" ry="4" fill={fill} pathLength={1} className="ant-line" />
      {/* göğüs */}
      <ellipse cx="20" cy="22.5" rx="2.6" ry="5.2" fill={fill} pathLength={1} className="ant-line" />
      {/* bel */}
      <path d="M20,27.7 L20,30" />
      {/* karın: uzun damla */}
      <path
        d="M20,30 C25.5,31 26.5,40 24.5,47 C23.4,51 21.2,53.5 20,53.5 C18.8,53.5 16.6,51 15.5,47 C13.5,40 14.5,31 20,30 Z"
        fill={fill}
        pathLength={1}
        className="ant-line"
      />
      {/* Burton çizgileri: karında üç kavisli şerit (stencil'de görünür, dolu gövdede kaybolur) */}
      {variant === "stencil" && (
        <>
          <path d="M14.9,37 Q20,39.4 25.1,37" pathLength={1} className="ant-line" />
          <path d="M14.9,42 Q20,44.4 25.1,42" pathLength={1} className="ant-line" />
          <path d="M15.6,47 Q20,49 24.4,47" pathLength={1} className="ant-line" />
        </>
      )}
    </g>
  );
}

export function Ant({ frame = 0, variant = "solid", strokeWidth, ...props }: AntProps) {
  return (
    <svg viewBox="0 0 40 56" aria-hidden="true" focusable="false" {...props}>
      <AntShape frame={frame} variant={variant} strokeWidth={strokeWidth} />
    </svg>
  );
}
