import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PaperCard } from "@/components/panel/admin-ui";
import { DemoToggles } from "@/components/panel/open-admin";
import { isDemo, openAdminActive, openPanelActive } from "@/lib/demo";
import { TimeOffForm, TimeOffRemove } from "@/components/panel/artist-forms";
import { BookingForm, HoursForm, ShopSettingsForm, StudioInfoForm } from "@/components/panel/studio-forms";
import { formatDayLong, istanbulDate } from "@/lib/booking/time";
import { timeOffList } from "@/lib/panel/admin-data";
import { requireAdmin } from "@/lib/panel/auth";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Stüdyo" };

export default function StudioAdminPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse bg-is" />}>
      <StudioAdmin />
    </Suspense>
  );
}

async function StudioAdmin() {
  await connection();
  await requireAdmin("/panel/studyo");
  const now = new Date();
  const [s, closed] = await Promise.all([getSettings(), timeOffList(null, now)]);

  return (
    <div className="space-y-12">
      <div>
        <h1 className="poster text-[clamp(2.75rem,1.5rem+5vw,5rem)] leading-none">Stüdyo</h1>
        <p className="mt-4 max-w-xl text-kemik/65">Saatler, kapalı günler ve kurallar. Kaydettiğin an sitede geçerli olur.</p>
      </div>

      <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
        <PaperCard title="Çalışma saatleri" aside="İstanbul saati">
          <HoursForm value={s.hours} />
        </PaperCard>

        <section>
          <h2 className="border-b border-kemik/15 pb-3 text-2xl font-semibold">Kapalı günler</h2>
          {closed.length === 0 ? (
            <p className="mt-4 text-kemik/55">Yaklaşan kapalı gün yok. Bayram, tatil ya da tadilat günlerini buradan kapat.</p>
          ) : (
            <ul>
              {closed.map((t) => {
                const from = istanbulDate(t.startsAt);
                const to = istanbulDate(new Date(t.endsAt.getTime() - 1));
                return (
                  <li key={t.id} className="flex items-center gap-4 border-b border-kemik/10 py-3">
                    <span className="flex-1">
                      <span className="font-mono text-sm">{from === to ? formatDayLong(from) : `${formatDayLong(from)} – ${formatDayLong(to)}`}</span>
                      {t.reason && <span className="block text-sm text-kemik/55">{t.reason}</span>}
                    </span>
                    <TimeOffRemove id={t.id} />
                  </li>
                );
              })}
            </ul>
          )}
          <PaperCard title="Kapalı gün ekle" className="mt-6">
            <TimeOffForm today={istanbulDate(now)} />
          </PaperCard>
        </section>
      </div>

      <PaperCard title="Randevu kuralları">
        <BookingForm value={s.booking} />
      </PaperCard>

      <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
        <PaperCard title="Mağaza ve kargo">
          <ShopSettingsForm value={s.shop} />
        </PaperCard>
        <PaperCard title="Adres ve iletişim">
          <StudioInfoForm value={s.studio} />
        </PaperCard>
      </div>

      {isDemo() && (
        <PaperCard title="Demo: geçici ayarlar" aside="Yayından önce ikisi de kapalı olmalı">
          <DemoToggles value={{ openPanel: openPanelActive(s.features), openAdminSignup: openAdminActive(s.features) }} />
        </PaperCard>
      )}
    </div>
  );
}
