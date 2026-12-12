import { buildIcs } from "@/lib/booking/ics";
import { appointmentByToken } from "@/lib/booking/view";
import { getSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/site-url";

export async function GET(_request: Request, ctx: RouteContext<"/randevu/yonet/[token]/takvim.ics">) {
  const { token } = await ctx.params;
  const row = await appointmentByToken(token);
  if (!row || !row.a.startsAt || !row.a.endsAt || row.a.status === "iptal") return new Response("Bulunamadı", { status: 404 });
  const { studio } = await getSettings();
  const ics = buildIcs({
    uid: row.a.id,
    start: row.a.startsAt,
    end: row.a.endsAt,
    title: `Karınca Tattoo: ${row.service.name}`,
    location: `${studio.name}, ${studio.addressLine}, ${studio.district}/${studio.city}`,
    description: `Randevu kodu: ${row.a.code}\nDeğişiklik için: ${siteUrl(`/randevu/yonet/${token}`)}`,
    url: siteUrl(`/randevu/yonet/${token}`),
  });
  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="karinca-${row.a.code}.ics"`,
      "Cache-Control": "private, no-store",
    },
  });
}
