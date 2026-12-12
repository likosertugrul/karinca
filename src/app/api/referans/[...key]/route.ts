import { getCurrentUser } from "@/lib/auth";
import { getFile } from "@/lib/storage";

/** Referans görseli yalnızca yükleyen kişi ve stüdyo (sanatçı/yönetici) görür. */
export async function GET(_request: Request, ctx: RouteContext<"/api/referans/[...key]">) {
  const { key: parts } = await ctx.params;
  const key = parts.join("/");
  const user = await getCurrentUser();
  if (!user) return new Response(null, { status: 401 });
  const own = key.startsWith(`ref/${user.id}/`);
  if (!own && user.role !== "admin" && user.role !== "artist") return new Response(null, { status: 403 });
  const data = await getFile(key);
  if (!data) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "private, max-age=3600" },
  });
}
