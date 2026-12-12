import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Missing } from "@/components/legal/legal-page";
import { LEGAL_VERSIONS } from "@/lib/legal/versions";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Ticari ileti ve açık rıza metni" };

// TODO(cem): Hukukçu kontrolü. Gönderim başlamadan önce İYS (İleti Yönetim Sistemi) kaydı yapılmalı.
export default async function AcikRizaPage() {
  const { studio, legal } = await getSettings();
  return (
    <LegalPage title="Ticari elektronik ileti ve açık rıza metni" version={LEGAL_VERSIONS.acikRiza}>
      <p>
        Kayıt formunda ya da hesabında &quot;E-posta ile&quot; veya &quot;SMS ile&quot; kutusunu işaretlersen,{" "}
        {legal.controllerName ?? <Missing>Resmi unvan</Missing>} ({studio.name}) tarafından seçtiğin kanaldan sana yeni takılar,
        kampanyalar, misafir sanatçı günleri ve stüdyo duyuruları hakkında ticari elektronik ileti gönderilmesine ve bu amaçla ad
        soyad, e-posta ve telefon bilgilerinin işlenmesine onay vermiş olursun.
      </p>
      <ul>
        <li>Onay vermek isteğe bağlıdır. Vermesen de hesap açabilir, randevu alabilir, sipariş verebilirsin.</li>
        <li>
          Onayını istediğin zaman <Link href="/hesabim">hesabındaki</Link> iletişim izinlerinden ya da gelen iletideki bağlantıdan,
          ücretsiz geri çekebilirsin.
        </li>
        <li>Randevu hatırlatması, sipariş ve kargo bilgisi gibi işlem bildirimleri bu onaydan bağımsızdır.</li>
        <li>Onayın, 6563 sayılı Kanun kapsamında İleti Yönetim Sistemi&apos;ne (İYS) kaydedilir.</li>
      </ul>
      <p>
        Verilerinin nasıl işlendiğiyle ilgili ayrıntılar <Link href="/kvkk">aydınlatma metninde</Link>.
      </p>
    </LegalPage>
  );
}
