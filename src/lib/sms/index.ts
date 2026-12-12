import "server-only";
import { isDemo } from "@/lib/demo";

/**
 * SMS gönderimi. TODO(yayın): Netgsm ya da İleti Merkezi sürücüsü (SMS_PROVIDER, SMS_USER, SMS_PASSWORD, SMS_HEADER).
 * Sağlayıcı yoksa geliştirmede konsola yazar, üretimde sessizce atlar (e-posta asıl kanal).
 * Yalnızca işlem bildirimi (hatırlatma, onay) için: ticari ileti göndermek İYS onayı ister.
 */
export async function sendSms(to: string, text: string) {
  if (isDemo()) return { sent: false };
  if (!process.env.SMS_PROVIDER) {
    if (process.env.NODE_ENV !== "production") console.info(`\n📱 [SMS, gönderilmedi] → ${to}\n   ${text}\n`);
    return { sent: false };
  }
  throw new Error(`SMS sağlayıcısı "${process.env.SMS_PROVIDER}" henüz bağlanmadı.`);
}
