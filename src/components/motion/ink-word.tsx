"use client";

import { useRef, type ElementType } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * Sitenin hareket dili: stencil → mürekkep. Kelime önce mor stencil konturu olarak durur,
 * kaydırdıkça soldan sağa mürekkeple dolar. `progress` verilmezse kendi kaydırmasını izler.
 */
export function InkWord({
  text,
  as: Tag = "span",
  className,
  inkClassName = "text-kemik",
  progress,
  range = ["start 85%", "start 35%"],
  lang,
  id,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  inkClassName?: string;
  progress?: MotionValue<number>;
  range?: [string, string];
  lang?: string;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    // motion'ın offset tipi string şablonlarını daraltıyor, burada güvenli
    offset: range as never,
  });
  const p = progress ?? scrollYProgress;
  // Üst/alt payı negatif: Ü, İ noktaları ve Ş, Ç çengelleri satır kutusunun dışına taşıyor, kırpılmasın
  const clip = useTransform(p, [0, 1], ["inset(-0.4em 100% -0.4em 0)", "inset(-0.4em 0% -0.4em 0)"]);

  return (
    <Tag ref={ref} id={id} lang={lang} className={cn("relative block", className)}>
      <span aria-hidden className="block text-transparent [-webkit-text-stroke:1.5px_var(--color-stencil-glow)]">
        {text}
      </span>
      <motion.span
        aria-hidden
        className={cn("absolute inset-0 block", inkClassName)}
        style={{ clipPath: reduce ? "none" : clip }}
      >
        {text}
      </motion.span>
      <span className="sr-only">{text}</span>
    </Tag>
  );
}
