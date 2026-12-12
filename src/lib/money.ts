const whole = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 0, maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Kuruş → "₺249" / "₺249,90" (kuruş varsa iki hane). null ise "Fiyat yakında". */
export function formatPrice(kurus: number | null) {
  if (kurus === null) return "Fiyat yakında";
  return (kurus % 100 === 0 ? whole : cents).format(kurus / 100);
}
