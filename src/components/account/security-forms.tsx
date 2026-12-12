"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckField, Field, FormNotice } from "@/components/form/field";
import { buttonVariants } from "@/components/ui/button";
import { authClient, authErrorMessage } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

export function ChangePasswordForm() {
  const [errors, setErrors] = useState<{ current?: string; next?: string }>({});
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <form
      noValidate
      className="space-y-6"
      onSubmit={async (e) => {
        e.preventDefault();
        const formEl = e.currentTarget;
        const form = new FormData(formEl);
        const currentPassword = String(form.get("current"));
        const newPassword = String(form.get("next"));
        const next: typeof errors = {};
        if (!currentPassword) next.current = "Şu anki şifreni yaz.";
        if (newPassword.length < 8) next.next = "Yeni şifre en az 8 karakter olmalı.";
        setErrors(next);
        setNotice(null);
        if (Object.keys(next).length) return;
        setPending(true);
        const { error } = await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true });
        setPending(false);
        if (error) setNotice({ tone: "error", text: authErrorMessage(error) });
        else {
          formEl.reset();
          setNotice({ tone: "ok", text: "Şifren değişti. Diğer cihazlardaki oturumlarını kapattık." });
        }
      }}
    >
      {notice && <FormNotice tone={notice.tone}>{notice.text}</FormNotice>}
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Şu anki şifre" name="current" type="password" autoComplete="current-password" required error={errors.current} />
        <Field label="Yeni şifre" name="next" type="password" autoComplete="new-password" required hint="En az 8 karakter." error={errors.next} />
      </div>
      <button type="submit" disabled={pending} className={buttonVariants({ variant: "ink" })}>
        {pending ? "Değiştiriliyor…" : "Şifremi değiştir"}
      </button>
    </form>
  );
}

export function SignOutButton({ className }: { className?: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      disabled={pending}
      className={cn(buttonVariants({ variant: "outline" }), className)}
      onClick={async () => {
        setPending(true);
        await authClient.signOut();
        router.replace("/");
        router.refresh();
      }}
    >
      {pending ? "Çıkış yapılıyor…" : "Çıkış yap"}
    </button>
  );
}

export function DeleteAccountForm({ hasPassword }: { hasPassword: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        if (!form.get("confirm")) {
          setError("Silmek için kutuyu işaretle.");
          return;
        }
        const password = String(form.get("password") ?? "");
        if (hasPassword && !password) {
          setError("Şifreni yaz.");
          return;
        }
        setPending(true);
        setError("");
        const { error } = await authClient.deleteUser(hasPassword ? { password } : {});
        if (error) {
          setPending(false);
          setError(authErrorMessage(error));
          return;
        }
        router.replace("/?hesap=silindi");
        router.refresh();
      }}
    >
      {error && <FormNotice>{error}</FormNotice>}
      {hasPassword && <Field label="Şifren" name="password" type="password" autoComplete="current-password" required />}
      <CheckField name="confirm">Hesabımın, adreslerimin ve favorilerimin kalıcı olarak silineceğini anlıyorum.</CheckField>
      <button type="submit" disabled={pending} className={buttonVariants({ variant: "destructive", className: "bg-pas-koyu hover:bg-pas-koyu/90" })}>
        {pending ? "Siliniyor…" : "Hesabımı sil"}
      </button>
    </form>
  );
}
