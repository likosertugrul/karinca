import { Spiral } from "@/components/brand/spiral";

/** Sayfa geçişlerinde: dönen Burton spirali ve çizgili şerit. */
export default function Loading() {
  return (
    <div role="status" className="flex min-h-[60svh] flex-col items-center justify-center gap-6">
      <Spiral className="size-14 animate-[spin_2.4s_linear_infinite] text-stencil-glow" />
      <div aria-hidden className="burton-stripes h-2 w-40 animate-[stripes_0.8s_linear_infinite] bg-[length:22.6px_22.6px]" />
      <p className="font-mono text-xs text-krom">Yükleniyor</p>
    </div>
  );
}
