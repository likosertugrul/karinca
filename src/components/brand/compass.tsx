import type { SVGProps } from "react";

/** Eski deniz haritası pusulası. Kuzey "K" ile işaretli. */
export function CompassRose(props: SVGProps<SVGGElement>) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth={1} {...props}>
      <circle r="34" />
      <circle r="28" strokeDasharray="1.5 3" />
      {/* ara yönler */}
      <path d="M0,-20 L5,0 L0,20 L-5,0 Z" transform="rotate(45)" opacity={0.55} />
      {/* ana yönler: kuzey dolu */}
      <path d="M0,-40 L6,0 L-6,0 Z" fill="currentColor" />
      <path d="M0,40 L6,0 L-6,0 Z" />
      <path d="M-40,0 L0,6 L0,-6 Z" />
      <path d="M40,0 L0,6 L0,-6 Z" />
      <circle r="2.5" fill="currentColor" />
      <text
        y="-46"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontSize="13"
        style={{ fontFamily: "var(--font-grenze)" }}
      >
        K
      </text>
    </g>
  );
}

export function Compass({ size = 120, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg viewBox="-60 -64 120 120" width={size} height={size} aria-hidden="true" focusable="false" {...props}>
      <CompassRose />
    </svg>
  );
}
