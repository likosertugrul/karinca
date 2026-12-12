# Tasarım Yönü: "Karınca Yolu"

## Konu, kitle, iş

- **Konu:** Kadıköy'de, rock/metal kafalı bir ustanın dövme ve piercing stüdyosu. Yanında piercing takısı satan bir dükkân.
- **Kitle:** 18–35 yaş, Kadıköy/Anadolu yakası, IG ve TikTok'tan gelen, mobilde gezen kişiler. Bir kısmı ilk piercing'ini yaptıracak ve tedirgin, bir kısmı koleksiyoncu.
- **Sitenin tek işi:** DM'e yazmadan randevu aldırmak. İkinci iş: takı satmak.

## Fikir

Metal estetiği, ama kopya bir "gotik template" değil. Malzemeyi stüdyonun kendi dünyasından alıyoruz:

- **Termal stencil kâğıdı:** Dövmeci deriye çizimi mor transfer kâğıdıyla aktarır. O mor, bu sitenin vurgu rengi. Hem dövmeye özgü, hem de metal sitelerin klişe kırmızısından ve asit yeşilinden uzak.
- **Konser afişi ve fanzin:** Fotokopi grenli siyah-beyaz, sıkıştırılmış yazılar, bant ve zımba izleri.
- ~~Setlist kâğıdı~~: Denendi, kullanıcı beğenmedi. Yerine yatay kayan hizmet panelleri geldi.
- **🐜 Karınca:** Markanın kendi sembolü.
- **Karanlık masal ve macera filmleri:** Cem abinin sevdiği filmlerden harita, pusula ve Burton silüeti. Aşağıda "İlham katmanı" bölümüne bak.

## İmza öğe: Karınca yolu

Sayfa kaydırıldıkça kenardan küçük bir **karınca sırası yürür**. Bu, kaydırma ilerleme göstergesidir. Sepete ürün eklendiğinde bir karınca o ürünün küçük ikonunu sırtlanıp sepete (yuvaya) taşır. Randevu akışında karıncalar adımlar arasında yol alır.

- Bu tek "cesur" öğedir. Geri kalan her şey sakin ve disiplinli kalır.
- `prefers-reduced-motion` açıksa karıncalar durur ve düz bir ilerleme çizgisine döner.
- SVG ile çizilir, 2 kare yürüme animasyonu yeterli (fanzin hissi, akıcı 3D değil).

## İlham katmanı: Cem abinin sevdikleri

Cem abi Tim Burton filmlerini, Karayip Korsanları'nı, Yüzüklerin Efendisi'ni ve Harry Potter'ı seviyor, omzunda da David Gilmour dövmesi var. Bunlar siteye **atmosfer olarak** girer. Hiçbir filmin logosu, karakteri, fontu, repliği, posteri ya da müziği kullanılmaz. Hem telif/marka riski var, hem de site bir hayran sayfasına dönmemeli. Bilen kişi göz kırpmayı fark etsin, bilmeyen için de tutarlı bir dünya olsun.

Hepsinin ortak paydası **el yapımı ve karanlık bir masal ve macera dünyası**. Bu da "stencil + fanzin" fikriyle iyi birleşiyor: elle çizilmiş, mürekkepli, biraz eğri büğrü.

| İlham | Sitede neye dönüşüyor |
|---|---|
| **Tim Burton**: uzun ince ve eğri silüetler, spiraller, siyah-beyaz çizgili desenler, tatlı-ürkütücü ton | **Karınca maskotu** bu çizgide: uzun, ince, eğri bacaklı, hafif ürkütücü ama sevimli. Siyah-Kemik çizgili desen yalnızca küçük alanlarda kullanılır (yükleniyor durumu, randevu ilerleme çubuğu). Spiral, sayfa yüklenirken dönen öğe. |
| **Karayip Korsanları**: hazine haritası, pusula, deniz kartı, "kayıp" hissi | **404 sayfası** bir deniz kartı: "Burası haritada yok" ve yuvaya dönüş yolu. **İletişim bölümündeki pusula** stüdyonun yönünü gösterir. Sipariş takibinde kargo bir rota çizgisiyle ilerler. |
| **Yüzüklerin Efendisi**: el çizimi fantastik haritalar, yolculuk anlatısı | **Konum bölümü** elle çizilmiş fantastik harita tarzında bir Kadıköy/Acıbadem haritası: Kadıköy iskelesi, Acıbadem, stüdyo. Karınca yolu bu haritada stüdyoya kadar yürür. (Etkileşimli Google/OSM haritası altta yedek olarak durur.) |
| **Harry Potter**: üzerinde ayak izleri yürüyen sihirli harita, hareketli portreler | Karınca yolunun kendisi zaten "harita üstünde yürüyen izler" fikri. **Portföy** "canlı portreler" gibi: fare üstüne gelince ya da mobilde görünür olunca kısa bir video döngüsü oynar (dövmenin bitmiş hali ya da stüdyo anı). |
| **David Gilmour / Pink Floyd**: gitar, uzun soloların sakinliği, ışık | **"Cem kimdir" bölümü**: Gilmour dövmesinin fotoğrafı (Cem izin verirse) ve kısa bir hikâye. Footer'da "Stüdyoda şu an çalan" Spotify listesi (Cem'in kendi listesi). Albüm kapağı veya ikonografi kullanılmaz. |

**Kural:** İmza öğe hâlâ tek: karınca yolu. Bu katman ona yeni bir sahne (harita) ve bir karakter (Burton çizgisinde karınca) veriyor, yeni efekt eklemiyor. Harita, pusula ve spiral, her biri yalnızca bir yerde kullanılır.

**İllüstrasyon:** Cem abi dövmeci. Karıncayı, haritayı ve pusulayı **kendisinin çizmesi** en otantik seçenek. Çizimler taranıp SVG'ye çevrilir. O zamana kadar sade SVG placeholder'lar kullanılır.

## Token sistemi

### Renk

| Ad | Hex | Kullanım |
|---|---|---|
| Mürekkep | `#0E0D0B` | Ana zemin (sıcak siyah, saf siyah değil) |
| İs | `#1B1916` | Kart ve yüzey zemini (ikinci ton `#25221E`) |
| Kemik | `#D9D3C5` | Ana metin, kâğıt yüzeyler |
| Stencil moru | `#5B3FC4` | Dolgu: CTA, seçili durum. Üstünde Kemik metin 4.8:1 |
| Stencil mürekkebi | `#9C85F0` | Mor metin, link, odak halkası. Mürekkep üstünde 6.5:1 |
| Stencil izi | `#7B5CE6` | Yalnızca dekor: karınca yolu, stencil konturu (metinde kullanma, 4.2:1) |
| Krom | `#9EA0A3` | Çizgiler, ikincil metin |
| Pas | `#C24A2E` / metin `#E0694B` | Yalnızca hata ve "stok bitti" |

Kontrast notları (Faz 1'de hesaplandı):
- İlk plandaki `#7B5CE6` küçük metinde AA'yı geçmiyordu. Bu yüzden mor üç tona bölündü.
- Kâğıt (Kemik) yüzeyde odak halkası koyu mor (`#5B3FC4`) olmalı. Açık mor orada 2:1'de kalıyor.

**3dicons notu:** İndirilen WebP'lerin alfa kanalı yok, arka planları beyaz. Bu yüzden yalnızca kâğıt (Kemik) yüzeylerde `mix-blend-mode: multiply` ile kullanılıyor ve kâğıdın dışına taşmamalı. Paletle uyumlu olduğu için clay varyantı seçildi.

### Tipografi

| Rol | Font | Not |
|---|---|---|
| Display | **Grenze Gotisch** (Google Fonts, değişken ağırlık) | Blackletter. Yalnızca büyük başlıklarda ve logoda, sayfada en fazla 1–2 kez. Türkçe karakterleri (ı İ ş ğ) kurulumda test et, eksikse UnifrakturCook'a düş. |
| Gövde | **Archivo** (değişken, genişlik ekseni 62–125) | Gövde normal genişlikte. Afiş başlıklarında ve setlist'te sıkıştırılmış (wdth 62–75) ve büyük harfle. |
| Yardımcı | **Martian Mono** | Fiyat, saat, tarih, ölçüler (16G, 8 mm). |

Ölçek (mobil → masaüstü, `clamp`): 14 / 16 / 20 / 28 / 44 / 72–120 px. Display'de satır aralığı 0.9, harf aralığı 0.

### Düzen

- 12 kolonlu grid, ama bölümler afiş gibi kasıtlı kırılır. Görseller hafifçe taşar, bant parçalarıyla "yapıştırılmış" durur.
- Köşe yarıçapı: 0 veya 2px. Kart yok denecek kadar az. Ayrımı çizgiler ve zemin tonu yapar.
- Mobil öncelikli. Altta sabit "Randevu al" butonu (yalnızca mobilde).

```
ANA SAYFA (masaüstü)
┌──────────────────────────────────────────────┐
│ 🐜 KARINCA   Dövme Piercing Takı Randevu  [♥][⌂]│  ← sade navbar
├──────────────────────────────────────────────┤
│  ▓▓▓ stüdyodan video döngüsü (grenli) ▓▓▓▓▓▓ │
│      Karınca            (blackletter, dev)    │
│      TATTOO · PIERCING · KADIKÖY (sıkışık)    │
│      [ Randevu al ]  [ Takılara bak ]         │
├──────────────────────────────────────────────┤
│ SETLIST              │  stil filtresi + grid  │
│ Dövme ......... ön görüşme │ Japanese Minimal  │
│ Piercing ...... 15 dk  │ Black Color Geek ... │
│                         │ ▢ ▢ ▢ ▢ ▢ ▢          │
├──────────────────────────────────────────────┤
│ Takı vitrini (yatay kaydırma, Martian fiyat)   │
├──────────────────────────────────────────────┤
│ Stüdyo + harita + saatler                     │
├──────────────────────────────────────────────┤
│ Footer: büyük blackletter "Karınca", sosyal  │
└──────────────────────────────────────────────┘
│ kenarda: karınca yolu (scroll ilerleme) 🐜🐜🐜  │
```

## Hareket ilkeleri (Faz 1 revizyonu, 2026-12-12)

Kullanıcının geri bildirimi: tasarım "sade ve hareketsiz" bulundu. Kaydırmayla hareket istendi.

**Tek hareket dili: stencil → mürekkep.** Büyük kelimeler (bölüm başlıkları, hizmet adları, footer'daki "Karınca") önce mor stencil konturu olarak durur, kaydırdıkça soldan sağa Kemik mürekkeple dolar (`InkWord`). Hero'daki açılış koreografisi de aynı fikir. Yeni bir efekt eklerken önce bu dile oturuyor mu diye bak.

| Yer | Hareket |
|---|---|
| Ana sayfa genel | **Karınca kolonileri** (`HomeAntLoop`): dört karınca sırası farklı rotalarda dolaşır (üstten girip sağdan çıkan, sağdan girip yukarı çıkan, alttan tırmanan, altta kısa yürüyen). Her biri farklı hızda, biri kaydırmanın tersine yürür. Mobilde iki koloni. Diğer sayfalarda kenardaki ilerleme izi kalır. |
| Hero | Açılışta stencil karınca çizilir, "Karınca" mürekkeplenir. Kaydırınca karınca aşağı kayıp döner, başlık yukarı çıkıp solar. |
| Afiş bandı | İki sıra dev kelime zıt yönlere kayar. Hızlı kaydırınca eğilir. Ayraçlar karınca. |
| Hizmetler | Masaüstünde bölüm sabitlenir, paneller yatay kayar. Her panelin kelimesi ortaya gelirken mürekkeplenir. Altta karınca ilerlemeyi gösterir. (Eski setlist kâğıdı kaldırıldı, beğenilmedi.) |
| İşler | Dört sütun farklı hızlarda kayar (paralaks). |
| Takı | Kartlar sırayla yükselir. Hover'da takı çizimi döner ve mürekkep rengine geçer. |
| Stüdyo | Rota kaydırdıkça iskeleden stüdyoya çizilir. Varınca çarpı belirir, karıncalar yürür. Bilgi kartı hafif paralaks. |
| CTA | İki satır zıt yönlerden gelir, takvim ikonu döner. |

- Hareket azaltma açıksa hepsi kapanır: kelimeler dolu, sütunlar sabit, hizmetler alt alta, karınca döngüsü yerine düz ilerleme çizgisi.
- Motion Primitives bileşenleri bu ilkelere uyacak şekilde ayarlanır, varsayılan halleriyle kullanılmaz.

## Formlar ve hesap

- **Formlar kâğıtta durur.** Giriş, kayıt, adres, profil: stüdyoda ilk gelişte doldurulan müşteri formu gibi Kemik kâğıt, üstte "KARINCA TATTOO · MÜŞTERİ FORMU" başlığı, alanlar çizginin üstünde (`Field`, `CheckField`). Karanlık zemin okumak ve gezinmek için, kâğıt yazmak için.
- Kâğıt üstünde hata metni `pas-koyu` (#8A2C18, 5.7:1), link `stencil`. Ana düğme `ink`.
- Hesap menüsünde bulunduğun sayfayı küçük bir karınca gösterir. Boş listelerde tek başına yürüyen karınca.
- Sayfanın en üstündeki başlıklar açılışta kendiliğinden mürekkeplenir (`AutoInkWord`).

## Randevu ve panel (Faz 3)

- **Adım yolu:** Sihirbazın üstünde kesik çizgi, geçilen kısım mor dolu. Karınca bulunduğun adıma yürür (hareket azaltmada zıplar). Adım numarası yok, adlar yeterli.
- **Zaman adımı (2026-12-12 revizyonu):** Ay takvimi yerine tek çerçeveli panel. Üstte gün şeridi bugünden başlar (mobil 7, masaüstü 14 gün, ok tuşlarıyla sayfa): gün adı, mono gün numarası, altında boş saat sayısı ya da "dolu". Altında seçili günün saatleri Öğlen / Öğleden sonra / Akşam gruplarında sabit genişlikli mono çipler. En altta karınca ikonlu "Seçimin: …" satırı. Talep modunda gün çipinde sıra rozeti, seçilen günler altta Öğlen / Akşam / Fark etmez segmentiyle listelenir.
- **Sanatçı adımı:** İlk kart "Stüdyoya bırak" (karınca ikonu), sonra sanatçı kartları (Grenze baş harf monogramı). Tek uygun sanatçı varsa ve hizmet piercing ise adım atlanır.
- **Detay formu:** Kemik kâğıt üstünde müşteri formu dili (bkz. Formlar). Talep modunda "Fikir" ve referans görseller öne çıkar.
- **Randevu fişi:** Onay adımında ve yönetim sayfasında kâğıt fiş. Mono başlık, kesik çizgili satırlar, alt kenar delikli (yırtılmış fiş). Kod büyük ve aralıklı.
- **Panel:** Dekorsuz, yoğun liste. Sayılar mono, bekleyen iş varsa `stencil-ink`. Teklif formu kâğıt üstünde, işlem düğmeleri altta. Karınca kolonileri panelde yok, yalnızca kenar izi.
- Mobil alt randevu çubuğu `/randevu`, `/panel`, `/sepet`, `/odeme`'de gizlenir (kendi alt düğmeleri var). Karınca kolonileri de bu sayfalarda yürümez.

## Mağaza ve ödeme (Faz 4, demo)

- **Ürün sayfası:** Solda yapışkan İs paneli: takı çizimi ve altında mm cetveli (seçili uzunluk/çap mor bantla). Fotoğraf gelince galeri bu panelin yerine geçer. Sağda ad (büyük harf değil, Türkçe-İngilizce karışık), malzeme, mono fiyat, seçenek çipleri. Tek değerli seçenek çip değil, sağa yaslı mono özellik satırı. Tükenen kombinasyon üstü çizili, olmayan kombinasyon soluk.
- **Sepete ekleme:** İmza öğenin mağaza anı. Karınca butondan navbardaki sepet ikonuna yandan kavisli yolla uçar (1 sn), rozet zıplar. Hareket azaltmada yalnızca rozet değişir.
- **Sepet ve ödeme:** Satırlar koyu zeminde; özet hep kâğıt fiş (delikli alt kenar). Ödeme formu kâğıt üstünde üç bölüm: İletişim, Teslimat, Ödeme. Demo modunda kart görseli ve salt okunur demo alanları, üstte mor kenarlı "Demo ödeme ekranı" notu. Kapora ödemesi aynı bileşeni taksitsiz kullanır.

## Kaçınılacaklar

- Saf siyah + neon yeşil/kırmızı vurgu (AI'ın metal varsayılanı)
- Kafatası ve alev clip-art'ı. Sembol karınca, kafatası değil.
- Her yerde blackletter. Okunabilirlik önce gelir.
- Sahte stok fotoğrafı. Yalnızca stüdyonun kendi işleri.
- Film ve grup logoları, karakterler, film fontları ("Harry Potter fontu" vb.), replikler, şarkı sözleri, albüm kapakları. İlham atmosferden alınır, malzeme kopyalanmaz.
- "01 / 02 / 03" numaraları. Yalnızca randevu adımlarında kullanılır, çünkü orada sıra gerçekten anlamlı.

## Kopya tonu

Samimi, kısa, Kadıköy ağzı ama küfürsüz. "Siz" değil "sen". Butonlar ne yaptığını söyler: "Randevu al", "Sepete ekle", "Saati onayla". Hata mesajları ne olduğunu ve nasıl düzeltileceğini söyler, özür dilemez.
