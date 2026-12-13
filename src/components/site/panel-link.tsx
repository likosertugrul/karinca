"use client";

import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

/** Yönetici ve sanatçı mı? Yetkinin asıl kontrolü sunucuda (requireStaff), bu yalnızca bağlantıyı gösterir. */
export function useIsStaff() {
  const { data } = authClient.useSession();
  const role = data?.user.role;
  return role === "admin" || role === "artist";
}

/**
 * Navbar'da stüdyo paneline bağlantı. Personel görür.
 * GEÇİCİ (demo): panel girişsiz açıkken (`openPanel`) herkes görür.
 */
export function PanelLink({ className, onNavigate, openPanel = false }: { className?: string; onNavigate?: () => void; openPanel?: boolean }) {
  const staff = useIsStaff();
  if (!staff && !openPanel) return null;
  return (
    <Link
      href="/panel"
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-2 text-sm font-semibold tracking-[0.06em] text-stencil-ink uppercase transition-colors [font-variation-settings:'wdth'_75] hover:text-kemik",
        className
      )}
    >
      <LayoutGrid className="size-[1.05rem]" aria-hidden />
      Panel
    </Link>
  );
}
