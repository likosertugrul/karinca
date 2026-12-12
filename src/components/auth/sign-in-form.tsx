"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Field, FormNotice } from "@/components/form/field";
import { buttonVariants } from "@/components/ui/button";
import { authClient, authErrorMessage } from "@/lib/auth/client";
import { safeReturnTo } from "@/lib/safe-redirect";
import { cn } from "@/lib/utils";
import { GoogleButton, OrDivider } from "./google-button";

const PAPER_LINK = "font-semibold text-stencil underline-offset-4 hover:underline";

export function SignInForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const returnTo = safeReturnTo(params.get("sonra"));
  const [error, setError] = useState(params.get("hata") === "google" ? "Google ile giriş tamamlanamadı. Tekrar dene." : "");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    setError("");
    const { error } = await authClient.signIn.email({
      email: String(form.get("email")).trim(),
      password: String(form.get("password")),
      rememberMe: true,
    });
    if (error) {
      setPending(false);
      setError(authErrorMessage(error));
      return;
    }
    router.replace(returnTo);
    router.refresh();
  }

  const signUpHref = returnTo === "/hesabim" ? "/kayit" : `/kayit?sonra=${encodeURIComponent(returnTo)}`;

  return (
    <>
      {googleEnabled && (
        <>
          <GoogleButton returnTo={returnTo} onError={setError} />
          <OrDivider />
        </>
      )}
      <form onSubmit={onSubmit} noValidate className="space-y-6">
        {error && <FormNotice>{error}</FormNotice>}
        <Field label="E-posta" name="email" type="email" autoComplete="email" inputMode="email" required />
        <div>
          <Field label="Şifre" name="password" type="password" autoComplete="current-password" required />
          <Link href="/sifremi-unuttum" className={cn(PAPER_LINK, "mt-2 inline-block text-sm")}>
            Şifremi unuttum
          </Link>
        </div>
        <button type="submit" disabled={pending} className={cn(buttonVariants({ variant: "ink", size: "lg" }), "w-full")}>
          {pending ? "Giriş yapılıyor…" : "Giriş yap"}
        </button>
      </form>
      <p className="mt-8 text-[0.95rem] text-murekkep/80">
        Hesabın yok mu?{" "}
        <Link href={signUpHref} className={PAPER_LINK}>
          Kayıt ol
        </Link>
      </p>
    </>
  );
}
