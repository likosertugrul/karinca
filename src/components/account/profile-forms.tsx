"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setMarketingConsent } from "@/app/hesabim/actions";
import { CheckField, Field, FormNotice } from "@/components/form/field";
import { buttonVariants } from "@/components/ui/button";
import { authClient, authErrorMessage } from "@/lib/auth/client";
import { formatTrPhone, normalizeTrPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";

export function ProfileForm({ name, phone }: { name: string; phone: string | null }) {
  const router = useRouter();
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const nextName = String(form.get("name")).trim();
        const phoneRaw = String(form.get("phone")).trim();
        const next: typeof errors = {};
        if (nextName.length < 2) next.name = "Adını ve soyadını yaz.";
        if (phoneRaw && !normalizeTrPhone(phoneRaw)) next.phone = "Telefonu 05xx xxx xx xx biçiminde yaz.";
        setErrors(next);
        setNotice(null);
        if (Object.keys(next).length) return;
        setPending(true);
        const { error } = await authClient.updateUser({
          name: nextName,
          phone: phoneRaw ? normalizeTrPhone(phoneRaw)! : "",
        });
        setPending(false);
        if (error) setNotice({ tone: "error", text: authErrorMessage(error) });
        else {
          setNotice({ tone: "ok", text: "Bilgilerin kaydedildi." });
          router.refresh();
        }
      }}
    >
      {notice && <FormNotice tone={notice.tone}>{notice.text}</FormNotice>}
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Ad soyad" name="name" defaultValue={name} autoComplete="name" required error={errors.name} />
        <Field
          label="Telefon"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="05xx xxx xx xx"
          defaultValue={formatTrPhone(phone)}
          error={errors.phone}
        />
      </div>
      <button type="submit" disabled={pending} className={buttonVariants({ variant: "ink" })}>
        {pending ? "Kaydediliyor…" : "Kaydet"}
      </button>
    </form>
  );
}

export function EmailStatus({ email, verified }: { email: string; verified: boolean }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  return (
    <div>
      <p className="font-mono text-[0.7rem] tracking-[0.12em] text-murekkep/70 uppercase">E-posta</p>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-lg break-all">{email}</span>
        <span
          className={cn(
            "rounded-[2px] px-2 py-0.5 font-mono text-[0.68rem] tracking-[0.08em] uppercase",
            verified ? "bg-murekkep text-kemik" : "border border-pas-koyu text-pas-koyu"
          )}
        >
          {verified ? "Doğrulandı" : "Doğrulanmadı"}
        </span>
      </div>
      {!verified && (
        <div className="mt-3 text-[0.95rem] text-murekkep/80">
          {state === "sent" ? (
            <p role="status">Doğrulama bağlantısını gönderdik. Gelen kutunu kontrol et.</p>
          ) : (
            <p>
              Randevu ve sipariş için e-postanı doğrulaman gerekiyor.{" "}
              <button
                type="button"
                disabled={state === "sending"}
                className="font-semibold text-stencil underline underline-offset-4"
                onClick={async () => {
                  setState("sending");
                  const { error } = await authClient.sendVerificationEmail({ email, callbackURL: "/hesabim?dogrulandi=1" });
                  setState(error ? "error" : "sent");
                }}
              >
                {state === "sending" ? "Gönderiliyor…" : "Bağlantıyı tekrar gönder"}
              </button>
            </p>
          )}
          {state === "error" && <p className="mt-1 text-pas-koyu">Gönderilemedi. Biraz sonra tekrar dene.</p>}
        </div>
      )}
    </div>
  );
}

export function ConsentToggles({ email, sms }: { email: boolean; sms: boolean }) {
  const [values, setValues] = useState({ pazarlama_eposta: email, pazarlama_sms: sms });
  const [, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  const change = (kind: "pazarlama_eposta" | "pazarlama_sms", granted: boolean) => {
    setValues((v) => ({ ...v, [kind]: granted }));
    setSaved(false);
    startTransition(async () => {
      await setMarketingConsent(kind, granted);
      setSaved(true);
    });
  };

  return (
    <fieldset>
      <legend className="text-[0.95rem] text-murekkep/85">
        Yeni takı ve kampanya duyuruları. İstediğin zaman buradan kapatabilirsin.
      </legend>
      <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
        <CheckField checked={values.pazarlama_eposta} onChange={(e) => change("pazarlama_eposta", e.target.checked)}>
          E-posta ile
        </CheckField>
        <CheckField checked={values.pazarlama_sms} onChange={(e) => change("pazarlama_sms", e.target.checked)}>
          SMS ile
        </CheckField>
      </div>
      <p role="status" className="mt-3 h-5 text-sm text-murekkep/65">
        {saved ? "Tercihin kaydedildi." : ""}
      </p>
    </fieldset>
  );
}
