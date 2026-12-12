import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { DemoPayment } from "@/components/checkout/demo-payment";
import { OrderReceipt } from "@/components/checkout/order-receipt";
import { PayDepositButton } from "@/components/checkout/pay-deposit-button";
import { STUDIO_ASSIGNS } from "@/lib/booking/jewelry";
import { formatDateTime } from "@/lib/booking/time";
import { appointmentByToken } from "@/lib/booking/view";
import { isDemo } from "@/lib/demo";
import { formatPrice } from "@/lib/money";

export const metadata: Metadata = { title: "Kapora ödemesi", robots: { index: false, follow: false } };

export default function KaporaPage(props: PageProps<"/randevu/yonet/[token]/odeme">) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-12 md:px-10 md:py-16">
      <Suspense fallback={<div className="h-96 animate-pulse bg-is" />}>
        <Pay {...props} />
      </Suspense>
    </section>
  );
}

async function Pay({ params }: PageProps<"/randevu/yonet/[token]/odeme">) {
  const { token } = await params;
  await connection();
  const row = await appointmentByToken(token);
  if (!row) notFound();
  const { a, service, artist } = row;
  if (a.status !== "kapora_bekliyor" || !a.depositKurus || !isDemo()) redirect(`/randevu/yonet/${token}`);

  return (
    <div>
      <Link href={`/randevu/yonet/${token}`} className="font-mono text-[0.7rem] tracking-[0.12em] text-krom uppercase hover:text-kemik">
        ← Randevu {a.code}
      </Link>
      <h1 className="poster mt-3 text-[clamp(3rem,1.5rem+5vw,5.5rem)] leading-[0.9]">Kapora</h1>
      <p className="mt-4 max-w-lg text-kemik/75">
        Kapora saatini kesinleştirir ve ücretten düşülür. {a.holdUntil && `Saatini ${formatDateTime(a.holdUntil)} tarihine kadar tutuyoruz.`}
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="paper grain px-6 pt-8 pb-10 sm:px-10">
          <h2 className="mb-6 border-b-2 border-murekkep pb-2.5 font-mono text-[0.75rem] tracking-[0.14em] uppercase">Ödeme</h2>
          <DemoPayment totalKurus={a.depositKurus} installments={false} />
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <OrderReceipt
            title={`Kapora fişi · ${a.code}`}
            lines={[
              {
                key: "kapora",
                name: `${service.name} kaporası`,
                detail: `${a.startsAt ? formatDateTime(a.startsAt) : ""} · ${artist?.name ?? STUDIO_ASSIGNS}`,
                amountKurus: a.depositKurus,
              },
            ]}
            totals={[
              ...(a.priceKurus ? [{ label: "Toplam ücret", amount: formatPrice(a.priceKurus) }] : []),
              ...(a.priceKurus ? [{ label: "Stüdyoda kalan", amount: formatPrice(a.priceKurus - a.depositKurus) }] : []),
              { label: "Şimdi ödenecek", amount: formatPrice(a.depositKurus), strong: true },
            ]}
            footer={<PayDepositButton token={token} label={`${formatPrice(a.depositKurus)} kapora öde`} />}
          />
        </div>
      </div>
    </div>
  );
}
