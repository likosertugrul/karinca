import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite WASM dosyalarını kendisi yüklüyor, paketlenmemeli
  serverExternalPackages: ["@electric-sql/pglite"],
  cacheComponents: true,
  // Alışkanlıkla yazılan adresler panele gitsin
  async redirects() {
    return [
      { source: "/admin", destination: "/panel", permanent: false },
      { source: "/yonetim", destination: "/panel", permanent: false },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
