import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { EmptyState, SectionTitle } from "@/components/account/empty-state";
import { CardSkeleton } from "@/components/account/paper-card";
import { buttonVariants } from "@/components/ui/button";
import { getMyAppointments, type MyAppointment } from "@/lib/account/data";
import { STATUS_LABELS } from "@/lib/booking/policy";
import { formatDateTime } from "@/lib/booking/time";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Randevular" };

export default function RandevularPage() {
  return (
    <>
      <SectionTitle description="Yaklaşan seansların, taleplerin ve geçmiş randevuların.">Randevular</SectionTitle>
      <Suspense fallback={<CardSkeleton />}>
        <List />
      </Suspense>
    </>
  );
}

async function List() {
  await connection();
  const { active, past } = await getMyAppointments();
  if (!active.length && !past.length) {
    return (
      <EmptyState title="Henüz randevun yok" action={<Link href="/randevu" className={buttonVariants()}>Randevu al</Link>}>
        Piercing için saatini seç ya da dövme fikrini gönder.
      </EmptyState>
    );
  }

  return (
    <div className="space-y-12">
      <div>
        <div className="mb-4 flex items-center justify-between gap-4">
          <h3 className="font-mono text-[0.7rem] tracking-[0.12em] text-krom uppercase">Yaklaşan ve bekleyen</h3>
          <Link href="/randevu" className={buttonVariants({ size: "sm" })}>
            Yeni randevu
          </Link>
        </div>
        {active.length ? <Rows items={active} /> : <p className="text-kemik/60">Yaklaşan randevun yok.</p>}
      </div>
      {past.length > 0 && (
        <div>
          <h3 className="mb-4 font-mono text-[0.7rem] tracking-[0.12em] text-krom uppercase">Geçmiş</h3>
          <Rows items={past} muted />
        </div>
      )}
    </div>
  );
}

function Rows({ items, muted }: { items: MyAppointment[]; muted?: boolean }) {
  return (
    <ul className="border-t border-kemik/10">
      {items.map((a) => (
        <li key={a.id}>
          <Link
            href={`/randevu/yonet/${a.manageToken}`}
            className={cn("grid gap-1 border-b border-kemik/10 py-4 transition-colors hover:bg-kemik/[0.03] sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6", muted && "text-kemik/60")}
          >
            <span>
              <span className="block text-lg font-semibold">{a.serviceName}</span>
              <span className="block text-sm text-kemik/60">
                {a.startsAt ? formatDateTime(a.startsAt) : "Saat bekleniyor"} · {a.artistName ?? "Stüdyo"}
              </span>
            </span>
            <span className="flex items-center gap-4 font-mono text-xs">
              <span className={cn("uppercase tracking-[0.08em]", a.status === "kapora_bekliyor" || a.status === "talep" ? "text-stencil-ink" : "")}>
                {STATUS_LABELS[a.status]}
              </span>
              <span className="text-kemik/45">{a.code}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
