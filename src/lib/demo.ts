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

/**
 * GEÇİCİ: "kayıt olan herkes yönetici" açık mı? Yalnızca demo modunda geçerlidir,
 * DEMO_MODE kapanınca ayar ne olursa olsun kapanır.
 */
export function openAdminActive(features: { openAdminSignup?: boolean } | null | undefined) {
  return isDemo() && features?.openAdminSignup !== false;
}

/**
 * GEÇİCİ: panel girişsiz açık mı? Yalnızca demo modunda geçerlidir,
 * DEMO_MODE kapanınca ayar ne olursa olsun kapanır.
 */
export function openPanelActive(features: { openPanel?: boolean } | null | undefined) {
  return isDemo() && features?.openPanel !== false;
}
