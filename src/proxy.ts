import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * İyimser kontrol: oturum çerezi yoksa hesap sayfalarını hiç render etmeden girişe yönlendir.
 * Asıl yetki kontrolü sayfada (requireUser) ve her server action'da yapılır, çerezin varlığı yetmez.
 */
export function proxy(request: NextRequest) {
  // GEÇİCİ (demo): panel girişsiz açılabiliyor (settings.features.openPanel). Kontrolü sayfaya bırak.
  if (process.env.DEMO_MODE === "1" && request.nextUrl.pathname.startsWith("/panel")) return NextResponse.next();
  if (!getSessionCookie(request)) {
    const url = new URL("/giris", request.url);
    url.searchParams.set("sonra", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/hesabim/:path*", "/panel/:path*"],
};
