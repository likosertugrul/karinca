import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Archivo, Grenze_Gotisch, Martian_Mono } from "next/font/google";
import { AntTrail } from "@/components/brand/ant-trail";
import { CookieNotice } from "@/components/site/cookie-notice";
import { Footer } from "@/components/site/footer";
import { MobileCta } from "@/components/site/mobile-cta";
import { Navbar } from "@/components/site/navbar";
import { openPanelActive } from "@/lib/demo";
import { getSettings } from "@/lib/settings";
import "./globals.css";

const grenze = Grenze_Gotisch({
  variable: "--font-grenze",
  subsets: ["latin", "latin-ext"],
  weight: "variable",
  display: "swap",
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  display: "swap",
});

const martian = Martian_Mono({
  variable: "--font-martian",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Karınca Tattoo · Kadıköy dövme ve piercing",
    template: "%s · Karınca Tattoo",
  },
  description:
    "Acıbadem, Kadıköy'de dövme, piercing ve takı. Randevunu online al, piercing takını önceden seç.",
};

export const viewport: Viewport = {
  themeColor: "#0e0d0b",
  colorScheme: "dark",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();

  return (
    <html lang="tr" className={`${grenze.variable} ${archivo.variable} ${martian.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#icerik"
          className="sr-only z-[60] bg-stencil px-4 py-2 text-kemik focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          İçeriğe geç
        </a>
        <Navbar openPanel={openPanelActive(settings.features)} />
        {/* Adrese göre değişen dekor: dinamik rotalarda prerender'ı bloklamasın */}
        <Suspense fallback={null}>
          <AntTrail />
        </Suspense>
        <main id="icerik" className="flex-1">
          {children}
        </main>
        <Footer settings={settings} />
        <MobileCta hours={settings.hours} />
        <CookieNotice />
      </body>
    </html>
  );
}
