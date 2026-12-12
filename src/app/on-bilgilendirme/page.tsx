import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Missing } from "@/components/legal/legal-page";
import { LEGAL_VERSIONS } from "@/lib/legal/versions";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Ön bilgilendirme formu" };

// TODO(cem): Taslak. Yayından önce hukukçuya kontrol ettirilmeli (Mesafeli Sözleşmeler Yönetmeliği md. 5).
export default async function OnBilgilendirmePage() {
  const { studio, legal, shop } = await getSettings();
  return (
    <LegalPage title="Ön bilgilendirme formu" version={LEGAL_VERSIONS.onBilgilendirme}>
      <p>Siparişini onaylamadan önce, 6502 sayılı Tüketicinin Korunması Hakkında Kanun gereği bilmen gerekenler.</p>
      <h2>Satıcı</h2>
      <p>
        {legal.controllerName ?? <Missing>Resmi unvan</Missing>} ({studio.name}), {studio.addressLine}, {studio.district} / {studio.city}.{" "}
        {legal.taxInfo ?? <Missing>Vergi bilgisi</Missing>} · {studio.email ?? <Missing>E-posta</Missing>} · {studio.phone ?? <Missing>Telefon</Missing>}
      </p>
      <h2>Ürün ve fiyat</h2>
      <p>Siparişindeki ürünler, ölçüleri, adetleri ve vergiler dahil toplam fiyat ödeme sayfasındaki sipariş fişinde yazar.</p>
      <h2>Teslimat</h2>
      <ul>
        <li>Kargo ücreti siparişte gösterilir{shop.freeShippingOverKurus ? "; belirli tutarın üzerinde ücretsizdir" : ""}.</li>
        <li>Sipariş en geç 30 gün içinde teslim edilir. <Missing>Ortalama kargoya veriliş süresi</Missing></li>
        <li>Stüdyodan teslim almayı seçersen hazır olunca haber veririz.</li>
      </ul>
      <h2>Cayma hakkı</h2>
      <p>
        Ürünü teslim aldığın günden itibaren 14 gün içinde gerekçe göstermeden cayabilirsin. Ambalajı açılmış ve sağlık ile hijyen açısından iadesi uygun
        olmayan takılarda cayma hakkı kullanılamaz. Ayrıntılar: <Link href="/iade-ve-cayma">İade ve cayma</Link>.
      </p>
      <h2>Şikâyet</h2>
      <p>Şikâyetlerin için bize yazabilir, ayrıca bulunduğun yerdeki tüketici hakem heyetine ya da tüketici mahkemesine başvurabilirsin.</p>
    </LegalPage>
  );
}
