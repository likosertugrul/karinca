"use client";

import Link from "next/link";
import { UserRound } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

/**
 * Navbar'daki hesap bağlantısı. Oturum istemcide okunur (sayfalar statik kalsın diye).
 * Oturum bilinene kadar yalnızca ikon görünür, yer değiştirmez.
 */
export function AccountLink({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  const { data, isPending } = authClient.useSession();
  const signedIn = Boolean(data?.user);
  const first = data?.user.name.split(" ")[0];
  return (
    <Link
      href={signedIn ? "/hesabim" : "/giris"}
      onClick={onNavigate}
      aria-label={signedIn ? "Hesabım" : "Giriş yap"}
      className={cn(
        "flex items-center gap-2 text-sm font-semibold tracking-[0.06em] text-kemik/75 uppercase transition-colors [font-variation-settings:'wdth'_75] hover:text-kemik",
        className
      )}
    >
      <UserRound className="size-[1.15rem]" aria-hidden />
      <span aria-hidden className={cn("max-w-[9ch] truncate", isPending && "invisible")}>
        {signedIn ? first : "Giriş"}
      </span>
    </Link>
  );
}
