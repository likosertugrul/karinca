import "server-only";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { createDb } from "./client";
import type * as Schema from "./schema";

type Conn = Awaited<ReturnType<typeof createDb>>;

/** PGlite ve postgres-js sürücülerinin ortak tipi: ikisinin birleşimi sorgu tiplerini bozuyor. */
export type Db = PgDatabase<PgQueryResultHKT, typeof Schema>;

const globalForDb = globalThis as unknown as { __karincaDb?: Promise<Conn> };

/** Uygulama içinde tek bağlantı (dev'de hot reload'da yeniden açılmaz). */
export async function getDb(): Promise<Db> {
  if (!globalForDb.__karincaDb) {
    globalForDb.__karincaDb = createDb();
    void globalForDb.__karincaDb.then(closeOnExit);
  }
  return (await globalForDb.__karincaDb).db as unknown as Db;
}

/**
 * PGlite dosyaya yazarken süreç kesilirse veritabanı bozulabiliyor
 * ("could not locate a valid checkpoint record"). Dev sunucusu durdurulurken
 * önce PGlite'ı kapat. SIGKILL'e karşı koruma yok: bozulursa .data/pglite'ı
 * kenara al, db:migrate + db:seed çalıştır.
 */
function closeOnExit(conn: Conn) {
  if (conn.kind !== "pglite") return;
  let closing = false;
  const stop = (signal: NodeJS.Signals) => {
    if (closing) return;
    closing = true;
    conn
      .close()
      .catch(() => {})
      .finally(() => process.kill(process.pid, signal));
  };
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
}

export * as schema from "./schema";
