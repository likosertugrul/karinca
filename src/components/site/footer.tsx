import Link from "next/link";
import { InkWord } from "@/components/motion/ink-word";
import { DAY_NAMES, type SiteSettings, type WeekHours } from "@/lib/settings/defaults";
import { NAV_LINKS } from "./nav-links";

/** "Her gün 12:00–20:00" ya da gün gün liste */
export function summarizeHours(hours: WeekHours): { label: string; value: string }[] {
  const fmt = (d: WeekHours[number]) => (d ? `${d.open}–${d.close}` : "Kapalı");
  const all = hours.map(fmt);
  if (all.every((h) => h === all[0])) return [{ label: "Her gün", value: all[0] }];
  return DAY_NAMES.map((name, i) => ({ label: name, value: all[i] }));
}

const SOCIAL: { key: keyof SiteSettings["social"]; label: string }[] = [
  { key: "instagram", label: "Instagram" },
  { key: "instagramPiercing", label: "Instagram · Piercing" },
  { key: "tiktok", label: "TikTok" },
  { key: "youtube", label: "YouTube" },
  { key: "pinterest", label: "Pinterest" },
];

/**
 * Tipografik footer (footer.design → "Large Type"): altta kesilen dev "Karınca", kaydırdıkça mürekkeplenir.
 */
export function Footer({ settings }: { settings: SiteSettings }) {
  const { studio, social } = settings;
  const heading = "mb-4 font-mono text-[0.7rem] tracking-[0.12em] text-krom uppercase";
  const link = "text-kemik/80 transition-colors hover:text-kemik";

  return (
    <footer className="relative overflow-hidden border-t border-kemik/10 pb-20 md:pb-0">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 pt-16 pb-10 sm:grid-cols-2 md:px-10 lg:grid-cols-4">
        <div>
          <h2 className={heading}>Stüdyo</h2>
          <address className="space-y-1 text-sm not-italic text-kemik/80">
            <p>{studio.addressLine}</p>
            <p>
              {studio.district} / {studio.city}
            </p>
          </address>
        </div>

        <div>
          <h2 className={heading}>Saatler</h2>
          <dl className="space-y-1 text-sm">
            {summarizeHours(settings.hours).map((h) => (
              <div key={h.label} className="flex gap-3">
                <dt className="text-kemik/80">{h.label}</dt>
                <dd className="font-mono text-kemik/80">{h.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-krom">Tüm işler randevuyla.</p>
        </div>

        <div>
          <h2 className={heading}>Takip et</h2>
          <ul className="space-y-1 text-sm">
            {SOCIAL.map((s) => (
              <li key={s.key}>
                <a href={social[s.key]} target="_blank" rel="noopener noreferrer" className={link}>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className={heading}>Site</h2>
          <ul className="space-y-1 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={link}>
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/randevu" className={link}>
                Randevu al
              </Link>
            </li>
            <li>
              <Link href="/hesabim" className={link}>
                Hesabım
              </Link>
            </li>
          </ul>
        </div>

        {settings.spotifyPlaylistUrl && (
          <div className="sm:col-span-2 lg:col-span-4">
            <h2 className={heading}>Stüdyoda şu an çalan</h2>
            {/* TODO(faz-2): çerez onayı gelince embed'e çevrilecek; şimdilik yalnızca bağlantı */}
            <a href={settings.spotifyPlaylistUrl} target="_blank" rel="noopener noreferrer" className={link}>
              Cem&apos;in listesini Spotify&apos;da aç
            </a>
          </div>
        )}
      </div>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 pb-4 font-mono text-[0.7rem] text-krom md:px-10">
        <p>© {COPYRIGHT_YEAR} {studio.name}</p>
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          {LEGAL_LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="transition-colors hover:text-kemik">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <p>Kadıköy&apos;den sevgiyle 🐜</p>
      </div>

      {/* sayfanın sonu: dev "Karınca" stencil'den mürekkebe dolar */}
      <div aria-hidden className="pointer-events-none -mb-[0.3em] text-center select-none">
        <InkWord
          text="Karınca"
          range={["start end", "end end"]}
          inkClassName="text-is-2"
          className="display inline-block text-[27vw] leading-[0.8]"
        />
      </div>
    </footer>
  );
}

const LEGAL_LINKS = [
  { href: "/kvkk", label: "KVKK aydınlatma" },
  { href: "/acik-riza", label: "Açık rıza" },
  { href: "/cerez-politikasi", label: "Çerezler" },
  { href: "/mesafeli-satis", label: "Mesafeli satış" },
  { href: "/iade-ve-cayma", label: "İade ve cayma" },
];

// Cache Components altında render sırasında new Date() kullanılmaz; yıl derlemede sabitlenir.
const COPYRIGHT_YEAR = 2026;
