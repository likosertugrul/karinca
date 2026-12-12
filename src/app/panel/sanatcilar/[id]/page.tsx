import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PanelNote, PaperCard } from "@/components/panel/admin-ui";
import { ArtistDanger, ArtistForm, ArtistHoursForm, TimeOffForm, TimeOffRemove } from "@/components/panel/artist-forms";
import { formatDayLong, istanbulDate } from "@/lib/booking/time";
import { adminArtist } from "@/lib/panel/admin-data";
import { requireAdmin } from "@/lib/panel/auth";
import { getSettings } from "@/lib/settings";
import type { WeekHours } from "@/lib/settings/defaults";

export const metadata: Metadata = { title: "Sanatçı" };

export default function ArtistAdminPage(props: PageProps<"/panel/sanatcilar/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse bg-is" />}>
      <ArtistAdmin {...props} />
    </Suspense>
  );
}

async function ArtistAdmin({ params, searchParams }: PageProps<"/panel/sanatcilar/[id]">) {
  await connection();
  await requireAdmin("/panel/sanatcilar");
  const { id } = await params;
  const fresh = (await searchParams).yeni === "1";
  const now = new Date();
  const [a, settings] = await Promise.all([adminArtist(id, now), getSettings()]);
  if (!a) notFound();
  const week = settings.hours.map((d, i) => {
    const row = a.hours.find((h) => h.weekday === i);
    if (!row) return d;
    return row.open && row.close ? { open: row.open, close: row.close } : null;
  }) as WeekHours;
  const today = istanbulDate(now);

  return (
    <div className="space-y-10">
      <div>
        <Link href="/panel/sanatcilar" className="font-mono text-[0.7rem] tracking-[0.12em] text-krom uppercase hover:text-kemik">
          ← Sanatçılar
        </Link>
        <h1 className="poster mt-3 text-[clamp(2.5rem,1.5rem+4vw,4.5rem)] leading-none">{a.name}</h1>
        <p className="mt-3 font-mono text-sm text-kemik/60">{a.appointmentCount} randevu kaydı</p>
      </div>
      {fresh && <PanelNote>Sanatçı eklendi ve randevu sayfasında görünüyor. Saatleri stüdyo saatleriyle aynı; farklıysa aşağıdan değiştir.</PanelNote>}

      <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
        <PaperCard title="Bilgiler">
          <ArtistForm artist={a} />
        </PaperCard>
        <PaperCard title="Çalışma saatleri" aside="İstanbul saati">
          <ArtistHoursForm id={a.id} custom={a.hours.length > 0} value={week} studio={settings.hours} />
        </PaperCard>
      </div>

      <section className="max-w-3xl">
        <h2 className="border-b border-kemik/15 pb-3 text-2xl font-semibold">İzinler</h2>
        {a.timeOff.length === 0 ? (
          <p className="mt-4 text-kemik/55">Yaklaşan izin yok.</p>
        ) : (
          <ul>
            {a.timeOff.map((t) => {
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
        <PaperCard title="İzin ekle" className="mt-6">
          <TimeOffForm artistId={a.id} today={today} />
        </PaperCard>
      </section>

      <section className="max-w-3xl">
        <h2 className="border-b border-kemik/15 pb-3 text-2xl font-semibold">Ekipten çıkar</h2>
        <div className="mt-4">
          <ArtistDanger id={a.id} active={a.active} canDelete={a.appointmentCount === 0} />
        </div>
      </section>
    </div>
  );
}
