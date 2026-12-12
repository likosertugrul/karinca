import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";

/**
 * Dosya depolama, iki sürücü:
 * - "dosya": yerel klasör (geliştirmede .data/uploads, ya da UPLOAD_DIR). Git'e girmez.
 * - "db": Postgres'teki uploads tablosu. Yayında (Vercel gibi dosya sistemi kalıcı olmayan yerde) UPLOAD_DIR yoksa bu kullanılır.
 * TODO(yayın): trafik artarsa Cloudflare R2 / S3 sürücüsü.
 * Anahtarlar "ref/<kullanıcı>/<rastgele>.webp" gibi; ".." içeremez.
 */
const ROOT = process.env.UPLOAD_DIR ?? ".data/uploads";
const driver = process.env.NODE_ENV === "production" && !process.env.UPLOAD_DIR ? "db" : "dosya";

function checkKey(key: string) {
  if (!/^[a-zA-Z0-9/_-]+\.[a-z0-9]+$/.test(key) || key.includes("..")) throw new Error("Geçersiz dosya anahtarı");
  return key;
}

function resolveKey(key: string) {
  // Çalışma anındaki yükleme klasörü: derleme izlemesine (tracing) girmemeli
  return path.join(/*turbopackIgnore: true*/ ROOT, checkKey(key));
}

export async function putFile(key: string, data: Buffer) {
  if (driver === "db") {
    const db = await getDb();
    await db.insert(schema.uploads).values({ key: checkKey(key), data }).onConflictDoUpdate({ target: schema.uploads.key, set: { data } });
    return;
  }
  const file = resolveKey(key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, data);
}

export async function getFile(key: string): Promise<Buffer | null> {
  try {
    if (driver === "db") {
      const db = await getDb();
      const [row] = await db.select({ data: schema.uploads.data }).from(schema.uploads).where(eq(schema.uploads.key, checkKey(key)));
      return row?.data ?? null;
    }
    return await readFile(resolveKey(key));
  } catch {
    return null;
  }
}
