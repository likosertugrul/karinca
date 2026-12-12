"use client";

import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { Heart } from "lucide-react";
import { getMyFavoriteIds, toggleFavorite } from "@/app/hesabim/actions";
import { authClient } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

/* Favori id'leri sayfa başına bir kez yüklenir, tüm kartlar aynı kümeyi paylaşır. */
let ids = new Set<string>();
let loadedFor: string | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const EMPTY = new Set<string>();

function setIds(next: Set<string>) {
  ids = next;
  emit();
}

export function FavoriteButton({ productId, productName }: { productId: string; productName: string }) {
  const router = useRouter();
  const { data } = authClient.useSession();
  const userId = data?.user.id ?? null;
  const favorites = useSyncExternalStore(subscribe, () => ids, () => EMPTY);
  const active = favorites.has(productId);

  useEffect(() => {
    if (!userId) {
      if (loadedFor) {
        loadedFor = null;
        setIds(new Set());
      }
      return;
    }
    if (loadedFor === userId) return;
    loadedFor = userId;
    getMyFavoriteIds().then((list) => setIds(new Set(list)));
  }, [userId]);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? `${productName}: favorilerden çıkar` : `${productName}: favorilere ekle`}
      onClick={async (e) => {
        e.preventDefault();
        if (!userId) {
          router.push(`/giris?sonra=${encodeURIComponent(window.location.pathname)}`);
          return;
        }
        const next = new Set(ids);
        if (active) next.delete(productId);
        else next.add(productId);
        setIds(next); // iyimser güncelleme
        const { ok } = await toggleFavorite(productId, !active);
        if (!ok) {
          const back = new Set(ids);
          if (active) back.add(productId);
          else back.delete(productId);
          setIds(back);
        }
      }}
      className={cn(
        "absolute top-2 right-2 z-10 grid size-10 place-items-center rounded-full transition-[color,background-color,transform] active:scale-90",
        active ? "text-stencil-ink" : "text-kemik/55 hover:bg-kemik/5 hover:text-kemik"
      )}
    >
      <Heart className={cn("size-5 transition-transform", active && "scale-110 fill-current")} aria-hidden />
    </button>
  );
}
