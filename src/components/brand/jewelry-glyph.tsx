import type { SVGProps } from "react";
import type { ProductCategory } from "@/lib/db/schema";

/**
 * Takı türleri için stencil çizgisi illüstrasyonlar. Gerçek ürün fotoğrafları gelene kadar
 * kartlarda bunlar duruyor; sonra da fotoğrafsız ürünlerde yedek olarak kalabilir.
 */
const GLYPHS: Record<ProductCategory, React.ReactNode> = {
  // septum clicker: açık halka + menteşeli segment
  septum: (
    <>
      <path d="M30,22 A22,22 0 1 0 70,22" />
      <path d="M30,22 L36,30 M70,22 L64,30" />
      <path d="M36,30 Q50,40 64,30" strokeDasharray="1 3" />
      <circle cx="50" cy="66" r="2.5" />
    </>
  ),
  // labret: düz şaft, disk taban, top uç
  labret: (
    <>
      <path d="M50,26 L50,70" />
      <path d="M36,72 L64,72" />
      <path d="M38,76 L62,76" />
      <circle cx="50" cy="20" r="6" />
    </>
  ),
  // tünel: perspektifte silindir
  tunel: (
    <>
      <ellipse cx="38" cy="50" rx="10" ry="22" />
      <ellipse cx="62" cy="50" rx="10" ry="22" />
      <path d="M38,28 L62,28 M38,72 L62,72" />
      <ellipse cx="62" cy="50" rx="5" ry="14" />
    </>
  ),
  // göbek: kavisli bar, üstte küçük top, altta taş
  gobek: (
    <>
      <path d="M50,24 C60,34 60,56 50,64" />
      <circle cx="50" cy="20" r="4" />
      <path d="M50,64 L42,72 L50,84 L58,72 Z" />
      <path d="M42,72 L58,72 M50,64 L50,84" strokeOpacity={0.5} />
    </>
  ),
  // helix: kulak kıvrımı + halka
  helix: (
    <>
      <path d="M62,18 C40,14 26,34 30,56 C33,72 46,84 58,82" />
      <path d="M62,18 C74,22 78,38 70,50" strokeOpacity={0.5} />
      <circle cx="56" cy="26" r="8" />
    </>
  ),
  // bioplast: esnek, dalgalı şaft + düz disk
  bioplast: (
    <>
      <path d="M50,26 C56,38 44,50 50,62 C54,70 50,72 50,74" />
      <path d="M38,76 L62,76" />
      <path d="M44,22 L56,22" />
    </>
  ),
};

export function JewelryGlyph({ category, ...props }: { category: ProductCategory } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" {...props}>
      {GLYPHS[category]}
    </svg>
  );
}
