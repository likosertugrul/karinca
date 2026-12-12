"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Field, FormNotice } from "@/components/form/field";
import { buttonVariants } from "@/components/ui/button";
import { authClient, authErrorMessage } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

const PAPER_LINK = "font-semibold text-stencil underline-offset-4 hover:underline";

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (sent) {
    return (
      <div className="space-y-6">
        <FormNotice tone="ok">
          Bu e-postayla bir hesap varsa şifre sıfırlama bağlantısını gönderdik. Gelen kutunu (ve gereksiz klasörünü) kontrol et.
          Bağlantı 1 saat geçerli.
        </FormNotice>
        <Link href="/giris" className={PAPER_LINK}>
          Girişe dön
        </Link>
      </div>
    );
  }

  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={async (e) => {
        e.preventDefault();
        const email = String(new FormData(e.currentTarget).get("email")).trim();
        if (!/^\S+@\S+\.\S+$/.test(email)) {
          setError("E-posta adresini kontrol et.");
          return;
        }
        setPending(true);
        setError("");
        const { error } = await authClient.requestPasswordReset({ email, redirectTo: "/sifre-sifirla" });
        setPending(false);
        // Hesap var mı yok mu belli etmemek için hata yoksa hep aynı mesaj
        if (error && error.status === 429) setError(authErrorMessage(error));
        else setSent(true);
      }}
    >
      <Field label="E-posta" name="email" type="email" autoComplete="email" inputMode="email" required error={error} />
      <button type="submit" disabled={pending} className={cn(buttonVariants({ variant: "ink", size: "lg" }), "w-full")}>
        {pending ? "Gönderiliyor…" : "Sıfırlama bağlantısı gönder"}
      </button>
      <Link href="/giris" className={cn(PAPER_LINK, "inline-block")}>
        Girişe dön
      </Link>
    </form>
  );
}

export function ResetPasswordForm() {
  const params = useSearchParams();
  const token = params.get("token");
  const linkBroken = !token || params.get("error") === "INVALID_TOKEN";
  const [errors, setErrors] = useState<{ password?: string; repeat?: string }>({});
  const [notice, setNotice] = useState("");
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  if (linkBroken) {
    return (
      <div className="space-y-6">
        <FormNotice>Bağlantının süresi dolmuş ya da daha önce kullanılmış.</FormNotice>
        <Link href="/sifremi-unuttum" className={cn(buttonVariants({ variant: "ink" }), "w-full")}>
          Yeni bağlantı iste
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="space-y-6">
        <FormNotice tone="ok">Şifren değişti. Güvenlik için diğer cihazlardaki oturumlarını kapattık.</FormNotice>
        <Link href="/giris" className={cn(buttonVariants({ variant: "ink" }), "w-full")}>
          Giriş yap
        </Link>
      </div>
    );
  }

  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const password = String(form.get("password"));
        const repeat = String(form.get("repeat"));
        const next: typeof errors = {};
        if (password.length < 8) next.password = "Şifre en az 8 karakter olmalı.";
        else if (password !== repeat) next.repeat = "Şifreler aynı değil.";
        setErrors(next);
        if (Object.keys(next).length) return;
        setPending(true);
        const { error } = await authClient.resetPassword({ newPassword: password, token });
        setPending(false);
        if (error) setNotice(authErrorMessage(error));
        else setDone(true);
      }}
    >
      {notice && <FormNotice>{notice}</FormNotice>}
      <Field
        label="Yeni şifre"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        hint="En az 8 karakter."
        error={errors.password}
      />
      <Field label="Yeni şifre (tekrar)" name="repeat" type="password" autoComplete="new-password" required error={errors.repeat} />
      <button type="submit" disabled={pending} className={cn(buttonVariants({ variant: "ink", size: "lg" }), "w-full")}>
        {pending ? "Kaydediliyor…" : "Şifremi değiştir"}
      </button>
    </form>
  );
}
