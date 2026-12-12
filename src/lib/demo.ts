/**
 * Demo modu (DEMO_MODE=1): sunum için kısayollar.
 * - Yeni hesapların e-postası doğrulanmış sayılır, doğrulama e-postası gitmez.
 * - SMS gönderilmez.
 * - Ödeme ekranları görünür ama ödeme alınmaz; "Öde" düğmesi başarılı ödemeyi taklit eder.
 * Yayında kapatılmalı.
 */
export function isDemo() {
  return process.env.DEMO_MODE === "1";
}
