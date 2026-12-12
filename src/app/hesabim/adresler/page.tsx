import type { Metadata } from "next";
import { Suspense } from "react";
import { AddressBook } from "@/components/account/address-book";
import { SectionTitle } from "@/components/account/empty-state";
import { CardSkeleton } from "@/components/account/paper-card";
import { getMyAddresses } from "@/lib/account/data";

export const metadata: Metadata = { title: "Adresler" };

export default function AdreslerPage() {
  return (
    <>
      <SectionTitle description="Takı siparişlerin bu adreslere gönderilir.">Adresler</SectionTitle>
      <Suspense fallback={<CardSkeleton />}>
        <Addresses />
      </Suspense>
    </>
  );
}

async function Addresses() {
  const addresses = await getMyAddresses();
  return <AddressBook addresses={addresses} />;
}
