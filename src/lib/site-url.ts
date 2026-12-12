/**
 * Sitenin dışarıdan erişilen adresi. Sıra: SITE_URL, BETTER_AUTH_URL,
 * Vercel'in üretim alan adı (VERCEL_PROJECT_PRODUCTION_URL), yoksa localhost.
 */
export function siteBase() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined;
  return (process.env.SITE_URL ?? process.env.BETTER_AUTH_URL ?? vercel ?? "http://localhost:3000").replace(/\/$/, "");
}

/** Mutlak adres (e-posta bağlantıları için). */
export function siteUrl(path = "") {
  return `${siteBase()}${path}`;
}

/**
 * Oturum isteklerinin kabul edileceği adresler: ana adres, Vercel'in dağıtım adresleri
 * (önizlemeler) ve virgülle ayrılmış EXTRA_ORIGINS (ör. www'lu alan adı).
 */
export function trustedOrigins() {
  const list = [siteBase()];
  for (const host of [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]) {
    if (host) list.push(`https://${host}`);
  }
  for (const o of (process.env.EXTRA_ORIGINS ?? "").split(",")) if (o.trim()) list.push(o.trim().replace(/\/$/, ""));
  return [...new Set(list)];
}
