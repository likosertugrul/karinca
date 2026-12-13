import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal/legal-page";
import { LEGAL_VERSIONS } from "@/lib/legal/versions";

export const metadata: Metadata = { title: "Çerez politikası" };

/** Yeni bir çerez ya da yerel kayıt eklenince bu tabloya ve LEGAL_VERSIONS.cerez'e işle. */
export default function CerezPage() {
  return (
    <LegalPage title="Çerez politikası" version={LEGAL_VERSIONS.cerez}>
      <p>
        Sitede yalnızca çalışması için zorunlu olan çerezleri ve tarayıcı kayıtlarını kullanıyoruz. Reklam, takip ya da istatistik
        çerezi yok. Zorunlu çerezler için onay gerekmez, ama neler olduğunu bilmeni isteriz.
      </p>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Ad</th>
              <th>Ne işe yarar</th>
              <th>Süre</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="font-mono text-xs">better-auth.session_token</td>
              <td>Giriş yaptığında oturumunu açık tutar.</td>
              <td>30 gün ya da çıkış yapana kadar</td>
            </tr>
            <tr>
              <td className="font-mono text-xs">karinca:cerez</td>
              <td>Bu bilgilendirmeyi gördüğünü hatırlar (tarayıcı kaydı, sunucuya gitmez).</td>
              <td>Sen silene kadar</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Bazı ürün sayfalarında YouTube videosu var. Video sen oynat düğmesine basana kadar yüklenmez, YouTube&apos;a bağlanılmaz;
        yalnızca kapak resmi gösterilir. Oynattığında video YouTube&apos;un çerezsiz oynatıcısından (youtube-nocookie.com) açılır. Bu
        durumda YouTube kendi gizlilik kurallarına göre tarayıcına kayıt bırakabilir.
      </p>
      <p>
        Sepet ve ödeme eklendiğinde bunlar için gereken zorunlu kayıtlar da bu listeye eklenecek. İleride istatistik çerezi kullanmak
        istersek önce onayını isteyeceğiz.
      </p>
      <p>
        Çerezleri tarayıcı ayarlarından silebilirsin. Oturum çerezini silersen çıkış yapmış olursun. Ayrıntılar için{" "}
        <Link href="/kvkk">aydınlatma metni</Link>.
      </p>
    </LegalPage>
  );
}
