/**
 * YouTube bağlantılarından video kimliğini çıkarır. Panelde yapıştırılan her biçimi kabul eder:
 * youtu.be/ID, youtube.com/watch?v=ID, /shorts/ID, /embed/ID, /live/ID ya da yalnızca ID.
 * Geçersizse null.
 */
const ID = /^[A-Za-z0-9_-]{11}$/;

export function parseYouTubeId(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  if (ID.test(raw)) return raw;
  let url: URL;
  try {
    url = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www\.|m\.|music\.)/, "");
  let id: string | null = null;
  if (host === "youtu.be") id = url.pathname.split("/")[1] ?? null;
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    id = url.searchParams.get("v");
    if (!id) {
      const [kind, value] = url.pathname.split("/").filter(Boolean);
      if (kind && ["shorts", "embed", "live", "v"].includes(kind)) id = value ?? null;
    }
  }
  return id && ID.test(id) ? id : null;
}

export const youTubeWatchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
/** Çerezsiz alan adı: oynatıcı yalnızca tıklanınca yüklenir */
export const youTubeEmbedUrl = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
export const youTubeThumbUrl = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

/**
 * Videoyu YouTube oEmbed'den doğrular ve başlığını okur (anahtar gerekmez).
 * "yok": silinmiş ya da gizli video. "kapali": sahibi siteye yerleştirmeyi kapatmış.
 * null: YouTube'a ulaşılamadı; kayıt yine de yapılır, başlık boş kalır.
 */
export async function checkYouTubeVideo(id: string): Promise<{ title: string } | "yok" | "kapali" | null> {
  try {
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(youTubeWatchUrl(id))}`, {
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
    if (res.status === 401 || res.status === 403) return "kapali";
    if (res.status === 404 || res.status === 400) return "yok";
    if (!res.ok) return null;
    const data = (await res.json()) as { title?: unknown };
    return { title: typeof data.title === "string" ? data.title.slice(0, 200) : "" };
  } catch {
    return null;
  }
}
