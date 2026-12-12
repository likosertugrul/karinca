"use client";

import { useState } from "react";
import { authClient, authErrorMessage } from "@/lib/auth/client";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function GoogleButton({ returnTo, onError }: { returnTo: string; onError: (message: string) => void }) {
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        const { error } = await authClient.signIn.social({
          provider: "google",
          callbackURL: returnTo,
          newUserCallbackURL: "/hesabim?hosgeldin=1",
          errorCallbackURL: "/giris?hata=google",
        });
        if (error) {
          setPending(false);
          onError(authErrorMessage(error));
        }
      }}
      className={cn(
        buttonVariants({ variant: "outline" }),
        "w-full border-murekkep/40 text-murekkep normal-case tracking-normal [font-variation-settings:'wdth'_100] hover:border-murekkep hover:bg-murekkep/5"
      )}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-5">
        <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8Z" />
        <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z" />
        <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
        <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.3 6.6l4 3.1c.9-2.8 3.6-4.9 6.7-4.9Z" />
      </svg>
      {pending ? "Google'a yönlendiriliyor…" : "Google ile devam et"}
    </button>
  );
}

export function OrDivider() {
  return (
    <div className="my-7 flex items-center gap-4 font-mono text-[0.7rem] tracking-[0.12em] text-murekkep/60 uppercase">
      <span className="h-px flex-1 bg-murekkep/25" />
      ya da
      <span className="h-px flex-1 bg-murekkep/25" />
    </div>
  );
}
