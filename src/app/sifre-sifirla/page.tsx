import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/password-forms";

export const metadata: Metadata = { title: "Yeni şifre", robots: { index: false } };

export default function SifreSifirlaPage() {
  return (
    <AuthShell title="Şifre" formLabel="Yeni şifre" lead="Yeni şifreni belirle. Diğer cihazlardaki oturumların kapanır.">
      <Suspense fallback={<div className="h-64" />}>
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
