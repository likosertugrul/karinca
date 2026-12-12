import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { getDb } from "@/lib/db";
import { buildAuth, type Auth } from "./config";

const globalForAuth = globalThis as unknown as { __karincaAuth?: Promise<Auth> };

/** Tek Better Auth örneği. DB bağlantısı async açıldığı için örnek de async. */
export function getAuth() {
  globalForAuth.__karincaAuth ??= getDb().then(buildAuth);
  return globalForAuth.__karincaAuth;
}

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  role: "customer" | "artist" | "admin";
  phone: string | null;
};

/**
 * Oturumdaki kullanıcı ya da null. İstek başına bir kez okunur.
 * Çerez okuduğu için çağıran bileşen <Suspense> içinde olmalı (Cache Components).
 */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  // Oturum kontrolü saate bakıyor (süre dolmuş mu). Partial Prefetching çerezleri önceden okuyabildiği için
  // yalnızca headers() yetmiyor: connection() okumayı gerçek isteğe bağlar.
  await connection();
  const requestHeaders = await headers();
  const auth = await getAuth();
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session) return null;
  const u = session.user;
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    emailVerified: u.emailVerified,
    image: u.image ?? null,
    role: (u.role as SessionUser["role"]) ?? "customer",
    phone: (u.phone as string | null) ?? null,
  };
});

/** Giriş zorunlu sayfalar için. Oturum yoksa girişe, sonra geri buraya gönderir. */
export async function requireUser(returnTo: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/giris?sonra=${encodeURIComponent(returnTo)}`);
  return user;
}
