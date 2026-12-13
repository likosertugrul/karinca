# Karınca Tattoo Sitesi: Yol Haritası

Hedef: Trendyol'daki piercing takısı satışını kendi siteye taşımak, DM üzerinden yürüyen randevuyu online sisteme almak ve üyelik altyapısı kurmak.

Detaylar: [docs/arastirma.md](docs/arastirma.md) · [docs/tasarim.md](docs/tasarim.md)

---

## Faz 0: Hazırlık (Cem abiyle, diğer fazları bloklamaz)
Açık sorular varsayılan değerlerle özellik olarak yapılıyor (bkz. `docs/arastirma.md` → Varsayımlar). Buradakiler yalnızca gerçek içerik:
- [ ] Logo (vektör), stüdyo fotoğrafları ve videoları, portföy görselleri (stil etiketleriyle)
- [ ] Trendyol ürün dışa aktarımı (Excel): ad, varyant, fiyat, stok, görsel
- [ ] Gerçek fiyatlar, süreler, kapora tutarı (panelden girilecek)
- [ ] Cem'in çizdiği karınca maskotu, Kadıköy haritası ve pusula (yoksa placeholder SVG)
- [ ] Domain, şirket ve vergi bilgileri. Sanal POS başvurusu (iyzico veya PayTR) erken başlatılmalı, onay süreci uzun sürebiliyor.

## Faz 1: Temel ve tasarım sistemi ✅ (2026-12-12)
- [x] Next.js projesini kur (Next 16, App Router, TypeScript, Tailwind 4, shadcn/ui)
- [x] Tasarım token'ları: renk, font ve ölçek (`src/app/globals.css`)
- [x] Fontlar: Grenze Gotisch, Archivo, Martian Mono. Türkçe karakter testi geçti.
- [x] Temel bileşenler: buton varyantları (shadcn) ve Motion Primitives `in-view`
- [ ] Watermelon UI'dan bileşen: kurulum komutu doğrulanınca (Faz 2 formlarında değerlendir)
- [x] Navbar (navbar.gallery "Full Screen" mobil menü), Footer (footer.design "Large Type")
- [x] İmza öğe: karınca yolu (scroll ilerleme), reduced-motion desteğiyle. Karınca maskotu Burton çizgisinde.
- [x] Ana sayfa: hero (stencil açılışı), setlist, portföy önizleme, takı, stüdyo, CTA bandı
- [x] Konum bölümü: el çizimi fantastik harita, karınca yolu stüdyoya yürüyor, pusula, "Yol tarifi al" (Google Maps)
- [ ] Konum: etkileşimli harita yedeği (çerez onayı gerektirdiği için Faz 2'deki çerez bandından sonra)
- [x] 404 sayfası: "Burası haritada yok" deniz kartı
- [x] Yükleniyor durumu: spiral, çizgili şerit
- [x] Veritabanı ve ORM kurulumu (Drizzle, dev'de PGlite), temel şema: `settings`, `artists`, `services`
- [x] `settings` tablosu ve varsayılanlar: adres, saatler, iptal süresi, sosyal linkler, özellik bayrakları
- [x] Geçici `/randevu` sayfası (Instagram DM'e yönlendiriyor)
- [x] Mobil altta sabit "Randevu al" çubuğu, "Şu an açık / kapalı" durumu (İstanbul saatiyle)

### Faz 1 revizyonu (kullanıcı geri bildirimi)
- [x] Setlist kâğıdı kaldırıldı: yerine masaüstünde yatay kayan, mürekkeplenen hizmet panelleri
- [x] Trendyol yönlendirmesi kaldırıldı: `products` tablosu, ana sayfada takı vitrini, `/magaza` listesi (kategori filtresi)
- [x] Ana sayfa karınca döngüsü: üstten girip sağdan çıkan, kaydırmayla hızlanan karınca sırası
- [x] Kaydırmaya bağlı hareketler: hero paralaks, afiş bandı, mürekkeplenen başlıklar, paralaks portföy, çizilen harita rotası, CTA, footer

## Faz 2: Üyelik ✅ (2026-12-12)
- [x] E-posta + şifre kaydı ve girişi (Better Auth, Drizzle). Google ile giriş hazır: `GOOGLE_CLIENT_ID/SECRET` girilince düğme görünür.
- [x] E-posta doğrulama, şifre sıfırlama (Resend; anahtar yoksa geliştirmede bağlantılar sunucu konsoluna yazılır)
- [x] Hesabım: profil, iletişim izinleri, adresler, favoriler (ürün kartında kalp), güvenlik (şifre, çıkış, hesap silme)
- [x] Randevular ve siparişler sekmeleri boş durumda, Faz 3 ve 4'te dolacak
- [x] Roller: `customer`, `artist`, `admin`. Yönetici `ADMIN_EMAILS` ile, e-posta doğrulanınca atanır.
- [x] KVKK aydınlatma, açık rıza (ticari ileti) ve çerez politikası sayfaları. Onaylar `consents` tablosunda sürümlü, silinmeyen kayıt.
- [x] Çerez bandı: yalnızca zorunlu çerez olduğu için bilgilendirme. İstatistik eklenirse onay seçeneği gelecek.
- [ ] Cem abiden: resmi unvan, vergi bilgisi, KVKK başvuru e-postası (`settings.legal`). Sayfalarda "eklenecek" olarak görünüyor.
- [ ] Yasal metinleri hukukçuya kontrol ettir. Ticari ileti gönderiminden önce İYS kaydı.
- [ ] Yayın öncesi: Resend alan adı doğrulaması, Google OAuth istemcisi

## Faz 3: Randevu sistemi ✅
- [x] Hizmet modeli: tür, süre, kapora, minimum yaş, veli eşliği yaşı, randevu modu (`dogrudan` / `talep`), takılabilecek takı kategorileri
- [x] Çoklu sanatçı (`artists.service_kinds`). Tek uygun sanatçı varsa "sanatçı seç" adımı atlanır.
- [x] "Stüdyoya bırak" ya da sanatçı seç (2026-12-12). Dövme ve ön görüşmede adım hep görünür. Talepte sanatçı boş kalır, panelde yanıtlarken atanır; doğrudan randevuda ilk boş sanatçıya yazılır.
- [x] Zaman adımı yeniden tasarlandı (2026-12-12): tek panel, gün şeridi (mobil 7, masaüstü 14 gün), saatler öğlen / öğleden sonra / akşam grupları, alt satırda seçim özeti.
- [x] Rasta hizmeti siteden çıkarıldı (2026-12-12)
- [x] Sanatçıya özel çalışma saatleri (`artist_hours`, yoksa stüdyo saatleri) ve izinler (`time_off`, sanatçısız satır = stüdyo kapalı)
- [x] Müsait saat hesabı (`src/lib/booking/slots.ts`): Europe/Istanbul, çakışma, iki yönlü tampon, en az önceden bildirim, en fazla ileri gün. Yazmadan önce sanatçı satırı kilitlenip tekrar kontrol edilir.
- [x] Akış: Hizmet → Sanatçı → Zaman → Detay → Onay. Karınca adımlar arasında yürür, onayda delikli "randevu fişi".
- [x] Dövme için talep modu: müşteri 1–3 uygun gün, bölge, boyut, fikir ve en fazla 3 referans görsel gönderir. Stüdyo panelden saat, süre, ücret, kaporayla döner.
- [x] Yaş beyanı. Dövme 18+, piercing'de hizmete göre veli eşliği (veli adı ve telefonu alınır, onam formu stüdyoda doldurulur).
- [x] Piercing randevusunda takı ve ölçü (varyant) seçimi. Varyant stoğu düşer, iptal/süre aşımında geri döner.
- [x] Bildirimler: oluşturma, teklif, kapora onayı, iptal, erteleme e-postaları; hatırlatma e-posta + SMS (`/api/cron/randevu`)
- [x] Yönetim bağlantısı (`/randevu/yonet/<token>`): 48 saat öncesine kadar iptal ve erteleme. Süre panel ayarından.
- [x] Takvime ekle (.ics ve Google Takvim)
- [x] Hesabım → Randevular listesi
- [x] Asgari stüdyo paneli (`/panel`, yönetici ve sanatçı): talebe dönüş, kapora ulaştı, iptal (kapora iadesi işaretlenir), tamamlandı / gelmedi (kapora yanar)
- [ ] Kapora şimdilik IBAN ile manuel (`settings.booking.depositMethod`). Online kapora Faz 4'teki ödeme sağlayıcısıyla gelecek. Demo modunda `/randevu/yonet/<token>/odeme` sahte ödeme ekranı var.
- [ ] Cem abiden: IBAN ve hesap sahibi, gerçek süreler, kapora tutarları, sanatçı listesi
- [ ] Yayın öncesi: cron'u kur (ör. 15 dakikada bir `GET /api/cron/randevu`, `Authorization: Bearer $CRON_SECRET`), SMS sağlayıcısı (Netgsm / İleti Merkezi), referans görseller için nesne depolama (R2/S3)
- [x] Panelde stüdyo ve sanatçı çalışma saatleri, kapalı günler ve izinler (2026-12-12)
- [ ] Panelden manuel randevu ekleme (Faz 6)

## Faz 4: Mağaza (Trendyol'dan geçiş), kısmen

> Demo modu (`DEMO_MODE=1`): e-posta doğrulaması, SMS ve gerçek ödeme kapalı; ödeme ekranları görünür ama para çekmez. Yayından önce kapat.

- [x] Ürün ve varyant modeli (`products.option_names`, `product_variants`: seçenekler, fiyat, stok). Stok varyantta tutulur.
- [x] `products` tablosu ve `/magaza` listesi. Demo ürünler ve fiyatlar (`TODO(cem)`).
- [x] Ürün sayfası (`/magaza/[slug]`): seçenek çipleri (tükenen kombinasyon üstü çizili), cetvel çizimi, adet, stok durumu
- [ ] Ürün fotoğrafları (şimdilik çizim yer tutucu)
- [x] Sepete ekleme animasyonu: karınca butondan sepet ikonuna uçar, rozet zıplar (`fly-to-cart.ts`)
- [ ] Trendyol Excel'inden içe aktarma script'i
- [ ] Geçiş dönemi için Trendyol Partner API ile stok senkronizasyonu (aynı ürünün iki kanalda satılmaması için). Sonra kapatılabilir.
- [ ] Liste sayfası: filtre (kategori, malzeme, ölçü, fiyat), sıralama
- [x] Ürün sayfası: varyant seçici, ölçü notu, "deliğin yok mu?" randevu bağlantısı. Galeri fotoğraflarla gelecek.
- [x] Sepet (localStorage, sunucuda yeniden fiyatlanır), kargo eşiği, stüdyodan teslim
- [ ] Sepetin üye hesabına bağlanması, kupon
- [x] Ödeme ekranı tasarımı (demo): iletişim, teslimat, kart görünümü, taksit, fiş, sipariş tamam sayfası. Sipariş kaydedilmez.
- [ ] Ödeme: iyzico veya PayTR, 3D Secure, taksit. Kart verisi bizde tutulmaz. `orders` tablosu.
- [ ] Kargo: firma entegrasyonu veya manuel takip numarası, ücretsiz kargo eşiği
- [ ] Sipariş e-postaları, iade talebi
- [ ] Yasal sayfalar: Mesafeli Satış Sözleşmesi, Ön Bilgilendirme Formu, İade ve Cayma taslakları var; hukukçu kontrolü ve satıcı bilgileri bekleniyor
- [ ] E-arşiv fatura: sağlayıcıdan bağımsız bir arayüz. İlk aşamada sipariş başına manuel fatura numarası girilir, sağlayıcı (Paraşüt vb.) sonra eklenir.

## Faz 5: Portföy ve içerik
- [x] Ana sayfa portföyü gerçek fotoğraflarla (6 iş, `src/lib/works.ts`, `public/works/`). Stil filtresi yalnızca işi olan stilleri gösteriyor.
- [ ] Portföy: panelden yükleme, stil filtresi (Japanese, Minimal, Black, Color, Geek, Illustration, Big, Chest), sanatçı filtresi. "Canlı portre": hover veya görünür olunca kısa video döngüsü.
- [ ] "Cem kimdir" sayfası: hikâyesi, Gilmour dövmesi (izinle), sevdiği şeyler
- [ ] Footer'da "Stüdyoda şu an çalan" Spotify embed'i (Cem'in listesi, çerez onayına bağlı)
- [ ] Piercing rehberi ve bakım (aftercare) sayfaları. SEO için önemli.
- [ ] SSS, stüdyo hakkında, iletişim ve harita
- [x] Ürün sayfasında YouTube videosu (panelden bağlantı yapıştırılır, tıklanınca yüklenir) (2026-12-14)
- [ ] YouTube videoları hizmet ve bakım sayfalarında da; Instagram ve TikTok bağlantıları

## Faz 6: Yönetim paneli
- [x] Panel sekmeleri: Mağaza (ürün, seçenek, fiyat, stok, satışa aç/kaldır), Sanatçılar (ekle, düzenle, sırala, pasif yap, hesap bağla, saat, izin), Stüdyo (saatler, kapalı günler, randevu kuralları, IBAN, kargo, adres)
- [ ] Ürün fotoğrafı yükleme, hizmet (fiyat/süre/kapora) yönetimi
- [ ] Randevu takvimi (gün/hafta), manuel randevu ekleme (DM'den gelenler için). Talep onaylama ve kapora işaretleme Faz 3'te `/panel`'de var.
- [ ] Ürün, stok ve sipariş yönetimi
- [ ] Portföy yükleme (stil etiketiyle)
- [ ] Müşteri listesi, randevu geçmişi
- [ ] Basit raporlar: haftalık randevu, satış
- [ ] Ayarlar ekranı: adres, saatler, kapora, iptal süresi, yaş kuralları, hizmet aç/kapa, Trendyol senkronizasyonu aç/kapa

## Faz 7: Yayın
- [ ] SEO: metadata, sitemap, `LocalBusiness` ve `Product` şemaları, Google İşletme Profili bağlantısı
- [ ] Performans: görsel optimizasyonu, Lighthouse ≥ 90 (mobil)
- [ ] Erişilebilirlik: klavye ile gezinme, odak halkaları, kontrast, reduced-motion
- [ ] Analitik (çerez onayına bağlı), hata izleme
- [ ] Domain, SSL, e-posta (SPF/DKIM) ayarları
- [ ] Trendyol'dan geçiş: önce paralel çalıştır, sonra IG bio linkini siteye çevir

---

## Önerilen teknoloji

| Katman | Seçim | Neden |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | SSR/SEO, tek repoda hem API hem UI |
| Stil | Tailwind CSS + shadcn/ui | Watermelon UI ve Motion Primitives shadcn uyumlu |
| Animasyon | Motion (framer-motion) + Motion Primitives | Kullanıcının istediği kütüphane |
| Veritabanı | PostgreSQL (Neon veya Supabase) + Drizzle ORM | İlişkisel veri (randevu, sipariş, stok) |
| Auth | Better Auth | Self-host, rol desteği, Google OAuth |
| Ödeme | iyzico (alternatif: PayTR) | TR sanal POS, taksit, 3DS |
| E-posta | Resend + React Email | |
| SMS | Netgsm veya İleti Merkezi | TR'de randevu hatırlatma için |
| Görsel depolama | Cloudinary veya Supabase Storage | Portföy ve referans yükleme |
| Hosting | Vercel | |

> Ödeme ve SMS sağlayıcısı Cem abinin mevcut anlaşmalarına göre değişebilir.

## Yayın
- [x] GitHub'a gönderildi (`likosertugrul/karinca`), Vercel uyumu: migration + ilk seed dağıtımda, görseller Postgres'te, günlük cron (`docs/yayin.md`)
- [x] Vercel projesi, Supabase veritabanı, ortam değişkenleri, Cloudflare DNS: canlı adres `karinca.likosertugrul.com`
- [ ] **UNUTMA: Panel girişsiz açık (2026-12-13'ten beri, Cem abiye sunum için).** Siteye giren herkes giriş yapmadan paneli açıp değiştirebiliyor. Panel → Stüdyo sekmesinin en altından **Kapat**. `DEMO_MODE` silinince kendiliğinden kapanır.
- [ ] **UNUTMA: "Kayıt olan herkes yönetici" açık (2026-12-13'ten beri, Cem abinin ilk girişi için).** Cem abi hesap açınca Panel → Stüdyo sekmesinin en altından **Kapat**. Bu arada açılan yabancı hesap varsa rolünü düşür. `DEMO_MODE` silinince kendiliğinden kapanır ama yayından önce panelde de kapalı olduğundan emin ol.
