import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/sign-in-form";
import { googleEnabled } from "@/lib/auth/config";

export const metadata: Metadata = { title: "Giriş yap", robots: { index: false } };

export default function GirisPage() {
  return (
    <AuthShell
      title="Giriş"
      formLabel="Giriş"
      lead="Randevularını, siparişlerini ve favori takılarını hesabından takip et."
    >
      <Suspense fallback={<div className="h-80" />}>
        <SignInForm googleEnabled={googleEnabled} />
      </Suspense>
    </AuthShell>
  );
}
