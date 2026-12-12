/**
 * Türkiye cep telefonu. Kullanıcı nasıl yazarsa yazsın (0532…, 532…, +90 532…)
 * DB'de E.164 biçiminde ("+905321234567") saklanır.
 */
export function normalizeTrPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  let local: string;
  if (digits.length === 10 && digits.startsWith("5")) local = digits;
  else if (digits.length === 11 && digits.startsWith("05")) local = digits.slice(1);
  else if (digits.length === 12 && digits.startsWith("905")) local = digits.slice(2);
  else return null;
  return `+90${local}`;
}

/** "+905321234567" → "0532 123 45 67" */
export function formatTrPhone(e164: string | null | undefined): string {
  if (!e164) return "";
  const d = e164.replace(/\D/g, "").slice(-10);
  if (d.length !== 10) return e164;
  return `0${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 8)} ${d.slice(8)}`;
}
