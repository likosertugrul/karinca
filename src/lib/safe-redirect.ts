/** Yalnızca site içi yollara dönülür ("//kotu.site" ya da tam URL kabul edilmez). */
export function safeReturnTo(value: string | null | undefined, fallback = "/hesabim") {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}
