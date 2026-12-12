/**
 * Milimetre cetveli: seçilen uzunluk ya da çapı gerçek oranında gösterir.
 * "8 mm ne kadar?" sorusunu fotoğrafsız yanıtlar.
 */
export function SizeRuler({ mm, label, max = 20 }: { mm: number | null; label: string; max?: number }) {
  const W = 320;
  const pad = 10;
  const unit = (W - pad * 2) / max;
  const x = (v: number) => pad + v * unit;
  return (
    <figure className="w-full">
      <svg viewBox={`0 0 ${W} 54`} className="w-full overflow-visible" role="img" aria-label={mm ? `${label}: ${mm} milimetre` : "Ölçü seç"}>
        {/* Seçilen ölçü: köşeli parantez */}
        {mm != null && (
          <g className="text-stencil-ink" stroke="currentColor" fill="none" strokeWidth="1.5">
            <path d={`M${x(0)},10 L${x(0)},4 L${x(mm)},4 L${x(mm)},10`} className="transition-all duration-300" />
            <rect x={x(0)} y={14} width={mm * unit} height={10} fill="currentColor" opacity="0.18" stroke="none" className="transition-all duration-300" />
          </g>
        )}
        <g stroke="currentColor" className="text-kemik/45">
          <line x1={x(0)} x2={x(max)} y1={24} y2={24} strokeWidth="1" />
          {Array.from({ length: max + 1 }, (_, i) => (
            <line key={i} x1={x(i)} x2={x(i)} y1={24} y2={i % 5 === 0 ? 36 : 30} strokeWidth={i % 5 === 0 ? 1.2 : 0.8} />
          ))}
        </g>
        <g className="fill-krom font-mono" fontSize="8" textAnchor="middle">
          {Array.from({ length: max / 5 + 1 }, (_, i) => (
            <text key={i} x={x(i * 5)} y={48}>
              {i * 5}
            </text>
          ))}
        </g>
      </svg>
      <figcaption className="mt-1 flex justify-between font-mono text-[0.68rem] text-krom">
        <span>{label}</span>
        <span className="text-kemik/85">{mm != null ? `${String(mm).replace(".", ",")} mm` : "—"}</span>
      </figcaption>
    </figure>
  );
}

/** "8 mm" / "1,2 mm" → 8 / 1.2 */
export function parseMm(value: string | undefined) {
  if (!value) return null;
  const n = Number(value.replace(",", ".").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}
