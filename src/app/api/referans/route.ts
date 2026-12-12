import { randomBytes } from "node:crypto";
import sharp from "sharp";
import { getCurrentUser } from "@/lib/auth";
import { putFile } from "@/lib/storage";

const MAX_BYTES = 10 * 1024 * 1024;

/**
 * Dövme talebi için referans görsel yükleme. Görsel yeniden kodlanır (WebP, en çok 1600 px):
 * böylece dosyanın gerçekten görsel olduğu doğrulanır ve konum gibi EXIF bilgileri silinir.
 */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Görsel yüklemek için giriş yap." }, { status: 401 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Görsel seçilmedi." }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "Görsel en fazla 10 MB olabilir." }, { status: 413 });

  let webp: Buffer;
  try {
    webp = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 })
      .rotate() // EXIF yönünü uygula, sonra EXIF'i at
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
  } catch {
    return Response.json({ error: "Bu dosya açılamadı. JPG, PNG ya da WebP yükle." }, { status: 415 });
  }

  const key = `ref/${user.id}/${randomBytes(12).toString("hex")}.webp`;
  await putFile(key, webp);
  return Response.json({ key, url: `/api/referans/${key}` });
}
