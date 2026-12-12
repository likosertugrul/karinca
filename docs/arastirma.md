# Karınca Tattoo: Araştırma Notları

_Son güncelleme: 2026-12-12. Kaynaklar aşağıda. Doğrulanmamış bilgiler "❓" ile işaretli; bunları Cem abiye sor._

## İşletme

| Alan | Bilgi | Kaynak |
|---|---|---|
| Ad | Karınca Tattoo (dövme stüdyosu), piercing tarafı ayrıca "Karınca Piercing" | Instagram, Trendyol |
| Kurucu | Bahadır Cem Börekcioğlu (Cem abi). Rock/metal kafası | tattoofilter, kullanıcı |
| Hizmetler | Dövme, piercing, rasta | tattoofilter |
| Adres | Acıbadem Mah. Şamfıstığı Sk. No:51/B, Kadıköy / İstanbul ❓ (Yandex'te "Acıbadem Cad. 44B", eski Foursquare'de Caferağa yazıyor) | tattoofilter, Yandex |
| Saatler | Her gün 12:00–20:00 ❓ (bir kaynakta Pzt–Çar) | tattoofilter |
| Çalışma şekli | **Tüm işler randevuyla.** Bilgi ve randevu şu an Instagram DM'den | Instagram bio |
| Puan | Yandex'te 4.4 (20 yorum) | Yandex |

## Sosyal medya

- **Instagram @karincatattoo**: doğrulanmış hesap, yaklaşık 19.8K takipçi. Öne çıkanlar dövme stillerini gösteriyor: *Japanese, Arm Tattoo, Girly, Minimal, Black Tattoo, Color, GEEK, Illustration, BIG TATTOOS, Chest*. Bio'da kısaltılmış bir link var (ty.gl, büyük ihtimalle Trendyol mağazası).
- **Instagram @karincapiercing**: piercing için ayrı hesap.
- **YouTube**: "Karınca Tattoo" kanalı (UCerik9T0BBhl-3GKrz8XKrw). Videolar arasında "Karınca Tattoo (mini teaser)" ve "Yoursxlf - Karınca Tattoo" var. İçerik otomatik okunamadı ❓
- **TikTok @karincatattoo**: piercing videoları (örnek: "Kaş Piercing Delimi 🐜"). Karınca emojisi 🐜 marka imzası gibi kullanılıyor.
- **Pinterest @karincatattoostudio**: freehand ve illüstratif işler (ör. Franz Kafka portresi).
- **Facebook**: /karincatattoo

## Trendyol mağazası: "Karınca Piercing"

- Kategori: piercing takıları. Tünel, septum, labret, göbek piercingi, bioplast tutucu, zirkon taşlı modeller, gümüş ürünler.
- Fiyatlar kabaca **43 TL – 570 TL**, çoğu 75–300 TL arası (arama sonucu görüntüsü; canlı fiyatlar değişir).
- Puanlar genelde 4.0–5.0, yorum sayısı düşük. "Hızlı teslimat / aynı gün kargo" rozetleri var.
- Trendyol otomatik erişimi engelliyor (403). **Ürün listesi, görselleri, stok ve varyantlar Cem abiden alınacak** (Trendyol satıcı panelinden Excel dışa aktarma en kolayı).

## Çıkarımlar (tasarıma ve ürüne yansıyacaklar)

1. Randevu şu an tamamen DM'den yürüyor. Sitenin en büyük işi bu yükü almak: hizmet seç, referans görsel yükle, uygun saati seç.
2. Dövme ve piercing iki ayrı akış. Piercing kısa ve standart süreli, dövme ise ön görüşme, referans ve fiyat teklifi gerektiriyor.
3. Portföy, IG öne çıkan kategorileriyle aynı mantıkta stil bazlı filtrelenmeli.
4. 🐜 karınca, markanın kendi sembolü. Görsel kimliğin çıkış noktası bu olmalı.
5. E-ticaret ürünleri küçük, ucuz ve çok varyantlı (çap, uzunluk, renk, malzeme). Varyant yönetimi ve hızlı sepet kritik.

## Cem abinin zevkleri (tasarıma girdi)

- Müzik: rock/metal. **Omzunda David Gilmour dövmesi var.**
- Filmler: Tim Burton filmleri, Karayip Korsanları, Yüzüklerin Efendisi, Harry Potter
- Bunların tasarıma nasıl yansıyacağı: `docs/tasarim.md` → "İlham katmanı"

## Varsayımlar: sorulacakları şimdilik özellik olarak ekliyoruz

Karar (2026-12-12): Cem abiden cevap beklemeden aşağıdakilerin hepsi **özellik olarak yapılacak**. Değerler yönetim panelinden değiştirilebilecek ya da kapatılabilecek. Gerekmeyen sonra çıkarılır. Kodda bu değerler sabit yazılmaz, `settings` tablosundan okunur.

| Konu | Varsayılan | Nasıl esnek kalıyor |
|---|---|---|
| Adres ve saatler | Acıbadem Mah. Şamfıstığı Sk. No:51/B, her gün 12:00–20:00 | Panelden düzenlenir. Sanatçı bazlı saat ve izin günü tanımlanır. |
| Sanatçı sayısı | Çoklu sanatçı/piercer desteği. Başlangıçta yalnızca Cem. | Tek sanatçı varsa randevuda "sanatçı seç" adımı otomatik atlanır. |
| Kapora | Dövmede kapora alınır. Tutar panelden belirlenir. 48 saat öncesine kadar iptal edilirse iade edilir ya da başka randevuya aktarılır, sonrasında yanar. | Hizmet bazlı aç/kapa, tutar ve iade süresi ayarlanır. |
| Piercing hizmetleri | Kulak, burun, septum, kaş, dudak, dil, göbek vb. Her biri için süre ve fiyat (placeholder). | Hizmetler panelden eklenir ve düzenlenir. |
| Piercing + takı | Randevuda mağazadan takı seçilebilir ("takını şimdi seç, stüdyoda tak"). Takı fiyatı ayrı. | Hizmet bazlı "takı dahil" seçeneği var. |
| Rasta | **Siteden çıkarıldı (2026-12-12, kullanıcı isteği).** | Sitede rasta hizmeti yok. |
| Yaş politikası | Dövme 18+. Piercing'de 18 yaş altı veli eşliği ve onam formuyla alınır. | Hizmet bazlı minimum yaş ve veli onayı ayarı. |
| Trendyol | Excel'den içe aktarma. Geçiş döneminde aynı stoğun iki yerde satılmaması için Trendyol Partner API ile stok senkronizasyonu. | Senkronizasyon geçişten sonra kapatılır. |
| Fatura | E-arşiv entegrasyonu sağlayıcıdan bağımsız bir arayüzle kurulur. İlk aşamada sipariş başına manuel fatura numarası girilir. | Sağlayıcı (Paraşüt vb.) sonra takılır. |
| Logo ve görseller | Placeholder: geçici yazı-logo ve düz renk kutular | Gerçek dosyalar gelince değiştirilir. |
| Domain | `karincatattoo.com` varsayılıyor. Müsaitliği kontrol edilecek. | Ayar `.env`'de tutulur. |

### Hâlâ Cem abiden gerçekten alınması gerekenler
- Logo (vektör), fotoğraf ve video arşivi, portföy görselleri
- Trendyol ürün Excel'i, Partner API anahtarları (bunları Cem abi kendisi girer)
- Gerçek fiyatlar, süreler, kapora tutarı
- Şirket ve vergi bilgileri (yasal sayfalar ve sanal POS için)
- Mümkünse kendi çizdiği karınca ve harita illüstrasyonları (bkz. `docs/tasarim.md`)
- Stüdyoda çalan bir Spotify listesi (varsa)

## Kaynaklar

- https://www.instagram.com/karincatattoo/
- https://www.tattoofilter.com/tattoo-studios/istanbul/karincatattoo
- https://yandex.com/maps/org/karinca_tattoo/19003368524/
- https://tr.foursquare.com/v/karinca-tattoo/56352f2b498e7e66a42f7747
- https://www.youtube.com/channel/UCerik9T0BBhl-3GKrz8XKrw
- https://www.youtube.com/watch?v=A-iNs_SXXyo
- https://www.tiktok.com/@karincatattoo
- https://tr.pinterest.com/karincatattoostudio/
- https://www.trendyol.com/karinca-piercing-gumus-piercing-x-b155917-r5-c109007
