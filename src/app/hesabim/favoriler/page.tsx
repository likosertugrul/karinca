import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EmptyState, SectionTitle } from "@/components/account/empty-state";
import { CardSkeleton } from "@/components/account/paper-card";
import { ProductCard } from "@/components/shop/product-card";
import { buttonVariants } from "@/components/ui/button";
import { getMyFavoriteProducts } from "@/lib/account/data";

export const metadata: Metadata = { title: "Favoriler" };

export default function FavorilerPage() {
  return (
    <>
      <SectionTitle description="Kalbine dokunduğun takılar.">Favoriler</SectionTitle>
      <Suspense fallback={<CardSkeleton />}>
        <Favorites />
      </Suspense>
    </>
  );
}

async function Favorites() {
  const products = await getMyFavoriteProducts();
  if (!products.length) {
    return (
      <EmptyState title="Favorin yok" action={<Link href="/magaza" className={buttonVariants()}>Takılara bak</Link>}>
        Mağazada beğendiğin takının kalbine dokun, burada saklayalım.
      </EmptyState>
    );
  }
  return (
    <ul className="grid gap-x-4 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
      {products.map((p) => (
        <li key={p.id}>
          <ProductCard product={p} />
        </li>
      ))}
    </ul>
  );
}
