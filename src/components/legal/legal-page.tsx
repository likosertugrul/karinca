import type { ReactNode } from "react";

/** Yasal metin sayfası: okunaklı tek sütun, başlıklar afiş harfiyle. */
export function LegalPage({ title, version, children }: { title: string; version: string; children: ReactNode }) {
  const date = new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeZone: "Europe/Istanbul" }).format(new Date(`${version}T12:00:00Z`));
  return (
    <article className="mx-auto max-w-3xl px-5 py-14 md:px-10 md:py-24">
      <h1 className="poster text-[clamp(2.5rem,1.5rem+4vw,4.5rem)] leading-[0.9]">{title}</h1>
      <p className="mt-4 font-mono text-[0.72rem] tracking-[0.08em] text-krom">Son güncelleme: {date}</p>
      <div className="mt-10 space-y-5 text-[1.02rem] leading-relaxed text-kemik/85 [&_a]:text-stencil-ink [&_a]:underline [&_a]:underline-offset-4 [&_h2]:pt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-kemik [&_li]:pl-1 [&_strong]:text-kemik [&_table]:w-full [&_table]:text-left [&_table]:text-sm [&_td]:border-t [&_td]:border-kemik/10 [&_td]:py-2.5 [&_td]:pr-4 [&_td]:align-top [&_th]:pb-2 [&_th]:pr-4 [&_th]:font-mono [&_th]:text-[0.7rem] [&_th]:font-normal [&_th]:tracking-[0.1em] [&_th]:text-krom [&_th]:uppercase [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </article>
  );
}

/** Henüz girilmemiş işletme bilgisi: sayfada açıkça görünsün ki yayından önce fark edilsin. */
export function Missing({ children }: { children: ReactNode }) {
  return <mark className="rounded-[2px] bg-pas/25 px-1 text-pas-ink">{children} eklenecek</mark>;
}
