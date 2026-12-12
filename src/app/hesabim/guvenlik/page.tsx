import type { Metadata } from "next";
import { headers } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import { SectionTitle } from "@/components/account/empty-state";
import { CardSkeleton, PaperCard } from "@/components/account/paper-card";
import { ChangePasswordForm, DeleteAccountForm, SignOutButton } from "@/components/account/security-forms";
import { getAuth } from "@/lib/auth";

export const metadata: Metadata = { title: "Güvenlik" };

export default function GuvenlikPage() {
  return (
    <>
      <SectionTitle>Güvenlik</SectionTitle>
      <Suspense fallback={<CardSkeleton />}>
        <Security />
      </Suspense>
    </>
  );
}

async function Security() {
  await connection();
  const requestHeaders = await headers();
  const auth = await getAuth();
  const accounts = await auth.api.listUserAccounts({ headers: requestHeaders });
  const hasPassword = accounts.some((a) => a.providerId === "credential");
  const hasGoogle = accounts.some((a) => a.providerId === "google");

  return (
    <div className="space-y-8">
      {hasPassword ? (
        <PaperCard label="Şifre">
          <ChangePasswordForm />
        </PaperCard>
      ) : (
        <PaperCard label="Giriş yöntemi">
          <p className="text-[0.95rem] text-murekkep/85">Bu hesaba Google ile giriş yapıyorsun, ayrı bir şifren yok.</p>
        </PaperCard>
      )}
      {hasPassword && hasGoogle && <p className="text-sm text-kemik/65">Google hesabın da bu hesaba bağlı.</p>}

      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-kemik/10 py-6">
        <p className="text-kemik/75">Bu cihazdaki oturumu kapat.</p>
        <SignOutButton />
      </div>

      <section aria-labelledby="hesap-sil" className="border border-pas/50 p-6 sm:p-8">
        <h3 id="hesap-sil" className="text-xl font-semibold">
          Hesabını sil
        </h3>
        <p className="mt-2 max-w-xl text-[0.95rem] text-kemik/70">
          Hesabın ve ona bağlı bilgiler (profil, adresler, favoriler, iletişim izinleri) kalıcı olarak silinir. Yasal olarak
          saklamamız gereken fatura ve sipariş kayıtları, süresi dolana kadar kimliğinden ayrılarak saklanır.
        </p>
        <div className="paper mt-6 px-6 py-6">
          <DeleteAccountForm hasPassword={hasPassword} />
        </div>
      </section>
    </div>
  );
}
