import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Missing } from "@/components/legal/legal-page";
import { LEGAL_VERSIONS } from "@/lib/legal/versions";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Mesafeli satış sözleşmesi" };

// TODO(cem): Taslak. Yayından önce hukukçuya kontrol ettirilmeli.
export default async function MesafeliSatisPage() {
  const { studio, legal } = await getSettings();
  return (
    <LegalPage title="Mesafeli satış sözleşmesi" version={LEGAL_VERSIONS.mesafeliSatis}>
      <h2>Taraflar</h2>
      <p>
        <strong>Satıcı:</strong> {legal.controllerName ?? <Missing>Resmi unvan</Missing>} ({studio.name}), {studio.addressLine}, {studio.district} / {studio.city}.
      </p>
      <p>
        <strong>Alıcı:</strong> Siparişte adı, iletişim ve teslimat bilgileri yazan kişi.
      </p>
      <h2>Konu</h2>
      <p>Alıcının sitede sipariş verdiği ürünlerin satışı ve teslimi; tarafların 6502 sayılı Kanun ve Mesafeli Sözleşmeler Yönetmeliği&apos;nden doğan hakları ve borçları.</p>
      <h2>Ürün, fiyat ve ödeme</h2>
      <p>Ürünler, adetler, fiyatlar, kargo ücreti ve toplam tutar sipariş fişinde yer alır. Ödeme kart ile ödeme kuruluşu üzerinden alınır; kart bilgisi satıcıda saklanmaz.</p>
      <h2>Teslimat</h2>
      <p>Ürün, alıcının bildirdiği adrese kargoyla ya da stüdyodan teslim edilir. Teslim süresi 30 günü geçemez.</p>
      <h2>Cayma hakkı</h2>
      <p>
        Alıcı, teslimden itibaren 14 gün içinde cayabilir. İstisnalar ve iade süreci için <Link href="/iade-ve-cayma">İade ve cayma</Link> sayfasına bak.
      </p>
      <h2>Uyuşmazlık</h2>
      <p>Uyuşmazlıklarda tüketici hakem heyetleri ve tüketici mahkemeleri yetkilidir.</p>
    </LegalPage>
  );
}
