# Yayına alma: Vercel + Neon + Cloudflare alan adı

Kod: `github.com/likosertugrul/karinca` (main dalı). Her push Vercel'de yeni dağıtım başlatır.

## 1. Vercel projesi
1. vercel.com → **Add New → Project** → GitHub'dan `karinca`'yı seç → **Import**. Ayarlara dokunma (Next.js otomatik tanınır). Build komutu `package.json`'daki `vercel-build`: önce migration, veritabanı boşsa seed, sonra `next build`.
2. İlk dağıtım veritabanı olmadan başarısız olabilir, sorun değil. 2. adımdan sonra yeniden dağıt.

## 2. Veritabanı (Neon, ücretsiz katman)
1. Proje → **Storage → Create Database → Neon** → bölge olarak **Frankfurt (eu-central-1)** seç → projeye bağla.
2. Vercel `DATABASE_URL` ve `DATABASE_URL_UNPOOLED` değişkenlerini kendisi ekler.
3. Proje → **Settings → Functions → Region**: Frankfurt (`fra1`). Veritabanıyla aynı bölge olsun, yoksa sayfalar yavaşlar.

### Neon yerine Supabase
Supabase de Postgres, kodda değişiklik gerekmez. Supabase → proje → **Connect** penceresinden:
- `DATABASE_URL` = **Transaction pooler** adresi (port `6543`)
- `DATABASE_URL_UNPOOLED` = **Session pooler** adresi (port `5432`). "Direct connection" adresini kullanma: yalnızca IPv6, Vercel'den bağlanamıyor.
- Şifredeki özel karakterleri adreste URL-kodla (ör. `@` → `%40`).
- Ücretsiz Supabase projesi bir süre kullanılmazsa duraklatılabiliyor. Neon ise boşta uyuyup ilk istekte kendiliğinden uyanıyor.

## 3. Ortam değişkenleri (Settings → Environment Variables)
| Ad | Değer |
|---|---|
| `BETTER_AUTH_SECRET` | Terminalde `openssl rand -base64 32` çıktısı |
| `BETTER_AUTH_URL` | `https://<alan-adın>` (www'suz, sonda / yok) |
| `EXTRA_ORIGINS` | `https://www.<alan-adın>` |
| `ADMIN_EMAILS` | Yönetici e-postaları, virgülle |
| `DEMO_MODE` | `1` (demo bitince sil) |
| `CRON_SECRET` | `openssl rand -hex 24` çıktısı |

İsteğe bağlı: `RESEND_API_KEY` ve `EMAIL_FROM` (e-posta), `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`, SMS değişkenleri. Ayrıntı `.env.example`'da.
Değişkenleri ekledikten sonra **Deployments → son dağıtım → Redeploy**.

## 4. Alan adı (Cloudflare'de kayıtlı)
1. Vercel → **Settings → Domains** → `<alan-adın>` ve `www.<alan-adın>` ekle. Vercel hangi DNS kaydını istediğini gösterir.
2. Cloudflare → alan adı → **DNS → Records**:
   - `A` kaydı, ad `@`, değer Vercel'in gösterdiği IP (genelde `76.76.21.21`)
   - `CNAME` kaydı, ad `www`, değer Vercel'in gösterdiği adres (genelde `cname.vercel-dns.com`)
   - İkisinde de **Proxy status: DNS only (gri bulut)**. Turuncu bulut Vercel'in SSL sertifikasını engelleyebilir.
3. Birkaç dakika içinde Vercel'de alan adının yanında "Valid Configuration" yazar, SSL'i Vercel kendisi kurar.

## 5. İlk giriş
Sitede `ADMIN_EMAILS`'teki e-postayla **Kayıt ol**. Demo modunda hesap doğrulanmış ve yönetici açılır. Navbar'da "Panel" görünür.

## Bilmen gerekenler
- **Zamanlanmış görev:** `vercel.json` günde bir `/api/cron/randevu`'yu çağırır (Hobby planı en fazla günde bir izin veriyor). Kapora süresi dolan randevular takvimde zaten otomatik boşalır. Yalnızca iptal e-postası ve hatırlatma gecikebilir.
- **Referans görseller** yayında Postgres'te (`uploads` tablosu) tutulur. Trafik artarsa R2/S3'e taşınmalı.
- **Seed** yalnızca veritabanı boşken çalışır, panelde yaptığın değişiklikleri ezmez.
- **Repo herkese açık.** `docs/` ve `CLAUDE.md` dahil her şey görünür. Gizli tutmak istersen GitHub → Settings → Change visibility → Private; Vercel özel repoyla da çalışır.
