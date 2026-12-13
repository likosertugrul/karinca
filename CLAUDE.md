# Karınca Tattoo: Proje Talimatları

@AGENTS.md

Kadıköy'deki Karınca Tattoo (dövme ve piercing stüdyosu, sahibi Bahadır Cem Börekcioğlu) için web sitesi. Üç ana iş var:
1. **Randevu sistemi:** Şu an tüm randevular Instagram DM'den alınıyor.
2. **Mağaza:** Piercing takıları Trendyol'daki "Karınca Piercing" mağazasından kendi siteye taşınıyor. **Satış sitede yapılır. Sitede Trendyol'a link ya da yönlendirme yok.** Trendyol yalnızca arka planda: ürün içe aktarma ve geçiş dönemi stok senkronizasyonu.
3. **Üyelik:** Hesap, sipariş ve randevu geçmişi.

- Yol haritası ve ilerleme: `ROADMAP.md`. İş bitince kutuyu işaretle.
- İşletme bilgileri ve açık sorular: `docs/arastirma.md`
- Tasarım yönü ve token'lar: `docs/tasarim.md`. **UI işinden önce oku.**

## Kurallar

- **Her UI/stil işinde önce `frontend-design` skill'ini çağır.**
- Kullanıcıyla Türkçe konuş. Site dili Türkçe (ileride EN eklenebilir, metinleri i18n'e hazır tut).
- Sitedeki kopya "sen" diliyle yazılır: samimi ve kısa. Butonlar ne yaptığını söyler ("Randevu al", "Sepete ekle").
- İşletme bilgisi uydurma. Açık sorular `docs/arastirma.md` → "Varsayımlar" tablosundaki varsayılan değerlerle **özellik olarak yapılır**. Bu değerleri koda sabit yazma, `settings` tablosundan oku, panelden değiştirilebilsin ya da kapatılabilsin. Fiyat ve süre gibi gerçek değerlerde placeholder kullan ve `TODO(cem):` yorumu bırak.
- Cem abinin sevdikleri (Tim Burton, Karayip Korsanları, Yüzüklerin Efendisi, Harry Potter, David Gilmour) yalnızca **atmosfer** olarak kullanılır (bkz. `docs/tasarim.md` → İlham katmanı). Logo, karakter, film fontu, replik, şarkı sözü ve albüm kapağı kullanılmaz.
- Sahte stok fotoğrafı kullanma. Görsel yoksa düz renkli placeholder kullan.

## Tasarım referansları

Bileşen veya bölüm tasarlarken önce bu kaynaklara bak. Kopyalama, ilham al, sonra `docs/tasarim.md` token'larına uyarla:

| Kaynak | Ne için |
|---|---|
| Scrolltide | Kaydırmaya bağlı animasyonlar |
| Navbar Gallery (navbar.gallery) | Navbar |
| Footer Design (footer.design) | Footer |
| CTA Gallery (cta.gallery) | "Randevu al" gibi eylem bölümleri |
| Refero (refero.design) | Genel arayüz referansı: form, checkout, takvim, hesap sayfaları |
| Superhero (superhero.io) | Hero bölümü |
| 3dicons (3dicons.co) | CC0 3D ikonlar. **Takvim, saat, konum ve onay ikonları buradan.** |
| Watermelon UI | shadcn uyumlu bileşenler |
| Motion Primitives (motion-primitives.com) | Motion tabanlı animasyon bileşenleri |

Doğrulama (2026-12-12):
- **Motion Primitives:** shadcn CLI ile kurulur: `npx shadcn@latest add "https://motion-primitives.com/c/<ad>.json"`. Şu an `in-view` kullanılıyor. `animated-group` React 19 tipleriyle derlenmedi, kaldırıldı.
- **Watermelon UI:** Adresi `ui.watermelon.sh`. shadcn uyumlu ama kurulum komutu otomatik okunamadı, ilk kullanımda sayfasından bak.
- **Navbar Gallery, Footer Design, CTA Gallery:** Adresler doğru.
- **Scrolltide:** Sayfa boş döndü, ne olduğu doğrulanamadı.
- **superhero.io:** superhero.com.au'ya yönleniyor, hero galerisi değil. Doğru adresi kullanıcıya sor.
- **3dicons:** Lisansı CC0. İkonlar `public/icons/3d/`, kullanım kuralı `docs/tasarim.md`'de.

## Tasarım özeti

Tam detay için `docs/tasarim.md`'ye bak.

- Renkler: Mürekkep `#0E0D0B`, İs `#1B1916`, Kemik `#D9D3C5`, Krom `#9EA0A3`, Pas `#C24A2E` (yalnızca hata). Mor üç tonlu: `stencil` `#5B3FC4` dolgu, `stencil-ink` `#9C85F0` metin ve odak, `stencil-glow` `#7B5CE6` yalnızca dekor. Token'lar `src/app/globals.css` içinde, Tailwind sınıfı olarak kullanılır (`bg-stencil`, `text-kemik` vb.).
- Fontlar: Grenze Gotisch (display, idareli kullan), Archivo (gövde, sıkıştırılmış başlıklar), Martian Mono (fiyat, saat, ölçü)
- İmza öğe: **karınca yolu.** Scroll ilerlemesini gösteren karınca sırası, sepete ekleme animasyonu. Konum bölümündeki el çizimi haritada stüdyoya yürür. Karınca maskotu Burton çizgisinde: uzun ince bacaklı. Tek cesur öğe bu, geri kalan her şey sakin kalır.
- Kafatası ve alev clip-art'ı, neon yeşil/kırmızı vurgu ve her yerde blackletter kullanma.
- Hareket dili: **stencil → mürekkep** (`src/components/motion/ink-word.tsx`). Kaydırmaya bağlı hareketler için `Parallax`, `InkWord`, `ScrollMarquee` var. Kullanıcı hareketli, kaydırmayla canlanan bir site istiyor. Detay `docs/tasarim.md` → Hareket ilkeleri.
- Kalite tabanı: mobil öncelikli, görünür klavye odağı, `prefers-reduced-motion`'a uyum, WCAG AA kontrast.

## Teknik

- Next.js (App Router) + TypeScript + Tailwind + shadcn/ui + Motion
- PostgreSQL + Drizzle ORM, Better Auth, iyzico/PayTR, Resend, SMS (Netgsm veya İleti Merkezi)
- Tüm tarih/saat işlemleri `Europe/Istanbul`. DB'de UTC sakla.
- Para birimi TRY, tutarları kuruş cinsinden integer sakla.
- Kart verisi asla bizim sunucumuza değmez (ödeme sağlayıcısının formu ve tokenizasyonu kullanılır).
- Sırları (API anahtarları) `.env.local`'da tut, commit etme. Gerekli anahtarları `.env.example`'da listele.
- Yasal: KVKK aydınlatma ve açık rıza, Mesafeli Satış Sözleşmesi, Ön Bilgilendirme, İade/Cayma sayfaları zorunlu.

## Komutlar

```bash
npm run dev          # geliştirme sunucusu (localhost:3000)
npm run build        # production build
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm run db:generate  # şema değişince migration üret (drizzle/)
npm run db:migrate   # migration'ları uygula
npm run db:seed      # varsayılan sanatçı ve hizmetleri ekle
```

## Yapı ve dikkat edilecekler

- **Next.js 16 + Cache Components açık.** Kod yazmadan önce `node_modules/next/dist/docs/` içindeki ilgili rehberi oku (bkz. AGENTS.md). DB okumaları `"use cache"` + `cacheLife` + `cacheTag` ile yapılır (`src/lib/settings/index.ts`). Panelden veri değişince `revalidateTag("settings")` / `revalidateTag("services")` çağrılmalı. Render sırasında `new Date()` kullanılmaz. Saate bağlı her şey (açık/kapalı) istemcide hesaplanır (`open-status.tsx`).
- **Veritabanı:** `DATABASE_URL` yoksa geliştirmede PGlite kullanılır (`.data/pglite`, git'e girmez). PGlite tek süreçlidir: `db:migrate` / `db:seed` çalıştırmadan önce dev sunucusunu durdur (Ctrl+C; zorla öldürmek veritabanını bozabilir). "could not locate a valid checkpoint record" görürsen klasörü kenara al, `db:migrate` + `db:seed` çalıştır. DB'ye ulaşılamazsa site varsayılan ayar ve hizmetlerle açılır (`src/lib/settings/defaults.ts`, `default-services.ts`).
- **Üyelik (Better Auth):** Ayar `src/lib/auth/config.ts`, sunucu yardımcıları `src/lib/auth/index.ts` (`getCurrentUser`, `requireUser`), istemci `src/lib/auth/client.ts` (`authClient`, Türkçe hata mesajları `authErrorMessage`). Oturum okuyan her bileşen `<Suspense>` içinde olmalı. `getCurrentUser` önce `connection()` çağırır: Partial Prefetching çerezleri önceden okuyabiliyor, Better Auth ise saate bakıyor. Kullanıcı verisi `src/lib/account/data.ts` ve `src/app/hesabim/actions.ts` üzerinden okunur/yazılır; bunlar oturumu kendisi okur, dışarıdan kullanıcı id'si almaz. `/hesabim/*` ve `/panel/*` için `src/proxy.ts` yalnızca iyimser çerez kontrolü yapar.
- **Kullanıcı tablosuna alan eklerken:** hem `schema.ts`'teki `users` tablosuna hem `config.ts`'teki `user.additionalFields`'a ekle.
- **E-posta:** `sendEmail()` (`src/lib/email`). `RESEND_API_KEY` yoksa geliştirmede e-posta konsola yazılır, doğrulama/sıfırlama bağlantıları oradan açılır.
- **KVKK onayları:** `consents` tablosuna yalnızca yeni satır eklenir (güncelleme/silme yok). Yasal metin değişince `src/lib/legal/versions.ts`'teki tarihi güncelle.
- **Randevu:** Saf hesap `src/lib/booking/slots.ts` ve `time.ts` (saat dilimi yardımcıları; `new Date()` render'da değil, eylemde/istemcide). DB tarafı `src/lib/booking/data.ts`. Randevu yazan her işlem transaction içinde önce `lockArtist(tx, id)`, sonra `isSlotFree(tx, …)` çağırır. Durumlar: `talep → kapora_bekliyor → onaylandi → tamamlandi/gelmedi`, ya da `iptal`. `kapora_bekliyor` yalnızca `hold_until` geçmemişse saati tutar. İptalde takıyı `releaseJewelry()` ile stoğa döndür. Müşteri işlemleri `src/app/randevu/actions.ts` (yönetim bağlantısının token'ıyla), stüdyo işlemleri `src/app/panel/actions.ts` (`requireStaff`, sanatçı yalnızca kendi randevuları). Bildirimler `src/lib/booking/notify.ts`; e-posta hatası işlemi bozmaz.
- **Demo modu:** `DEMO_MODE=1` (`isDemo()`, `src/lib/demo.ts`). Kayıtta e-posta doğrulaması atlanır (hesap doğrulanmış açılır, `ADMIN_EMAILS` içindeyse admin olur), SMS gönderilmez, ödeme ekranları sahte (`DemoPayment`), `placeDemoOrder` / `payDepositDemo` yalnızca demoda çalışır. Yayından önce kapat.
- **GEÇİCİ, kapatılacak: kayıt olan herkes yönetici.** `settings.features.openAdminSignup` (varsayılan açık) + `openAdminActive()` (`src/lib/demo.ts`): yalnızca demo modunda, yeni kayıt `role=admin` olur (`grantAdminIfOpen`, `src/lib/auth/config.ts`). Sitede uyarı gösterilmez (kullanıcı istemedi); açma/kapama Panel → Stüdyo sekmesinin en altında (`open-admin.tsx`). **Aynı yerde ikinci geçici ayar: girişsiz panel** (`features.openPanel`, `openPanelActive()`): oturumu olmayan ziyaretçi `requireStaff`'ta misafir yönetici sayılır, `proxy.ts` demoda /panel'i bırakır, navbar'da Panel bağlantısı herkese görünür. İkisi de yayından önce kapanacak. Kullanıcıya her fırsatta hatırlat, yayından önce kaldır.
- **Sanatçı seçimi:** `ANY_ARTIST = "studyo"` (`src/lib/booking/constants.ts`). Talepte `appointments.artist_id` boş ve `any_artist = true` kalır, panelde teklif verilirken sanatçı atanır. Doğrudan randevuda adaylar id sırasıyla kilitlenip ilk boş olana yazılır. `artistId` null olabilir: sorgularda `leftJoin(artists)`, ekranda `STUDIO_ASSIGNS`.
- **Ürün ve stok:** Stok `product_variants`'ta (seçenekler jsonb, fiyat boşsa ürün fiyatı). Okuma `getActiveProducts()` / `getProductBySlug()` → `ShopProduct` (`src/lib/shop/types.ts`: `variantLabel`, `variantPrice`). Randevudaki takı `variantId` ile ayrılır, `releaseJewelry()` varyanta geri koyar. Seed mevcut varyantların stoğunu sıfırlamaz.
- **Ürün videosu:** `products.youtube_id` / `youtube_title`. Panelde ürün formundaki "YouTube videosu" alanına bağlantı yapıştırılır; `parseYouTubeId()` her biçimi (youtu.be, watch, shorts) kimliğe çevirir, `checkYouTubeVideo()` oEmbed ile var mı / yerleştirilebilir mi bakıp başlığı alır (`src/lib/youtube.ts`). Ürün sayfasında `YouTubeVideo` (`src/components/media/youtube-video.tsx`): tıklanana kadar yalnızca kapak, sonra youtube-nocookie oynatıcı. Kartta "videolu" etiketi. Çerez politikasında YouTube notu var.
- **Sepet:** İstemcide localStorage (`src/lib/shop/cart.ts`, `useSyncExternalStore`). Tutar istemciye güvenilmez: `priceCart()` (`src/app/odeme/actions.ts`) DB'den yeniden fiyatlar ve adedi stoğa kırpar. Kargo kuralları `settings.shop`. Sipariş tablosu henüz yok (`TODO(faz4)`).
- **Para:** `formatPrice()` kuruş varsa iki hane gösterir (₺49,90), yoksa hiç (₺180).
- **Panel:** `/panel` yönetici ve sanatçı içindir; yetkisi olmayana 404 döner. Sekmeler: Randevular (personel), Mağaza, Sanatçılar, Stüdyo (yalnızca yönetici, `requireAdmin`). Yönetim okumaları önbelleksiz `src/lib/panel/admin-data.ts`; yazanlar `src/app/panel/{magaza,sanatcilar,studyo}/actions.ts` ve vitrini `updateTag("products" | "artists" | "settings")` ile hemen tazeler. Form ayrıştırıcıları `src/lib/panel/form.ts` (`parseLira`, `readWeek`, `slugify`). Sanatçı silinemezse (randevusu varsa) pasif yapılır; son aktif sanatçı çıkarılamaz. Personel navbar'da "Panel", Hesabım menüsünde "Stüdyo paneli" bağlantısını görür (`PanelLink`, `useIsStaff`). Navbar'daki hesap düğmesi girişliyken açılır menüdür (`account-link.tsx`: Hesabım, Randevularım, Stüdyo paneli, Çıkış yap). `/admin` ve `/yonetim` panele yönlenir. Sanatçı hesabı `artists.user_id` ile bağlanır.
- **Zamanlanmış iş:** `GET /api/cron/randevu` (`Authorization: Bearer $CRON_SECRET`): süresi dolan kapora bekleyen randevuları iptal eder, hatırlatma gönderir. Elle test: `curl -H "Authorization: Bearer …" localhost:3000/api/cron/randevu`.
- **Dosya yükleme:** `src/lib/storage` (geliştirmede `.data/uploads`, yayında `UPLOAD_DIR` yoksa Postgres `uploads` tablosu). Referans görseller sharp ile döndürülüp küçültülür, EXIF silinir; yalnızca sahibi ve personel görür.
- **Yayın:** Vercel + Supabase (Postgres; Neon da olur), adımlar `docs/yayin.md`. `vercel-build` migration'ı ve boş veritabanında seed'i çalıştırır. Adres `src/lib/site-url.ts` (`siteBase`, Vercel alan adına düşer; `trustedOrigins` önizleme adreslerini de kabul eder). Postgres istemcisi `prepare: false` (Supabase/Neon havuzlayıcısı, transaction modu).
- **Git:** Repo `github.com/likosertugrul/karinca` (public). Commit kimliği GitHub noreply adresi. Commit mesajlarına Co-Authored-By ya da başka bir Claude/AI ortak yazar satırı ekleme (kullanıcı isteği). `/photos` (ham ekran görüntüleri) git'e girmez.
- **Next 16 notları:** `revalidateTag(tag, "max")` ikinci argüman ister. Adrese bakan istemci bileşeni (`usePathname`) dinamik rotalarda `<Suspense>` içinde olmalı (bkz. `AntTrail`, `HideOn`).
- **Butonlar:** Link'i buton gibi göstermek için `<Link className={buttonVariants({ variant })}>` kullan. Varyantlar: `default` (mor), `outline`, `ink` (kâğıt üstünde), `ghost`, `link`.
- **Hareket azaltma:** `@/hooks/use-reduced-motion` kullan. motion'ın kendi hook'u hidrasyon uyuşmazlığı yapıyor. Ekran genişliğine bağlı davranış için `@/hooks/use-media-query`.
- **3dicons + transform:** Döndürülen veya kaydırılan bir sarmalayıcı içindeki ikonda `mix-blend-multiply` sarmalayıcıya verilmeli, yoksa beyaz zemin görünür.
- **Stencil/mürekkep kırpması:** clip-path'te üst ve alt pay negatif olmalı (`inset(-0.4em …)`), yoksa Ü, İ noktaları ve Ş, Ç çengelleri kesilir.
- **Büyük harf:** Ürün adları gibi Türkçe-İngilizce karışık metinleri `uppercase` yapma.
- **Türkçe:** Saat ekleri için `atTime()` kullan (`src/lib/tr.ts`: "20:00'de", "13:00'te"). Büyük harfe çevrilen İngilizce kelimelere `lang="en"` ver, yoksa "i" harfi "İ" oluyor.
- **Görsel kontrol:** Headless Chrome ile tam sayfa ekran görüntüsü alırken pencereyi uzatma (hero `100svh`). Puppeteer ile kaydırarak parça parça çek.
