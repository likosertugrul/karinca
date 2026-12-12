import "server-only";
import { and, asc, desc, eq, gte, inArray, isNull, lt, or, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { appointmentJewelry } from "@/lib/booking/jewelry";
import { canAccess, type Staff } from "./auth";

const cols = {
  id: schema.appointments.id,
  code: schema.appointments.code,
  status: schema.appointments.status,
  startsAt: schema.appointments.startsAt,
  endsAt: schema.appointments.endsAt,
  createdAt: schema.appointments.createdAt,
  holdUntil: schema.appointments.holdUntil,
  depositKurus: schema.appointments.depositKurus,
  depositStatus: schema.appointments.depositStatus,
  customerName: schema.appointments.customerName,
  ageDeclaration: schema.appointments.ageDeclaration,
  preferredDays: schema.appointments.preferredDays,
  serviceName: schema.services.name,
  artistName: schema.artists.name,
  anyArtist: schema.appointments.anyArtist,
};

async function list(staff: Staff, where: SQL | undefined, order: SQL[]) {
  const db = await getDb();
  // Sanatçı kendi randevularını ve stüdyoya bırakılmış (sanatçısız) talepleri görür
  const own = inArray(schema.appointments.artistId, staff.artistIds.length ? staff.artistIds : ["00000000-0000-0000-0000-000000000000"]);
  const scope = staff.isAdmin ? undefined : or(own, isNull(schema.appointments.artistId));
  return db
    .select(cols)
    .from(schema.appointments)
    .innerJoin(schema.services, eq(schema.appointments.serviceId, schema.services.id))
    .leftJoin(schema.artists, eq(schema.appointments.artistId, schema.artists.id))
    .where(and(where, scope))
    .orderBy(...order);
}

export type PanelRow = Awaited<ReturnType<typeof list>>[number];

export async function panelOverview(staff: Staff, now: Date) {
  const [requests, deposits, upcoming, toClose, refunds] = await Promise.all([
    list(staff, eq(schema.appointments.status, "talep"), [asc(schema.appointments.createdAt)]),
    list(staff, eq(schema.appointments.status, "kapora_bekliyor"), [asc(schema.appointments.holdUntil)]),
    list(staff, and(eq(schema.appointments.status, "onaylandi"), gte(schema.appointments.startsAt, now)), [asc(schema.appointments.startsAt)]),
    list(staff, and(eq(schema.appointments.status, "onaylandi"), lt(schema.appointments.startsAt, now)), [desc(schema.appointments.startsAt)]),
    list(staff, eq(schema.appointments.depositStatus, "iade"), [desc(schema.appointments.updatedAt)]),
  ]);
  return { requests, deposits, upcoming, toClose, refunds };
}

export async function panelAppointment(staff: Staff, id: string) {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const db = await getDb();
  const [row] = await db
    .select({ a: schema.appointments, service: schema.services, artist: schema.artists })
    .from(schema.appointments)
    .innerJoin(schema.services, eq(schema.appointments.serviceId, schema.services.id))
    .leftJoin(schema.artists, eq(schema.appointments.artistId, schema.artists.id))
    .where(eq(schema.appointments.id, id));
  if (!row || !canAccess(staff, row.a.artistId)) return null;
  return { ...row, jewelry: await appointmentJewelry(db, row.a) };
}
