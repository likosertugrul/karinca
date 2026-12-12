import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { QuoteForm, StatusActions } from "@/components/panel/appointment-actions";
import { artistsFor, getActiveArtists } from "@/lib/booking/data";
import { DEPOSIT_LABELS, STATUS_LABELS } from "@/lib/booking/policy";
import { formatDateTime, formatDayLong } from "@/lib/booking/time";
import { formatPrice } from "@/lib/money";
import { requireStaff } from "@/lib/panel/auth";
import { panelAppointment } from "@/lib/panel/data";
import { formatTrPhone } from "@/lib/phone";

export default function PanelRandevuPage(props: PageProps<"/panel/randevu/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse bg-is" />}>
      <Detail {...props} />
    </Suspense>
  );
}

const PART = { ogle: "öğlen", aksam: "akşam", farketmez: "fark etmez" } as const;

async function Detail({ params }: PageProps<"/panel/randevu/[id]">) {
  const { id } = await params;
  await connection();
  const staff = await requireStaff(`/panel/randevu/${id}`);
  const row = await panelAppointment(staff, id);
  if (!row) notFound();
  const { a, service, artist, jewelry } = row;
  const artistOptions = a.artistId ? [] : artistsFor(service, await getActiveArtists()).map((x) => ({ id: x.id, name: x.name }));
  const isPast = Boolean(a.startsAt && a.startsAt < new Date());

  const info: [string, React.ReactNode][] = [
    ["Durum", `${STATUS_LABELS[a.status]} · ${DEPOSIT_LABELS[a.depositStatus]}`],
    ["Hizmet", service.name],
    ["Sanatçı", artist ? `${artist.name}${a.anyArtist ? " (stüdyo atadı)" : ""}` : "Stüdyoya bırakıldı: yanıtlarken seç"],
    ["Zaman", a.startsAt ? formatDateTime(a.startsAt) : null],
    ["Uygun günler", a.preferredDays?.length ? a.preferredDays.map((d) => `${formatDayLong(d.date)} (${PART[d.part]})`).join(", ") : null],
    ["Müşteri", a.customerName],
    ["E-posta", <a key="e" href={`mailto:${a.customerEmail}`} className="text-stencil-ink underline-offset-4 hover:underline">{a.customerEmail}</a>],
    ["Telefon", a.customerPhone ? <a key="t" href={`tel:${a.customerPhone}`} className="font-mono">{formatTrPhone(a.customerPhone)}</a> : null],
    ["Yaş", a.declaredAge ? `${a.declaredAge}${a.ageDeclaration === "veli_eslik" ? ` · veli: ${a.guardianName}, ${formatTrPhone(a.guardianPhone)}` : ""}` : null],
    ["Bölge", a.placement],
    ["Boyut", a.sizeCm],
    ["Takı", jewelry ? `${jewelry.name}${jewelry.priceKurus ? ` · ${formatPrice(jewelry.priceKurus)}` : ""}` : null],
    ["Ücret", a.priceKurus ? formatPrice(a.priceKurus) : null],
    ["Kapora", a.depositKurus ? formatPrice(a.depositKurus) : null],
    ["Müşteri notu", a.customerNote],
    ["Stüdyo notu", a.studioNote],
  ];

  return (
    <div className="space-y-10">
      <div>
        <Link href="/panel" className="font-mono text-[0.7rem] tracking-[0.12em] text-krom uppercase hover:text-kemik">
          ← Randevular
        </Link>
        <h1 className="poster mt-3 text-[clamp(2.25rem,1.5rem+3vw,4rem)] leading-none">
          {a.customerName} <span className="font-mono text-[0.45em] tracking-[0.15em] text-kemik/50 normal-case">{a.code}</span>
        </h1>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="space-y-8">
          <dl className="border-t border-kemik/10">
            {info
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 border-b border-kemik/10 py-2.5">
                  <dt className="font-mono text-[0.68rem] tracking-[0.1em] text-krom uppercase">{k}</dt>
                  <dd className="text-kemik/90">{v}</dd>
                </div>
              ))}
          </dl>
          {a.description && (
            <div>
              <h2 className="font-mono text-[0.7rem] tracking-[0.12em] text-krom uppercase">Fikir</h2>
              <p className="mt-2 whitespace-pre-line text-kemik/90">{a.description}</p>
            </div>
          )}
          {a.referenceImages.length > 0 && (
            <div>
              <h2 className="font-mono text-[0.7rem] tracking-[0.12em] text-krom uppercase">Referanslar</h2>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {a.referenceImages.map((k) => (
                  <a key={k} href={`/api/referans/${k}`} target="_blank" rel="noopener noreferrer" className="block aspect-square overflow-hidden bg-is">
                    {/* eslint-disable-next-line @next/next/no-img-element -- korumalı görsel */}
                    <img src={`/api/referans/${k}`} alt="Müşterinin referans görseli" className="size-full object-cover" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-8">
          {a.status === "talep" && (
            <div className="paper grain px-6 pt-6 pb-8 sm:px-8">
              <p className="border-b-2 border-murekkep pb-2.5 font-mono text-[0.7rem] tracking-[0.12em] uppercase">Talebe dönüş</p>
              <div className="mt-6">
                <QuoteForm id={a.id} suggestedDate={a.preferredDays?.[0]?.date} defaultDuration={service.durationMinutes} artists={artistOptions} />
              </div>
            </div>
          )}
          <StatusActions id={a.id} status={a.status} isPast={isPast} depositPaid={a.depositStatus === "odendi"} />
        </div>
      </div>
    </div>
  );
}
