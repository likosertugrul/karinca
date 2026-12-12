import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductView } from "@/components/shop/product-view";
import { formatPrice } from "@/lib/money";
import { getActiveProducts, getActiveServices, getProductBySlug, getSettings } from "@/lib/settings";

export async function generateStaticParams() {
  const products = await getActiveProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/magaza/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Ürün bulunamadı" };
  return { title: product.name, description: product.description ?? `${product.name}, ${product.material ?? ""}. Karınca Tattoo mağazası.` };
}

export default function UrunPage(props: PageProps<"/magaza/[slug]">) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-10 md:px-10 md:py-16">
      <Suspense fallback={<div className="aspect-[2/1] animate-pulse bg-is" />}>
        <Product {...props} />
      </Suspense>
    </section>
  );
}

async function Product({ params }: PageProps<"/magaza/[slug]">) {
  const { slug } = await params;
  const [product, settings, services] = await Promise.all([getProductBySlug(slug), getSettings(), getActiveServices()]);
  if (!product) notFound();

  const { shop, studio } = settings;
  const notes = [
    shop.freeShippingOverKurus
      ? `Kargo ${formatPrice(shop.shippingKurus)} · ${formatPrice(shop.freeShippingOverKurus)} üzeri ücretsiz`
      : `Kargo ${formatPrice(shop.shippingKurus)}`,
    ...(shop.pickupEnabled ? [`Stüdyodan teslim al: ${studio.district}, ücretsiz`] : []),
  ];
  const service = services.find((s) => s.kind === "piercing" && s.jewelryCategories.includes(product.category));

  return <ProductView product={product} notes={notes} booking={service ? { slug: service.slug, name: service.name } : null} />;
}
