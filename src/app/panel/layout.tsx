import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { PanelNav } from "@/components/panel/panel-nav";
import { requireStaff } from "@/lib/panel/auth";

export const metadata: Metadata = { title: { default: "Panel", template: "%s · Panel · Karınca Tattoo" }, robots: { index: false, follow: false } };

/** Stüdyo paneli: randevular (personel), mağaza, sanatçılar ve stüdyo ayarları (yönetici). */
export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-10 md:px-10 md:py-14">
      <Suspense fallback={<div className="h-[2.85rem] border-b border-kemik/15" />}>
        <Nav />
      </Suspense>
      <div className="mt-10">{children}</div>
    </section>
  );
}

async function Nav() {
  await connection();
  const staff = await requireStaff();
  return <PanelNav isAdmin={staff.isAdmin} name={staff.user.name.split(" ")[0]} />;
}
