"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

/**
 * Çerez bilgilendirmesi. Şu an yalnızca zorunlu çerez var, o yüzden onay değil bilgi:
 * tek düğme. İstatistik çerezi eklenirse buraya "Kabul et / Reddet" gelir ve
 * reddetmek varsayılan olur (bkz. docs/tasarim.md, KVKK).
 */
const KEY = "karinca:cerez";
const VERSION = "1";

const listeners = new Set<() => void>();
function subscribe(l: () => void) {
  listeners.add(l);
  window.addEventListener("storage", l);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", l);
  };
}
function read() {
  try {
    return localStorage.getItem(KEY) === VERSION;
  } catch {
    return true; // depolama kapalıysa her sayfada göstermeyelim
  }
}

export function CookieNotice() {
  // Sunucuda "görüldü" kabul edilir: bant yalnızca istemcide, gerekiyorsa belirir
  const seen = useSyncExternalStore(subscribe, read, () => true);
  if (seen) return null;

  return (
    <div
      role="region"
      aria-label="Çerez bilgilendirmesi"
      className="fixed inset-x-3 bottom-[5.5rem] z-40 border border-kemik/15 bg-is p-4 shadow-[0_20px_40px_-20px_rgb(0_0_0/0.9)] sm:inset-x-auto sm:left-5 sm:max-w-sm md:bottom-5"
    >
      <p className="text-sm text-kemik/85">
        Sitede yalnızca çalışması için gereken çerezler var (oturum gibi). Reklam ya da takip çerezi kullanmıyoruz.{" "}
        <Link href="/cerez-politikasi" className="font-semibold text-stencil-ink underline-offset-4 hover:underline">
          Ayrıntılar
        </Link>
      </p>
      <button
        type="button"
        onClick={() => {
          try {
            localStorage.setItem(KEY, VERSION);
          } catch {}
          listeners.forEach((l) => l());
        }}
        className="mt-3 h-9 rounded-sm border border-kemik/40 px-3.5 text-xs font-bold tracking-[0.04em] text-kemik uppercase transition-colors [font-variation-settings:'wdth'_75] hover:border-kemik hover:bg-kemik/5"
      >
        Anladım
      </button>
    </div>
  );
}
