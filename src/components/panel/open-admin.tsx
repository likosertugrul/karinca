"use client";

import { setDemoFeature } from "@/app/panel/studyo/actions";
import { ConfirmButton } from "./admin-ui";

type Key = "openAdminSignup" | "openPanel";

const COPY: Record<Key, { title: string; on: string; off: string; confirmOn: string; confirmOff: string }> = {
  openPanel: {
    title: "Girişsiz panel",
    on: "Açık: siteye giren herkes giriş yapmadan paneli açıp değiştirebiliyor.",
    off: "Kapalı: panel için yönetici ya da sanatçı hesabıyla giriş gerekiyor.",
    confirmOn: "Panel herkese açılacak.",
    confirmOff: "Panel yalnızca girişle açılacak.",
  },
  openAdminSignup: {
    title: "Kayıt olan herkes yönetici",
    on: "Açık: yeni kayıt olan herkes yönetici oluyor.",
    off: "Kapalı: yeni kayıtlar müşteri olarak açılıyor.",
    confirmOn: "Kayıt olan herkes yönetici olacak.",
    confirmOff: "Yeni kayıtlar müşteri olarak açılacak.",
  },
};

/** GEÇİCİ (demo): Stüdyo sekmesinin altında sunum ayarlarını açıp kapatır. Yalnızca demo modunda gösterilir. */
export function DemoToggles({ value }: { value: Record<Key, boolean> }) {
  return (
    <div className="divide-y divide-murekkep/15">
      {(Object.keys(COPY) as Key[]).map((key) => {
        const c = COPY[key];
        const on = value[key];
        return (
          <div key={key} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0">
            <p className="min-w-0 flex-1 basis-72 text-murekkep/75">
              <strong className="block font-semibold text-murekkep">{c.title}</strong>
              {on ? c.on : c.off}
            </p>
            <ConfirmButton
              label={on ? "Kapat" : "Aç"}
              confirm={on ? c.confirmOff : c.confirmOn}
              tone="plain"
              onConfirm={() => setDemoFeature(key, !on)}
              className="shrink-0 [&_button]:border-murekkep/40 [&_button]:text-murekkep [&_span]:text-murekkep/75"
            />
          </div>
        );
      })}
    </div>
  );
}
