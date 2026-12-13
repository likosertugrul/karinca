"use client";

import { setOpenAdminSignup } from "@/app/panel/studyo/actions";
import { ConfirmButton } from "./admin-ui";

/** GEÇİCİ (demo): "kayıt olan herkes yönetici" açıkken her panel sayfasının üstünde durur. */
export function OpenAdminBanner() {
  return (
    <div role="status" className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-2 border-stencil bg-stencil/15 px-5 py-4">
      <p className="min-w-0 flex-1 basis-80 text-[0.95rem] text-kemik">
        <strong className="font-semibold">Geçici ayar açık:</strong> siteye kayıt olan herkes yönetici oluyor ve bu paneli görüyor.
        Gereken kişiler hesap açınca kapat.
      </p>
      <ConfirmButton
        label="Kapat"
        confirm="Yeni kayıtlar müşteri olarak açılacak."
        tone="plain"
        onConfirm={() => setOpenAdminSignup(false)}
        className="shrink-0"
      />
    </div>
  );
}

/** Stüdyo sekmesinde ayarın durumu; kapalıyken yeniden açmak için. */
export function OpenAdminToggle({ on }: { on: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <p className="min-w-0 flex-1 basis-72 text-murekkep/75">
        {on ? "Açık: yeni kayıt olan herkes yönetici oluyor." : "Kapalı: yeni kayıtlar müşteri olarak açılıyor."} Yalnızca demo modunda çalışır.
      </p>
      <ConfirmButton
        label={on ? "Kapat" : "Aç"}
        confirm={on ? "Yeni kayıtlar müşteri olarak açılacak." : "Kayıt olan herkes yönetici olacak."}
        tone="plain"
        onConfirm={() => setOpenAdminSignup(!on)}
        className="shrink-0 [&_button]:border-murekkep/40 [&_button]:text-murekkep [&_span]:text-murekkep/75"
      />
    </div>
  );
}
