import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/password-forms";

export const metadata: Metadata = { title: "Şifremi unuttum", robots: { index: false } };

export default function SifremiUnuttumPage() {
  return (
    <AuthShell title="Şifre" formLabel="Şifre sıfırlama" lead="E-postanı yaz, yeni şifre belirlemen için bir bağlantı gönderelim.">
      <ForgotPasswordForm />
    </AuthShell>
  );
}
