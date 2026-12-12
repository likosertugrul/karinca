import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingWizard } from "@/components/booking/booking-wizard";
import { AutoInkWord } from "@/components/motion/auto-ink-word";
import { variantLabel, variantPrice } from "@/lib/shop/types";
import { getActiveArtistsCached, getActiveProducts, getActiveServices, getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Randevu al",
  description: "Karınca Tattoo'da piercing randevunu hemen seç, dövme için fikrini ve uygun günlerini gönder.",
};

export default async function RandevuPage() {
  const [services, artists, products, settings] = await Promise.all([
    getActiveServices(),
    getActiveArtistsCached(),
    getActiveProducts(),
    getSettings(),
  ]);

  return (
    <section className="mx-auto max-w-6xl px-5 py-14 md:px-10 md:py-20">
      <AutoInkWord as="h1" text="Randevu" className="poster text-[clamp(3.75rem,2rem+7vw,8.5rem)] leading-[0.85]" />
      <p className="mt-5 max-w-xl text-lg text-kemik/80">Piercing için saatini hemen seç. Dövme için fikrini ve uygun günlerini yolla, Cem fiyat ve saatle dönsün.</p>
      <div className="mt-14">
        <Suspense fallback={<div className="h-96 animate-pulse bg-is" />}>
          <BookingWizard
            services={services.map((s) => ({
              id: s.id,
              slug: s.slug,
              kind: s.kind,
              name: s.name,
              note: s.note,
              durationMinutes: s.durationMinutes,
              priceKurus: s.priceKurus,
              depositRequired: s.depositRequired,
              depositKurus: s.depositKurus,
              minAge: s.minAge,
              guardianAllowedFromAge: s.guardianAllowedFromAge,
              bookingMode: s.bookingMode,
              jewelryCategories: s.jewelryCategories,
            }))}
            artists={artists}
            products={products.map((p) => ({
              id: p.id,
              name: p.name,
              category: p.category,
              material: p.material,
              fromPriceKurus: p.fromPriceKurus,
              stock: p.stock,
              variants: p.variants.map((v) => ({
                id: v.id,
                label: variantLabel(p.optionNames, v.options),
                priceKurus: variantPrice(p, v),
                stock: v.stock,
              })),
            }))}
            rules={{
              cancelWindowHours: settings.booking.cancelWindowHours,
              depositHoldHours: settings.booking.depositHoldHours,
              depositMethod: settings.booking.depositMethod,
            }}
          />
        </Suspense>
      </div>
    </section>
  );
}
