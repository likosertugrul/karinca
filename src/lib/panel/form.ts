/** Panel formları için ayrıştırıcılar. Hepsi FormData değerini alır, geçersizse undefined döner. */

export type ActionState = { ok?: boolean; message?: string; error?: string; field?: string };

/** "4.500" ya da "4500,50" → kuruş. Boş → null, geçersiz → undefined. */
export function parseLira(v: FormDataEntryValue | null): number | null | undefined {
  const s = String(v ?? "").trim();
  if (!s) return null;
  const n = Number(s.replace(/\./g, "").replace(",", "."));
  if (!Number.isFinite(n) || n < 0 || n > 1_000_000) return undefined;
  return Math.round(n * 100);
}

/** Tam sayı, [min, max] aralığında. Boş → null. */
export function parseInt0(v: FormDataEntryValue | null, min: number, max: number): number | null | undefined {
  const s = String(v ?? "").trim();
  if (!s) return null;
  const n = Number(s);
  if (!Number.isInteger(n) || n < min || n > max) return undefined;
  return n;
}

export function text(v: FormDataEntryValue | null, max = 200): string {
  return String(v ?? "").trim().slice(0, max);
}

export function isTime(v: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
}

/** Kuruşu formdaki TL alanına yaz: 18000 → "180", 4990 → "49,90" */
export function liraInput(kurus: number | null | undefined) {
  if (kurus == null) return "";
  return kurus % 100 ? (kurus / 100).toFixed(2).replace(".", ",") : String(kurus / 100);
}

const TR: Record<string, string> = { ç: "c", ğ: "g", ı: "i", İ: "i", ö: "o", ş: "s", ü: "u", Ç: "c", Ğ: "g", Ö: "o", Ş: "s", Ü: "u" };

/** "Septum Clicker Altın" → "septum-clicker-altin" */
export function slugify(s: string) {
  return s
    .replace(/[çğıİöşüÇĞÖŞÜ]/g, (c) => TR[c] ?? c)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Haftalık saatleri formdan okur: on-0, open-0, close-0 … (0 = Pazartesi). */
export function readWeek(form: FormData): { error: ActionState } | { week: ({ open: string; close: string } | null)[] } {
  const week: ({ open: string; close: string } | null)[] = [];
  for (let d = 0; d < 7; d++) {
    if (form.get(`on-${d}`) !== "on") {
      week.push(null);
      continue;
    }
    const open = text(form.get(`open-${d}`), 5);
    const close = text(form.get(`close-${d}`), 5);
    if (!isTime(open) || !isTime(close)) return { error: { field: `day-${d}`, error: "Açılış ve kapanış saatini yaz." } };
    if (close <= open) return { error: { field: `day-${d}`, error: "Kapanış açılıştan sonra olmalı." } };
    week.push({ open, close });
  }
  return { week };
}
