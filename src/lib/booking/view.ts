import "server-only";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { appointmentJewelry } from "./jewelry";

/** Yönetim bağlantısıyla randevuyu, hizmeti, sanatçıyı ve takıyı birlikte okur. */
export async function appointmentByToken(token: string) {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const db = await getDb();
  const [row] = await db
    .select({ a: schema.appointments, service: schema.services, artist: schema.artists })
    .from(schema.appointments)
    .innerJoin(schema.services, eq(schema.appointments.serviceId, schema.services.id))
    .leftJoin(schema.artists, eq(schema.appointments.artistId, schema.artists.id))
    .where(eq(schema.appointments.manageToken, token));
  if (!row) return null;
  return { ...row, jewelry: await appointmentJewelry(db, row.a) };
}
