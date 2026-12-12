import { and, eq, gt, isNull, lt, lte } from "drizzle-orm";
import { notifyCancelled, sendReminder } from "@/lib/booking/notify";
import { releaseJewelry } from "@/lib/booking/stock";
import { getDb, schema } from "@/lib/db";
import { getSettings } from "@/lib/settings";

/**
 * Saatlik bakım görevi:
 * 1. Kapora ayırma süresi dolan randevuları iptal eder, saati boşa çıkarır, takıyı stoğa geri koyar.
 * 2. Yaklaşan onaylı randevulara hatırlatma (e-posta + SMS) gönderir.
 * Çağrı: GET /api/cron/randevu, Authorization: Bearer {CRON_SECRET}
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Yetkisiz", { status: 401 });
  }
  const db = await getDb();
  const settings = await getSettings();
  const now = new Date();

  const expired = await db
    .update(schema.appointments)
    .set({ status: "iptal", depositStatus: "yok", cancelledAt: now, cancelledBy: "sistem", updatedAt: now })
    .where(and(eq(schema.appointments.status, "kapora_bekliyor"), lt(schema.appointments.holdUntil, now)))
    .returning();
  for (const a of expired) {
    await releaseJewelry(a);
    await notifyCancelled(a, "sistem");
  }

  const horizon = new Date(now.getTime() + settings.booking.reminderHoursBefore * 3_600_000);
  const due = await db
    .select()
    .from(schema.appointments)
    .where(
      and(
        eq(schema.appointments.status, "onaylandi"),
        isNull(schema.appointments.reminderSentAt),
        gt(schema.appointments.startsAt, now),
        lte(schema.appointments.startsAt, horizon)
      )
    );
  for (const a of due) {
    // Önce işaretle: görev iki kez çalışırsa aynı kişiye iki hatırlatma gitmesin
    const [claimed] = await db
      .update(schema.appointments)
      .set({ reminderSentAt: now })
      .where(and(eq(schema.appointments.id, a.id), isNull(schema.appointments.reminderSentAt)))
      .returning();
    if (claimed) await sendReminder(claimed);
  }

  return Response.json({ expired: expired.length, reminded: due.length });
}
