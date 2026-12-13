"use client";

import { setOpenAdminSignup } from "@/app/panel/studyo/actions";
import { ConfirmButton } from "./admin-ui";

/** GEÇİCİ (demo): Stüdyo sekmesinin altında "kayıt olan herkes yönetici" ayarını açıp kapatır. */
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
