import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ManageActions } from "@/components/booking/manage-actions";
import { FormNotice } from "@/components/form/field";
import { buttonVariants } from "@/components/ui/button";
import { googleCalendarUrl } from "@/lib/booking/ics";
import { STUDIO_ASSIGNS } from "@/lib/booking/jewelry";
import { DEPOSIT_LABELS, manageOptions, STATUS_LABELS } from "@/lib/booking/policy";
import { formatDateTime, formatDayLong } from "@/lib/booking/time";
import { appointmentByToken } from "@/lib/booking/view";
import { formatPrice } from "@/lib/money";
import { isDemo } from "@/lib/demo";
import { getSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Randevun", robots: { index: false, follow: false } };

export default function YonetPage(props: PageProps<"/randevu/yonet/[token]">) {
  return (
    <section className="mx-auto max-w-5xl px-5 py-14 md:px-10 md:py-20">
      <Suspense fallback={<div className="h-[30rem] animate-pulse bg-is" />}>
        <Manage {...props} />
      </Suspense>
    </section>
  );
}

const PART = { ogle: "öğlen", aksam: "akşam", farketmez: "fark etmez" } as const;

async function Manage({ params, searchParams }: PageProps<"/randevu/yonet/[token]">) {
  const [{ token }, query] = await Promise.all([params, searchParams]);
  await connection();
  const row = await appointmentByToken(token);
  if (!row) notFound();
  const { a, service, artist, jewelry } = row;
  const settings = await getSettings();
  const now = new Date();
  const opts = manageOptions(a, now, settings.booking.cancelWindowHours);
  const isNew = Boolean(query.yeni);
  const location = `${settings.studio.name}, ${settings.studio.addressLine}, ${settings.studio.district}/${settings.studio.city}`;

  const cancelWarning = (() => {
    if (a.depositStatus !== "odendi") return "";
    return opts.depositOnCancel === "iade"
      ? "Ödediğin kapora iade edilecek."
      : `Randevuna ${settings.booking.cancelWindowHours} saatten az kaldığı için kapora iade edilmez.`;
  })();

  const rows: [string, string | null][] = [
    ["Hizmet", service.name],
    ["Sanatçı", artist?.name ?? STUDIO_ASSIGNS],
    ["Zaman", a.startsAt ? formatDateTime(a.startsAt) : null],
    ["Uygun günlerin", !a.startsAt && a.preferredDays?.length ? a.preferredDays.map((d) => `${formatDayLong(d.date)} (${PART[d.part]})`).join("\n") : null],
    ["Bölge", a.placement],
    ["Boyut", a.sizeCm],
    ["Takı", jewelry?.name ?? null],
    ["Ücret", a.priceKurus ? formatPrice(a.priceKurus) : null],
    ["Kapora", a.depositKurus ? `${formatPrice(a.depositKurus)} · ${DEPOSIT_LABELS[a.depositStatus].toLowerCase()}` : null],
    ["Adres", a.startsAt ? location : null],
  ];

  const headline =
    a.status === "talep" ? "Talebin bizde" : a.status === "kapora_bekliyor" ? "Saatin ayrıldı" : a.status === "onaylandi" ? "Görüşürüz" : STATUS_LABELS[a.status];

  return (
    <div className="space-y-10">
      <div>
        <p className="font-mono text-[0.7rem] tracking-[0.12em] text-krom uppercase">
          Randevu {a.code} · {STATUS_LABELS[a.status]}
        </p>
        <h1 className="poster mt-2 text-[clamp(3rem,1.5rem+6vw,6.5rem)] leading-[0.9]">{headline}</h1>
      </div>

      {query.odendi && a.depositStatus === "odendi" && (
        <div className="paper px-5 py-4">
          <FormNotice tone="ok">Kaporan ödendi, saatin kesinleşti. Görüşürüz.</FormNotice>
        </div>
      )}

      {isNew && a.status !== "iptal" && (
        <div className="paper px-5 py-4">
          <FormNotice tone="ok">
            {a.status === "talep"
              ? "Talebini aldık. Cem bakıp fiyat ve saatle e-postayla dönecek."
              : "Randevun kaydedildi. Ayrıntıları e-postana da gönderdik."}
          </FormNotice>
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-[minmax(0,30rem)_1fr]">
        <div className="paper grain px-7 pt-7 pb-8">
          <p className="text-center font-mono text-[0.7rem] tracking-[0.18em] uppercase">Karınca Tattoo · Randevu fişi</p>
          <p className="mt-2 text-center font-mono text-2xl tracking-[0.2em]">{a.code}</p>
          <dl className="mt-6 border-t-2 border-dashed border-murekkep/40">
            {rows
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="flex justify-between gap-6 border-b border-dashed border-murekkep/20 py-3">
                  <dt className="font-mono text-[0.68rem] tracking-[0.1em] text-murekkep/65 uppercase">{k}</dt>
                  <dd className="text-right whitespace-pre-line">{v}</dd>
                </div>
              ))}
          </dl>
          {a.studioNote && <p className="mt-5 border-l-4 border-murekkep pl-4 text-[0.95rem]">{a.studioNote}</p>}
        </div>

        <div className="space-y-8">
          {a.status === "kapora_bekliyor" && a.depositKurus && (
            <div className="space-y-2 border border-stencil-ink/50 p-6">
              <h2 className="font-mono text-[0.7rem] tracking-[0.12em] text-stencil-ink uppercase">Kapora</h2>
              {isDemo() ? (
                <>
                  <p className="text-kemik/85">
                    Saatinin kesinleşmesi için <b>{formatPrice(a.depositKurus)}</b> kaporayı öde.
                  </p>
                  <Link href={`/randevu/yonet/${token}/odeme`} className={cn(buttonVariants(), "mt-3")}>
                    Kaporayı öde
                  </Link>
                </>
              ) : settings.booking.depositMethod === "manuel" && settings.booking.iban ? (
                <p className="text-kemik/85">
                  <b>{formatPrice(a.depositKurus)}</b> kaporayı <span className="font-mono">{settings.booking.iban}</span> ({settings.booking.ibanHolder ?? settings.studio.name}) hesabına
                  açıklamaya <b className="font-mono">{a.code}</b> yazarak gönder.
                </p>
              ) : (
                <p className="text-kemik/85">
                  <b>{formatPrice(a.depositKurus)}</b> kaporanın nasıl ödeneceğini stüdyo sana yazacak.
                </p>
              )}
              {a.holdUntil && <p className="text-sm text-kemik/60">Saatini {formatDateTime(a.holdUntil)} tarihine kadar tutuyoruz.</p>}
            </div>
          )}

          {a.ageDeclaration === "veli_eslik" && a.status !== "iptal" && (
            <p className="border-l-4 border-stencil-ink pl-4 text-kemik/85">
              <b>Velinle ({a.guardianName}) birlikte gel.</b> İkinizin de kimliği yanınızda olsun, onam formunu stüdyoda birlikte dolduracağız.
            </p>
          )}

          {a.startsAt && a.endsAt && (a.status === "onaylandi" || a.status === "kapora_bekliyor") && (
            <div className="flex flex-wrap gap-3">
              <a href={`/randevu/yonet/${token}/takvim.ics`} className={buttonVariants({ variant: "outline" })}>
                Takvime ekle
              </a>
              <a
                href={googleCalendarUrl({ start: a.startsAt, end: a.endsAt, title: `Karınca Tattoo: ${service.name}`, location, description: `Randevu kodu: ${a.code}` })}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "ghost" })}
              >
                Google Takvim
              </a>
            </div>
          )}

          <ManageActions
            token={token}
            service={{
              id: service.id,
              slug: service.slug,
              kind: service.kind,
              name: service.name,
              note: service.note,
              durationMinutes: a.startsAt && a.endsAt ? Math.round((a.endsAt.getTime() - a.startsAt.getTime()) / 60_000) : service.durationMinutes,
              priceKurus: service.priceKurus,
              depositRequired: service.depositRequired,
              depositKurus: service.depositKurus,
              minAge: service.minAge,
              guardianAllowedFromAge: service.guardianAllowedFromAge,
              bookingMode: "dogrudan",
              jewelryCategories: service.jewelryCategories,
            }}
            artistId={a.artistId ?? ""}
            canCancel={opts.canCancel}
            canReschedule={opts.canReschedule}
            cancelWarning={cancelWarning}
          />

          {opts.canCancel && !opts.insideWindow && (
            <p className="text-sm text-kemik/60">
              Randevuna {settings.booking.cancelWindowHours} saatten az kaldı. Saati değiştirmek için{" "}
              <a href={settings.social.instagram} target="_blank" rel="noopener noreferrer" className="text-stencil-ink underline-offset-4 hover:underline">
                Instagram&apos;dan yaz
              </a>
              .
            </p>
          )}

          <p className={cn("text-sm text-kemik/55", a.status === "iptal" && "hidden")}>
            Bu sayfanın bağlantısı sana özel, kimseyle paylaşma.{" "}
            <Link href="/hesabim/randevular" className="text-stencil-ink underline-offset-4 hover:underline">
              Tüm randevuların
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
