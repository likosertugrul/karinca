"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { Ant } from "@/components/brand/ant";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AccountLink } from "./account-link";
import { CartLink } from "./cart-link";
import { PanelLink } from "./panel-link";
import { NAV_LINKS } from "./nav-links";

/**
 * Sade, sabit navbar. Mobilde tam ekran menü (navbar.gallery → "Full Screen").
 */
export function Navbar({ openPanel = false }: { openPanel?: boolean }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const toggle = toggleRef.current;
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      toggle?.focus();
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-kemik/10 bg-murekkep/85 backdrop-blur-md">
      <nav aria-label="Ana menü" className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-5 md:px-10">
        <Link href="/" className="group flex items-center gap-2" aria-label="Karınca Tattoo ana sayfa">
          <Ant className="h-7 w-5 text-kemik transition-transform duration-300 group-hover:-rotate-12" />
          <span className="display text-[1.9rem] leading-none text-kemik">Karınca</span>
        </Link>

        <ul className="ml-auto hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="text-sm font-semibold tracking-[0.06em] text-kemik/75 uppercase transition-colors [font-variation-settings:'wdth'_75] hover:text-kemik"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <PanelLink openPanel={openPanel} className="hidden md:flex" />
        <AccountLink className="ml-auto md:ml-0" />
        <CartLink className="-ml-2" />

        <Link href="/randevu" className={cn(buttonVariants({ size: "sm" }), "hidden md:inline-flex")}>
          Randevu al
        </Link>

        <button
          ref={toggleRef}
          type="button"
          className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "-mr-2 md:hidden")}
          aria-expanded={open}
          aria-controls="mobil-menu"
          aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>

      {/* Header'daki backdrop-blur, fixed menünün kapsayıcısını header yapıyor: bottom-0 yerine sabit yükseklik */}
      {open && (
        <div
          id="mobil-menu"
          ref={menuRef}
          className="fixed inset-x-0 top-16 z-50 flex h-[calc(100dvh-4rem)] flex-col overflow-y-auto bg-murekkep px-5 pt-8 pb-10 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} className="poster block py-2 text-[3.25rem] text-kemik">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <PanelLink openPanel={openPanel} onNavigate={() => setOpen(false)} className="mt-6 text-base" />
          <Link
            href="/randevu"
            onClick={() => setOpen(false)}
            className={cn(buttonVariants({ size: "lg" }), "mt-auto w-full")}
          >
            Randevu al
          </Link>
        </div>
      )}
    </header>
  );
}
