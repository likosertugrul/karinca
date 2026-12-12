import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PaperCard } from "@/components/panel/admin-ui";
import { ArtistForm, MoveArtist } from "@/components/panel/artist-forms";
import { adminArtists } from "@/lib/panel/admin-data";
import { requireAdmin } from "@/lib/panel/auth";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Sanatçılar" };

const KIND = { dovme: "Dövme", piercing: "Piercing", on_gorusme: "Ön görüşme" } as const;

export default function ArtistsAdminPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse bg-is" />}>
      <ArtistsAdmin />
    </Suspense>
  );
}

async function ArtistsAdmin() {
  await connection();
  await requireAdmin("/panel/sanatcilar");
  const artists = await adminArtists(new Date());

  return (
    <div className="space-y-12">
      <div>
        <h1 className="poster text-[clamp(2.75rem,1.5rem+5vw,5rem)] leading-none">Sanatçılar</h1>
        <p className="mt-4 max-w-xl text-kemik/65">Sıra, randevu sayfasındaki sırayla aynı. Müşteri isterse sanatçı seçer, istemezse &ldquo;Stüdyoya bırak&rdquo; der.</p>
      </div>

      <ul className="border-t border-kemik/15">
        {artists.map((a, i) => (
          <li key={a.id} className={cn("flex items-center gap-4 border-b border-kemik/10 py-4", !a.active && "opacity-55")}>
            <span aria-hidden className="grid size-12 shrink-0 place-items-center border border-kemik/20 font-display text-2xl text-kemik">
              {a.name.charAt(0)}
            </span>
            <Link href={`/panel/sanatcilar/${a.id}`} className="min-w-0 flex-1 rounded-sm hover:text-stencil-ink focus-visible:outline-2 focus-visible:outline-stencil-ink">
              <span className="font-semibold">{a.name}</span>
              {!a.active && <span className="ml-2 font-mono text-[0.65rem] tracking-[0.1em] text-krom uppercase">pasif</span>}
              <span className="block text-sm text-kemik/55">
                {a.serviceKinds.map((k) => KIND[k]).join(" · ")} · {a.customHours ? "kendi saatleri" : "stüdyo saatleri"}
              </span>
              <span className="block text-sm text-kemik/45">{a.email ? `Hesap: ${a.email}` : "Site hesabı bağlı değil"}</span>
            </Link>
            <span className="hidden font-mono text-sm text-kemik/70 sm:block">{a.upcoming} yaklaşan</span>
            <MoveArtist id={a.id} first={i === 0} last={i === artists.length - 1} />
          </li>
        ))}
      </ul>

      <PaperCard title="Yeni sanatçı" className="max-w-2xl">
        <ArtistForm />
      </PaperCard>
    </div>
  );
}
