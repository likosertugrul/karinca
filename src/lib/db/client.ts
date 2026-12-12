import * as schema from "./schema";

/**
 * DATABASE_URL varsa normal Postgres (postgres-js), yoksa geliştirme için
 * PGlite (.data/pglite klasöründe, süreç içinde çalışan Postgres).
 * Bu dosya script'lerden de kullanılır, o yüzden "server-only" içermez.
 */
export async function createDb(url = process.env.DATABASE_URL) {
  if (url) {
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const postgres = (await import("postgres")).default;
    // prepare: false → Neon/Supabase havuzlayıcısı (PgBouncer, transaction modu) ile uyumlu
    const client = postgres(url, { max: 5, prepare: false });
    return { kind: "postgres" as const, db: drizzle(client, { schema }), close: () => client.end() };
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL tanımlı değil. Üretimde PGlite kullanılmaz.");
  }
  const { drizzle } = await import("drizzle-orm/pglite");
  const { PGlite } = await import("@electric-sql/pglite");
  const { mkdirSync } = await import("node:fs");
  const dir = process.env.PGLITE_DIR ?? ".data/pglite";
  mkdirSync(dir, { recursive: true });
  const client = new PGlite(dir);
  return { kind: "pglite" as const, db: drizzle(client, { schema }), close: () => client.close() };
}
