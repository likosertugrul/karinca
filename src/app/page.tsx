import { CtaBand } from "@/components/home/cta-band";
import { Hero } from "@/components/home/hero";
import "@/components/home/hero.css";
import { Jewelry } from "@/components/home/jewelry";
import { Services } from "@/components/home/services";
import { Studio } from "@/components/home/studio";
import { Works } from "@/components/home/works";
import { ScrollMarquee } from "@/components/motion/scroll-marquee";
import { getActiveProducts, getActiveServices, getSettings } from "@/lib/settings";

// lang="en" ile büyük harfe çevrilsin diye: "Piercing" → PIERCING (Türkçede PİERCİNG olurdu).
// Diğer kelimelerde noktalı i yok, İngilizce kuralı onları bozmuyor.
const MARQUEE_WORDS = ["Dövme", "Piercing", "Takı", "Randevuyla", "Acıbadem"];

export default async function HomePage() {
  const [settings, services, products] = await Promise.all([getSettings(), getActiveServices(), getActiveProducts()]);

  return (
    <>
      <Hero settings={settings} />
      <div lang="en">
        <ScrollMarquee words={MARQUEE_WORDS} />
      </div>
      <Services services={services} />
      <Works instagramUrl={settings.social.instagram} />
      <Jewelry products={products} />
      <Studio settings={settings} />
      <CtaBand />
    </>
  );
}
