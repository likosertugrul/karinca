"use client";

import { useEffect, type ComponentProps } from "react";
import { animate, useMotionValue } from "motion/react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { InkWord } from "./ink-word";

/** Sayfa açılırken kendiliğinden mürekkeplenen InkWord (sayfanın en üstündeki başlıklar için). */
export function AutoInkWord({ delay = 0.15, ...props }: Omit<ComponentProps<typeof InkWord>, "progress" | "range"> & { delay?: number }) {
  const reduce = useReducedMotion();
  const progress = useMotionValue(0);
  useEffect(() => {
    if (reduce) {
      progress.set(1);
      return;
    }
    const controls = animate(progress, 1, { duration: 1.1, delay, ease: [0.65, 0, 0.35, 1] });
    return () => controls.stop();
  }, [reduce, delay, progress]);
  return <InkWord {...props} progress={progress} />;
}
