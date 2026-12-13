"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

const ITEM =
  "block w-full px-4 py-2.5 text-left text-sm font-semibold tracking-[0.06em] uppercase transition-colors [font-variation-settings:'wdth'_75] hover:bg-kemik/5 hover:text-kemik focus-visible:bg-kemik/5 focus-visible:outline-none";

/**
 * Navbar'daki hesap düğmesi. Oturum istemcide okunur (sayfalar statik kalsın diye).
 * Girişsizken "Giriş" bağlantısı; girişliyken açılır menü: Hesabım, (personelse) Stüdyo paneli, Çıkış yap.
 * Oturum bilinene kadar yalnızca ikon görünür, yer değiştirmez.
 */
export function AccountLink({ className }: { className?: string }) {
  const { data, isPending } = authClient.useSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const base = cn(
    "flex items-center gap-2 text-sm font-semibold tracking-[0.06em] text-kemik/75 uppercase transition-colors [font-variation-settings:'wdth'_75] hover:text-kemik",
    className
  );

  const user = data?.user;
  if (!user) {
    return (
      <Link href="/giris" aria-label="Giriş yap" className={base}>
        <UserRound className="size-[1.15rem]" aria-hidden />
        <span aria-hidden className={cn(isPending && "invisible")}>Giriş</span>
      </Link>
    );
  }

  const staff = user.role === "admin" || user.role === "artist";
  const close = () => setOpen(false);

  return (
    <div ref={wrap} className={cn("relative", className)}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label="Hesap menüsü"
        onClick={() => setOpen((v) => !v)}
        className={cn(base, "ml-0")}
      >
        <UserRound className="size-[1.15rem]" aria-hidden />
        <span aria-hidden className="max-w-[9ch] truncate">{user.name.split(" ")[0]}</span>
        <ChevronDown aria-hidden className={cn("size-3.5 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div id={menuId} className="absolute top-[calc(100%+0.9rem)] right-0 z-50 w-60 border border-kemik/15 bg-is py-2 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.7)]">
          <div className="border-b border-kemik/10 px-4 pt-1 pb-3">
            <p className="truncate font-semibold text-kemik">{user.name}</p>
            <p className="truncate font-mono text-xs text-kemik/50">{user.email}</p>
          </div>
          <ul className="pt-1">
            <li>
              <Link href="/hesabim" onClick={close} className={cn(ITEM, "text-kemik/75")}>Hesabım</Link>
            </li>
            <li>
              <Link href="/hesabim/randevular" onClick={close} className={cn(ITEM, "text-kemik/75")}>Randevularım</Link>
            </li>
            {staff && (
              <li>
                <Link href="/panel" onClick={close} className={cn(ITEM, "text-stencil-ink")}>Stüdyo paneli</Link>
              </li>
            )}
            <li className="mt-1 border-t border-kemik/10 pt-1">
              <button
                type="button"
                disabled={leaving}
                className={cn(ITEM, "text-kemik/75")}
                onClick={async () => {
                  setLeaving(true);
                  await authClient.signOut();
                  setLeaving(false);
                  close();
                  router.replace("/");
                  router.refresh();
                }}
              >
                {leaving ? "Çıkış yapılıyor…" : "Çıkış yap"}
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
