import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, SectionTitle } from "@/components/account/empty-state";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Siparişler" };

/** Faz 4'te siparişler ve kargo takibi burada listelenecek. */
export default function SiparislerPage() {
  return (
    <>
      <SectionTitle description="Takı siparişlerin ve kargo durumu.">Siparişler</SectionTitle>
      <EmptyState title="Henüz siparişin yok" action={<Link href="/magaza" className={buttonVariants()}>Mağazaya git</Link>}>
        Verdiğin siparişler ve kargo takibi burada görünecek.
      </EmptyState>
    </>
  );
}
