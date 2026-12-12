import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AccountNav } from "@/components/account/account-nav";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: { default: "Hesabım", template: "%s · Hesabım · Karınca Tattoo" }, robots: { index: false } };

export default function HesabimLayout({ children }: { children: ReactNode }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-20">
      <p className="font-mono text-[0.7rem] tracking-[0.12em] text-krom uppercase">Hesabım</p>
      <Suspense fallback={<p className="poster mt-2 h-[1em] text-[clamp(2.75rem,1.5rem+5vw,5.5rem)] leading-none" />}>
        <Greeting />
      </Suspense>
      <div className="mt-10 grid gap-10 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14">
        <AccountNav />
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

async function Greeting() {
  const user = await requireUser("/hesabim");
  const first = user.name.split(" ")[0];
  return <h1 className="poster mt-2 text-[clamp(2.75rem,1.5rem+5vw,5.5rem)] leading-none">Selam, {first}</h1>;
}
