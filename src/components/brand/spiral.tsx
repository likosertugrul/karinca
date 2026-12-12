import type { SVGProps } from "react";

/** Burton spirali: arşimet spirali, yükleniyor göstergesinde döner. */
function spiralPath(turns = 3.25, steps = 160, maxR = 22) {
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * turns * Math.PI * 2;
    const r = (i / steps) * maxR;
    const x = (r * Math.cos(t)).toFixed(2);
    const y = (r * Math.sin(t)).toFixed(2);
    d += (i === 0 ? "M" : " L") + x + "," + y;
  }
  return d;
}

const D = spiralPath();

export function Spiral(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="-25 -25 50 50" aria-hidden="true" focusable="false" {...props}>
      <path d={D} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}
