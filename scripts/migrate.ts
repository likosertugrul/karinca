import { createDb } from "../src/lib/db/client";

async function main() {
  // Neon gibi sağlayıcılarda migration havuzsuz bağlantıyla daha güvenli
  const conn = await createDb(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);
  if (conn.kind === "pglite") {
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    await migrate(conn.db, { migrationsFolder: "drizzle" });
  } else {
    const { migrate } = await import("drizzle-orm/postgres-js/migrator");
    await migrate(conn.db, { migrationsFolder: "drizzle" });
  }
  console.log(`Migration tamam (${conn.kind}).`);
  await conn.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
