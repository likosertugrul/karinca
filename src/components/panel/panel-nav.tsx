"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ant } from "@/components/brand/ant";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/panel", label: "Randevular", admin: false },
  { href: "/panel/magaza", label: "Mağaza", admin: true },
  { href: "/panel/sanatcilar", label: "Sanatçılar", admin: true },
  { href: "/panel/studyo", label: "Stüdyo", admin: true },
];

/** Panel sekmeleri. Sanatçı yalnızca Randevular'ı görür. Bulunduğun sekmenin altında karınca durur. */
export function PanelNav({ isAdmin, name }: { isAdmin: boolean; name: string }) {
  const pathname = usePathname();
  const current = (href: string) => (href === "/panel" ? pathname === "/panel" || pathname.startsWith("/panel/randevu") : pathname.startsWith(href));
  const tabs = TABS.filter((t) => isAdmin || !t.admin);
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 border-b border-kemik/15">
      <nav aria-label="Panel" className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
        <ul className="flex gap-1">
          {tabs.map((t) => {
            const on = current(t.href);
            return (
              <li key={t.href}>
                <Link
                  href={t.href}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "relative block px-3 pt-2 pb-3.5 text-sm font-semibold tracking-[0.06em] whitespace-nowrap uppercase transition-colors [font-variation-settings:'wdth'_75] first:pl-0",
                    on ? "text-kemik" : "text-kemik/55 hover:text-kemik"
                  )}
                >
                  {t.label}
                  {on && <Ant aria-hidden className="absolute bottom-0 left-1/2 h-4 w-3 -translate-x-1/2 translate-y-1/2 rotate-90 text-stencil-glow" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <p className="hidden pb-3.5 font-mono text-[0.7rem] tracking-[0.1em] text-krom uppercase sm:block">
        {name} · {isAdmin ? "yönetici" : "sanatçı"}
      </p>
    </div>
  );
}
