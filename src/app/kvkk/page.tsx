import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Missing } from "@/components/legal/legal-page";
import { LEGAL_VERSIONS } from "@/lib/legal/versions";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "KVKK aydınlatma metni" };

// TODO(cem): Yayından önce bir hukukçuya kontrol ettirilmeli. Yurt dışı aktarım (e-posta sağlayıcısı) için KVKK md. 9 şartları netleşmeli.
export default async function KvkkPage() {
  const { studio, legal } = await getSettings();
  const contact = legal.kvkkEmail ?? studio.email;

  return (
    <LegalPage title="Kişisel verilerin işlenmesi hakkında aydınlatma metni" version={LEGAL_VERSIONS.aydinlatma}>
      <p>
        Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) uyarınca, sitemizi kullanırken, hesap açarken, randevu
        alırken ya da sipariş verirken hangi bilgilerini neden işlediğimizi anlatır.
      </p>

      <h2>Veri sorumlusu</h2>
      <p>
        {legal.controllerName ?? <Missing>Resmi unvan</Missing>} ({studio.name}), {studio.addressLine}, {studio.district} /{" "}
        {studio.city}. {legal.taxInfo ?? <Missing>Vergi bilgisi</Missing>}
      </p>

      <h2>Hangi verilerini işliyoruz?</h2>
      <ul>
        <li><strong>Kimlik:</strong> ad soyad.</li>
        <li><strong>İletişim:</strong> e-posta, telefon, teslimat adresi.</li>
        <li><strong>Müşteri işlemi:</strong> randevu, sipariş, ödeme durumu (kart bilgin bize ulaşmaz, ödeme kuruluşunda kalır), favori takılar.</li>
        <li><strong>İşlem güvenliği:</strong> şifrenin geri çevrilemez özeti, oturum kayıtları, IP adresi ve tarayıcı bilgisi.</li>
        <li><strong>Pazarlama:</strong> yalnızca izin verdiysen, duyuru tercihlerin.</li>
      </ul>
      <p>
        Dövme ve piercing öncesinde sağlık bilgisi (alerji, kullandığın ilaçlar gibi) gerekiyorsa bunu stüdyoda ayrı bir formla ve
        açık rızanla alırız. Site üzerinden sağlık verisi toplamıyoruz.
      </p>

      <h2>Neden işliyoruz ve hukuki sebebimiz ne?</h2>
      <ul>
        <li>Hesabını açmak, randevunu ve siparişini yürütmek: sözleşmenin kurulması ve ifası (KVKK md. 5/2-c).</li>
        <li>Fatura düzenlemek, yasal saklama sürelerine uymak: hukuki yükümlülük (md. 5/2-ç).</li>
        <li>Hesabını ve siteyi güvende tutmak, kötüye kullanımı önlemek: meşru menfaat (md. 5/2-f).</li>
        <li>Yeni takı ve kampanya duyuruları göndermek: yalnızca açık rızanla (md. 5/1). <Link href="/acik-riza">Açık rıza metni</Link></li>
      </ul>

      <h2>Kimlerle paylaşıyoruz?</h2>
      <p>Verilerini yalnızca işin gerektirdiği kadarıyla şu taraflarla paylaşırız:</p>
      <ul>
        <li>Ödeme kuruluşu (ödemeyi almak için),</li>
        <li>Kargo firması (siparişini göndermek için),</li>
        <li>E-posta ve SMS hizmet sağlayıcıları (doğrulama, hatırlatma ve sipariş bildirimleri için),</li>
        <li>Barındırma ve veritabanı hizmet sağlayıcısı (sitenin çalışması için),</li>
        <li>Talep etmeleri hâlinde yetkili kamu kurum ve kuruluşları.</li>
      </ul>
      <p>
        E-posta hizmet sağlayıcımızın sunucuları yurt dışında olabilir. Bu aktarım KVKK md. 9&apos;daki şartlara uygun yapılır.
      </p>

      <h2>Nasıl topluyoruz?</h2>
      <p>
        Kayıt, randevu, sipariş ve hesap formlarına yazdıkların ile siteyi kullanırken otomatik oluşan kayıtlar (oturum çerezi gibi)
        yoluyla. Ayrıntı için <Link href="/cerez-politikasi">çerez politikası</Link>.
      </p>

      <h2>Ne kadar saklıyoruz?</h2>
      <p>
        Hesap bilgilerini hesabın açık kaldığı sürece saklarız. Hesabını sildiğinde silinir. Fatura ve sipariş kayıtları vergi
        mevzuatının öngördüğü süre (10 yıl) boyunca, kimliğinden ayrılarak saklanır. Pazarlama izni geri çekildiğinde ileti
        gönderimi durur, iznin geçmişi ispat amacıyla saklanır.
      </p>

      <h2>Hakların</h2>
      <p>KVKK md. 11 uyarınca bize başvurarak şunları isteyebilirsin:</p>
      <ul>
        <li>Verilerinin işlenip işlenmediğini öğrenmek ve işlendiyse bilgi istemek,</li>
        <li>İşlenme amacını ve amaca uygun kullanılıp kullanılmadığını öğrenmek,</li>
        <li>Aktarıldığı üçüncü kişileri bilmek,</li>
        <li>Eksik ya da yanlışsa düzeltilmesini, şartları oluştuysa silinmesini istemek ve bunun aktarılan kişilere bildirilmesini istemek,</li>
        <li>Otomatik sistemlerle analiz sonucu aleyhine bir sonuç çıkmasına itiraz etmek,</li>
        <li>Kanuna aykırı işleme nedeniyle zarara uğradıysan zararın giderilmesini istemek.</li>
      </ul>
      <p>
        Profil bilgilerini ve iletişim izinlerini <Link href="/hesabim">hesabından</Link> kendin değiştirebilir, hesabını
        Güvenlik sayfasından silebilirsin. Diğer talepler için{" "}
        {contact ? <a href={`mailto:${contact}`}>{contact}</a> : <Missing>KVKK başvuru e-postası</Missing>} adresine ya da stüdyo
        adresimize yazılı olarak başvurabilirsin. Başvurunu en geç 30 gün içinde yanıtlarız.
      </p>
    </LegalPage>
  );
}
