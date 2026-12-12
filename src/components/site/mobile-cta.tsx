import Link from "next/link";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import type { WeekHours } from "@/lib/settings/defaults";
import { cn } from "@/lib/utils";
import { HideOn } from "./hide-on";
import { OpenStatus } from "./open-status";

/** Yalnızca mobilde: altta sabit randevu çubuğu. Randevu, panel, sepet ve ödeme sayfalarında gizli (kendi alt düğmeleri var). */
export function MobileCta({ hours }: { hours: WeekHours }) {
  const bar = <Bar hours={hours} />;
  return (
    <Suspense fallback={bar}>
      <HideOn prefixes={["/randevu", "/panel", "/sepet", "/odeme"]}>{bar}</HideOn>
    </Suspense>
  );
}

function Bar({ hours }: { hours: WeekHours }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-kemik/10 bg-murekkep/95 px-4 py-3 backdrop-blur-md md:hidden">
      <OpenStatus hours={hours} className="min-w-0 flex-1 text-[0.7rem] leading-tight" />
      <Link href="/randevu" className={cn(buttonVariants(), "shrink-0")}>
        Randevu al
      </Link>
    </div>
  );
}
