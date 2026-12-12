"use client";

import { motion } from "motion/react";
import { Ant } from "@/components/brand/ant";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * Adım göstergesi: kesikli bir yol üstünde duraklar, karınca bulunduğun adıma yürür.
 * Tamamlanan adımlara tıklayıp geri dönülebilir.
 */
export function StepTrail({
  steps,
  current,
  onSelect,
}: {
  steps: { id: string; label: string }[];
  current: number;
  onSelect: (index: number) => void;
}) {
  const reduce = useReducedMotion();
  const pct = steps.length > 1 ? (current / (steps.length - 1)) * 100 : 0;
  return (
    <nav aria-label="Randevu adımları" className="relative">
      <div aria-hidden className="absolute top-[1.15rem] right-4 left-4 border-t border-dashed border-kemik/25" />
      <motion.div
        aria-hidden
        className="absolute top-[1.15rem] left-4 border-t-2 border-stencil-glow"
        initial={false}
        animate={{ width: `calc((100% - 2rem) * ${pct / 100})` }}
        transition={reduce ? { duration: 0 } : { duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
      />
      <motion.div
        aria-hidden
        className="absolute top-0 -ml-3 w-6"
        initial={false}
        animate={{ left: `calc(1rem + (100% - 2rem) * ${pct / 100})` }}
        transition={reduce ? { duration: 0 } : { duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
      >
        <Ant className="h-6 w-6 -translate-y-3 rotate-90 text-stencil-glow" />
      </motion.div>
      <ol className="relative flex justify-between">
        {steps.map((s, i) => {
          const done = i < current;
          const here = i === current;
          return (
            <li key={s.id} className="flex flex-1 flex-col items-center first:items-start last:items-end">
              <button
                type="button"
                disabled={!done}
                onClick={() => onSelect(i)}
                aria-current={here ? "step" : undefined}
                className={cn("group flex flex-col items-center gap-2 pt-6", i === 0 && "items-start", i === steps.length - 1 && "items-end")}
              >
                <span
                  className={cn(
                    "block size-2.5 rounded-full border-2 transition-colors",
                    here ? "border-stencil-ink bg-stencil-ink" : done ? "border-stencil-glow bg-stencil-glow" : "border-kemik/30 bg-murekkep"
                  )}
                />
                <span
                  className={cn(
                    "font-mono text-[0.65rem] tracking-[0.1em] uppercase transition-colors max-sm:sr-only",
                    here ? "text-kemik" : done ? "text-kemik/70 group-hover:text-kemik" : "text-kemik/35"
                  )}
                >
                  {s.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 font-mono text-[0.7rem] tracking-[0.1em] text-kemik/70 uppercase sm:hidden">
        {current + 1}/{steps.length} · {steps[current]?.label}
      </p>
    </nav>
  );
}
