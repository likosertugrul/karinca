import Link from "next/link";
import { CompassRose } from "@/components/brand/compass";
import { buttonVariants } from "@/components/ui/button";

/** 404: haritada olmayan yer. Deniz kartında yarıda biten bir rota. */
export default function NotFound() {
  return (
    <div className="grain">
    <section className="mx-auto grid min-h-[70svh] max-w-7xl items-center gap-10 px-5 py-20 md:grid-cols-2 md:px-10">
      <div>
        <p className="font-mono text-xs tracking-[0.14em] text-krom uppercase">404</p>
        <h1 className="display mt-4 text-[clamp(3.5rem,2rem+6vw,6.5rem)]">Burası haritada yok.</h1>
        <p className="mt-6 max-w-sm text-kemik/75">
          Aradığın sayfa taşınmış ya da hiç olmamış. Adresi kontrol et ya da ana sayfadan devam et.
        </p>
        <Link href="/" className={buttonVariants({ className: "mt-8" })}>
          Ana sayfaya dön
        </Link>
      </div>

      <svg viewBox="0 0 400 300" aria-hidden className="w-full text-kemik">
        <rect x="4" y="4" width="392" height="292" fill="var(--color-is)" stroke="currentColor" strokeOpacity={0.3} />
        {[
          [40, 60], [120, 40], [220, 70], [320, 50], [70, 140], [180, 160], [300, 130], [50, 230], [150, 250], [260, 220], [340, 250],
        ].map(([x, y], i) => (
          <path key={i} d={`M${x},${y} q5,-4 10,0 t10,0`} fill="none" stroke="currentColor" strokeOpacity={0.28} strokeLinecap="round" />
        ))}
        <path
          d="M30,270 C90,250 110,190 170,180 C220,172 240,130 270,118"
          fill="none"
          stroke="var(--color-stencil-glow)"
          strokeWidth={1.6}
          strokeDasharray="2 6"
          strokeLinecap="round"
        />
        <text x="282" y="124" fontSize="42" fill="var(--color-stencil-ink)" style={{ fontFamily: "var(--font-grenze)" }}>
          ?
        </text>
        <g transform="translate(330 230) scale(0.6)" opacity={0.7}>
          <CompassRose />
        </g>
      </svg>
    </section>
    </div>
  );
}
