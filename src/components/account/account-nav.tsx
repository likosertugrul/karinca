"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Ant } from "@/components/brand/ant";
import { useIsStaff } from "@/components/site/panel-link";
import { authClient } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/hesabim", label: "Profil" },
  { href: "/hesabim/randevular", label: "Randevular" },
  { href: "/hesabim/siparisler", label: "Siparişler" },
  { href: "/hesabim/adresler", label: "Adresler" },
  { href: "/hesabim/favoriler", label: "Favoriler" },
  { href: "/hesabim/guvenlik", label: "Güvenlik" },
];

/** Hesap menüsü. Bulunduğun sayfayı küçük bir karınca gösterir. Mobilde yatay kayar. */
export function AccountNav() {
  const pathname = usePathname();
  const staff = useIsStaff();
  return (
    <nav aria-label="Hesap menüsü" className="-mx-5 overflow-x-auto px-5 lg:mx-0 lg:overflow-visible lg:px-0">
      <ul className="flex gap-1 border-b border-kemik/10 lg:flex-col lg:gap-0 lg:border-b-0 lg:border-l">
        {ITEMS.map((item) => {
          const current = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "relative flex items-center gap-2 px-3 py-3 text-sm font-semibold tracking-[0.06em] whitespace-nowrap uppercase transition-colors [font-variation-settings:'wdth'_75] lg:py-2.5 lg:pl-6",
                  current ? "text-kemik" : "text-kemik/60 hover:text-kemik"
                )}
              >
                {current && (
                  <Ant
                    aria-hidden
                    className="absolute bottom-0 left-1/2 h-4 w-3 -translate-x-1/2 translate-y-1/2 rotate-90 text-stencil-glow lg:top-1/2 lg:bottom-auto lg:left-0 lg:-translate-y-1/2 lg:rotate-180"
                  />
                )}
                {item.label}
              </Link>
            </li>
          );
        })}
        {staff && (
          <li className="lg:mt-4 lg:border-t lg:border-kemik/10 lg:pt-4">
            <Link
              href="/panel"
              className="flex items-center gap-2 px-3 py-3 text-sm font-semibold tracking-[0.06em] whitespace-nowrap text-stencil-ink uppercase transition-colors [font-variation-settings:'wdth'_75] hover:text-kemik lg:py-2.5 lg:pl-6"
            >
              Stüdyo paneli →
            </Link>
          </li>
        )}
        <li className={cn(!staff && "lg:mt-4 lg:border-t lg:border-kemik/10 lg:pt-4")}>
          <SignOutLink />
        </li>
      </ul>
    </nav>
  );
}

function SignOutLink() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        await authClient.signOut();
        router.replace("/");
        router.refresh();
      }}
      className="flex items-center gap-2 px-3 py-3 text-sm font-semibold tracking-[0.06em] whitespace-nowrap text-kemik/60 uppercase transition-colors [font-variation-settings:'wdth'_75] hover:text-kemik lg:py-2.5 lg:pl-6"
    >
      {pending ? "Çıkış yapılıyor…" : "Çıkış yap"}
    </button>
  );
}
