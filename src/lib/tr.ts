/**
 * Saate bulunma eki: "20:00'de", "13:00'te", "10:30'da".
 * Ek, saatin okunuşundaki son kelimeye göre seçilir (ünlü uyumu ve ünsüz benzeşmesi).
 */
const ONES = ["da", "de", "de", "te", "te", "te", "da", "de", "de", "da"]; // sıfır bir iki üç dört beş altı yedi sekiz dokuz
const TENS: Record<number, string> = { 1: "da", 2: "de", 3: "da", 4: "ta", 5: "de" }; // on yirmi otuz kırk elli

function suffixFor(n: number) {
  if (n % 10 !== 0) return ONES[n % 10];
  if (n === 0) return "da"; // sıfır
  return TENS[n / 10];
}

export function atTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return `${hhmm}'${m === 0 ? suffixFor(h) : suffixFor(m)}`;
}
