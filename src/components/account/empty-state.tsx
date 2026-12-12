import type { ReactNode } from "react";
import { Ant } from "@/components/brand/ant";

/** Boş liste: tek başına yürüyen bir karınca ve ne yapılabileceği. */
export function EmptyState({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="relative overflow-hidden border border-dashed border-kemik/20 px-6 py-14 text-center sm:px-10">
      <div aria-hidden className="mx-auto flex w-40 items-end justify-center gap-5">
        <span className="h-px flex-1 border-t border-dashed border-stencil-glow/50" />
        <Ant className="h-9 w-6 rotate-90 text-stencil-glow" variant="stencil" />
      </div>
      <h2 className="mt-6 text-xl font-semibold">{title}</h2>
      <div className="mx-auto mt-2 max-w-sm text-kemik/70">{children}</div>
      {action && <div className="mt-7 flex justify-center">{action}</div>}
    </div>
  );
}

export function SectionTitle({ children, description }: { children: ReactNode; description?: ReactNode }) {
  return (
    <div className="mb-8">
      <h2 className="poster text-[clamp(2rem,1.5rem+2vw,3rem)] leading-none">{children}</h2>
      {description && <p className="mt-3 max-w-xl text-kemik/70">{description}</p>}
    </div>
  );
}
