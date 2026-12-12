"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform, type UseScrollOptions } from "motion/react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

type Range = [number, number];

/**
 * Kaydırmaya bağlı hareket. Öğe ekrana girerken `from`, çıkarken `to` değerinde olur.
 * offset="page": sayfanın ilk ~900px'lik kaydırmasına bağlı (hero gibi en üstteki öğeler için).
 */
export function Parallax({
  children,
  className,
  y,
  x,
  rotate,
  scale,
  opacity,
  offset = "through",
}: {
  children: ReactNode;
  className?: string;
  y?: Range;
  x?: Range;
  rotate?: Range;
  scale?: Range;
  opacity?: Range;
  offset?: "through" | "page";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const offsets: UseScrollOptions["offset"] = ["start end", "end start"];
  const { scrollYProgress, scrollY } = useScroll({ target: ref, offset: offsets });
  const pageProgress = useTransform(scrollY, [0, 900], [0, 1]);
  const progress = offset === "page" ? pageProgress : scrollYProgress;

  const ty = useTransform(progress, [0, 1], y ?? [0, 0]);
  const tx = useTransform(progress, [0, 1], x ?? [0, 0]);
  const tr = useTransform(progress, [0, 1], rotate ?? [0, 0]);
  const ts = useTransform(progress, [0, 1], scale ?? [1, 1]);
  const to = useTransform(progress, [0, 1], opacity ?? [1, 1]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={reduce ? undefined : { y: ty, x: tx, rotate: rotate ? tr : undefined, scale: ts, opacity: to }}
    >
      {children}
    </motion.div>
  );
}
