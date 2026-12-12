import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { DEPOSIT_LABELS, STATUS_LABELS } from "@/lib/booking/policy";
import { formatDateTime, formatDayLong, istanbulDate } from "@/lib/booking/time";
import { formatPrice } from "@/lib/money";
import { requireStaff } from "@/lib/panel/auth";
import { panelOverview, type PanelRow } from "@/lib/panel/data";
import { cn } from "@/lib/utils";

export default function PanelPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse bg-is" />}>
      <Overview />
    </Suspense>
  );
}

async function Overview() {
  await connection();
  const staff = await requireStaff();
  const now = new Date();
  const o = await panelOverview(staff, now);
  const PART = { ogle: "öğlen", aksam: "akşam", farketmez: "fark etmez" } as const;

  // Yaklaşanlar gün gün
  const byDay = new Map<string, PanelRow[]>();
  for (const r of o.upcoming) {
    const d = istanbulDate(r.startsAt!);
    byDay.set(d, [...(byDay.get(d) ?? []), r]);
  }

  return (
    <div className="space-y-14">
      <div>
        <h1 className="poster text-[clamp(2.75rem,1.5rem+5vw,5rem)] leading-none">Randevular</h1>
        <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3 font-mono text-sm">
          <Stat label="Yanıt bekleyen talep" value={o.requests.length} hot={o.requests.length > 0} />
          <Stat label="Kapora bekleyen" value={o.deposits.length} hot={o.deposits.length > 0} />
          <Stat label="Yaklaşan" value={o.upcoming.length} />
          <Stat label="Kapatılacak" value={o.toClose.length} hot={o.toClose.length > 0} />
        </dl>
      </div>

      <Block title="Talepler" empty="Yanıt bekleyen talep yok.">
        {o.requests.map((r) => (
          <Row key={r.id} r={r} meta={`${r.preferredDays?.map((d) => `${formatDayLong(d.date)} ${PART[d.part]}`).join(" · ") ?? ""}`} />
        ))}
      </Block>

      <Block title="Kapora bekleyen" empty="Kapora bekleyen randevu yok.">
        {o.deposits.map((r) => (
          <Row
            key={r.id}
            r={r}
            meta={`${r.startsAt ? formatDateTime(r.startsAt) : ""} · ${r.depositKurus ? formatPrice(r.depositKurus) : ""}${r.holdUntil ? ` · ${formatDateTime(r.holdUntil)} tarihine kadar` : ""}`}
          />
        ))}
      </Block>

      <section>
        <h2 className="border-b border-kemik/15 pb-3 text-2xl font-semibold">Yaklaşan</h2>
        {byDay.size === 0 ? (
          <p className="mt-4 text-kemik/55">Yaklaşan randevu yok.</p>
        ) : (
          <div className="mt-6 space-y-8">
            {[...byDay].map(([day, rows]) => (
              <div key={day}>
                <h3 className="mb-2 font-mono text-[0.7rem] tracking-[0.12em] text-krom uppercase">{formatDayLong(day)}</h3>
                <ul className="border-t border-kemik/10">
                  {rows.map((r) => (
                    <Row key={r.id} r={r} time={formatDateTime(r.startsAt!).split(", ").pop()} meta={DEPOSIT_LABELS[r.depositStatus]} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      <Block title="Kapatılacak (geçmiş)" empty="Kapatılacak randevu yok.">
        {o.toClose.map((r) => (
          <Row key={r.id} r={r} meta={r.startsAt ? formatDateTime(r.startsAt) : ""} />
        ))}
      </Block>

      {o.refunds.length > 0 && (
        <Block title="İade edilecek kaporalar" empty="">
          {o.refunds.map((r) => (
            <Row key={r.id} r={r} meta={`${r.depositKurus ? formatPrice(r.depositKurus) : ""} · ${STATUS_LABELS[r.status]}`} />
          ))}
        </Block>
      )}
    </div>
  );
}

function Stat({ label, value, hot }: { label: string; value: number; hot?: boolean }) {
  return (
    <div className="flex items-baseline gap-2">
      <dd className={cn("text-2xl", hot ? "text-stencil-ink" : "text-kemik")}>{value}</dd>
      <dt className="text-xs tracking-[0.08em] text-kemik/60 uppercase">{label}</dt>
    </div>
  );
}

function Block({ title, empty, children }: { title: string; empty: string; children: React.ReactNode[] }) {
  return (
    <section>
      <h2 className="border-b border-kemik/15 pb-3 text-2xl font-semibold">{title}</h2>
      {children.length ? <ul>{children}</ul> : <p className="mt-4 text-kemik/55">{empty}</p>}
    </section>
  );
}

function Row({ r, meta, time }: { r: PanelRow; meta: string; time?: string }) {
  return (
    <li>
      <Link
        href={`/panel/randevu/${r.id}`}
        className="grid gap-1 border-b border-kemik/10 py-3.5 transition-colors hover:bg-kemik/[0.03] sm:grid-cols-[4.5rem_1fr_auto] sm:items-center sm:gap-5"
      >
        <span className="font-mono text-sm text-kemik/80">{time ?? r.code}</span>
        <span>
          <span className="font-semibold">{r.customerName}</span>
          <span className="text-kemik/60"> · {r.serviceName}</span>
          {r.ageDeclaration === "veli_eslik" && <span className="ml-2 font-mono text-[0.65rem] tracking-[0.08em] text-stencil-ink uppercase">veli</span>}
          <span className="block text-sm text-kemik/55">{meta}</span>
        </span>
        <span className="font-mono text-xs text-kemik/45">{r.artistName ?? "Stüdyoya bırakıldı"}</span>
      </Link>
    </li>
  );
}
