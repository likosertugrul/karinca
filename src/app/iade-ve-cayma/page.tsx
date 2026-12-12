import type { Metadata } from "next";
import { LegalPage, Missing } from "@/components/legal/legal-page";
import { LEGAL_VERSIONS } from "@/lib/legal/versions";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "İade ve cayma" };

// TODO(cem): Taslak. İade adresi, kargo firması ve iade masrafı netleşmeli; hukukçuya kontrol ettirilmeli.
export default async function IadePage() {
  const { studio } = await getSettings();
  return (
    <LegalPage title="İade ve cayma" version={LEGAL_VERSIONS.iade}>
      <h2>14 gün içinde cayabilirsin</h2>
      <p>Takıyı teslim aldığın günden itibaren 14 gün içinde, gerekçe göstermeden iade edebilirsin. Bize yazman yeterli.</p>
      <h2>Hijyen istisnası</h2>
      <p>
        Piercing takıları vücuda takılan ürünlerdir. Ambalajı açılmış ya da denenmiş takılar sağlık ve hijyen nedeniyle iade alınamaz. Ambalajı açılmamış
        takılar iade edilebilir.
      </p>
      <h2>Nasıl iade ederim?</h2>
      <ul>
        <li>{studio.email ? `${studio.email} adresine` : <Missing>İade e-postası</Missing>} sipariş numaranla yaz.</li>
        <li>Takıyı açılmamış ambalajıyla stüdyoya getir ya da kargoyla gönder. <Missing>Anlaşmalı kargo ve iade kodu</Missing></li>
        <li>Ürün bize ulaştıktan sonra en geç 14 gün içinde ödemen, ödediğin karta iade edilir.</li>
      </ul>
      <h2>Hatalı ya da hasarlı ürün</h2>
      <p>Takı hatalı ya da hasarlı geldiyse fotoğrafıyla bize yaz; değişim ya da iade masrafı bize ait.</p>
    </LegalPage>
  );
}
