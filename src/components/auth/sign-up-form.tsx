"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { recordSignupConsents } from "@/app/hesabim/actions";
import { CheckField, Field, FormNotice } from "@/components/form/field";
import { buttonVariants } from "@/components/ui/button";
import { authClient, authErrorMessage } from "@/lib/auth/client";
import { normalizeTrPhone } from "@/lib/phone";
import { safeReturnTo } from "@/lib/safe-redirect";
import { cn } from "@/lib/utils";
import { GoogleButton, OrDivider } from "./google-button";

const PAPER_LINK = "font-semibold text-stencil underline underline-offset-4 decoration-stencil/40 hover:decoration-stencil";

type Errors = Partial<Record<"name" | "email" | "phone" | "password" | "aydinlatma", string>>;

export function SignUpForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const returnTo = safeReturnTo(params.get("sonra"));
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name")).trim();
    const email = String(form.get("email")).trim();
    const phoneRaw = String(form.get("phone")).trim();
    const password = String(form.get("password"));

    const next: Errors = {};
    if (name.length < 2) next.name = "Adını ve soyadını yaz.";
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "E-posta adresini kontrol et.";
    if (phoneRaw && !normalizeTrPhone(phoneRaw)) next.phone = "Telefonu 05xx xxx xx xx biçiminde yaz.";
    if (password.length < 8) next.password = "Şifre en az 8 karakter olmalı.";
    if (!form.get("aydinlatma")) next.aydinlatma = "Devam etmek için aydınlatma metnini okuduğunu onayla.";
    setErrors(next);
    setNotice("");
    if (Object.keys(next).length) {
      // İlk hatalı alana odaklan
      const first = Object.keys(next)[0];
      e.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setPending(true);
    const { error } = await authClient.signUp.email({
      name,
      email,
      password,
      phone: phoneRaw ? normalizeTrPhone(phoneRaw)! : undefined,
      callbackURL: "/hesabim?dogrulandi=1",
    });
    if (error) {
      setPending(false);
      setNotice(authErrorMessage(error));
      return;
    }
    await recordSignupConsents({
      email: Boolean(form.get("pazarlama_eposta")),
      sms: Boolean(form.get("pazarlama_sms")),
    });
    router.replace(returnTo === "/hesabim" ? "/hesabim?hosgeldin=1" : returnTo);
    router.refresh();
  }

  return (
    <>
      {googleEnabled && (
        <>
          <GoogleButton returnTo={returnTo} onError={setNotice} />
          <p className="mt-3 text-sm text-murekkep/65">
            Google ile devam edersen{" "}
            <Link href="/kvkk" className={PAPER_LINK}>
              aydınlatma metnini
            </Link>{" "}
            okumuş sayılırsın.
          </p>
          <OrDivider />
        </>
      )}
      <form onSubmit={onSubmit} noValidate className="space-y-6">
        {notice && <FormNotice>{notice}</FormNotice>}
        <Field label="Ad soyad" name="name" autoComplete="name" required error={errors.name} />
        <Field label="E-posta" name="email" type="email" autoComplete="email" inputMode="email" required error={errors.email} />
        <Field
          label="Telefon"
          name="phone"
          type="tel"
          autoComplete="tel-national"
          inputMode="tel"
          placeholder="05xx xxx xx xx"
          hint="Randevu hatırlatması için. Paylaşmayız."
          error={errors.phone}
        />
        <Field
          label="Şifre"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          hint="En az 8 karakter."
          error={errors.password}
        />

        <fieldset className="space-y-4 border-t-2 border-dashed border-murekkep/25 pt-6">
          <legend className="sr-only">Onaylar</legend>
          <div>
            <CheckField name="aydinlatma" aria-invalid={errors.aydinlatma ? true : undefined}>
              <Link href="/kvkk" target="_blank" className={PAPER_LINK}>
                Aydınlatma metnini
              </Link>{" "}
              okudum.
            </CheckField>
            {errors.aydinlatma && <p className="mt-1.5 ml-8 text-sm font-medium text-pas-koyu">{errors.aydinlatma}</p>}
          </div>
          <p className="text-[0.95rem] text-murekkep/85">
            Yeni takı ve kampanya duyurularını almak istersen işaretle (
            <Link href="/acik-riza" target="_blank" className={PAPER_LINK}>
              açık rıza metni
            </Link>
            ):
          </p>
          <div className="flex flex-wrap gap-x-8 gap-y-3 pl-0.5">
            <CheckField name="pazarlama_eposta">E-posta ile</CheckField>
            <CheckField name="pazarlama_sms">SMS ile</CheckField>
          </div>
        </fieldset>

        <button type="submit" disabled={pending} className={cn(buttonVariants({ variant: "ink", size: "lg" }), "w-full")}>
          {pending ? "Hesap oluşturuluyor…" : "Hesap oluştur"}
        </button>
      </form>
      <p className="mt-8 text-[0.95rem] text-murekkep/80">
        Zaten hesabın var mı?{" "}
        <Link href={returnTo === "/hesabim" ? "/giris" : `/giris?sonra=${encodeURIComponent(returnTo)}`} className={PAPER_LINK}>
          Giriş yap
        </Link>
      </p>
    </>
  );
}
