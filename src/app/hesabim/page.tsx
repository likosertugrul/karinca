import { Suspense } from "react";
import Link from "next/link";
import { CardSkeleton, PaperCard } from "@/components/account/paper-card";
import { ConsentToggles, EmailStatus, ProfileForm } from "@/components/account/profile-forms";
import { FormNotice } from "@/components/form/field";
import { getMyConsents } from "@/lib/account/data";
import { requireUser } from "@/lib/auth";

export default function ProfilPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  return (
    <Suspense fallback={<CardSkeleton className="h-[30rem]" />}>
      <Profile searchParams={searchParams} />
    </Suspense>
  );
}

async function Profile({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const [user, consents, params] = await Promise.all([requireUser("/hesabim"), getMyConsents(), searchParams]);

  return (
    <div className="space-y-8">
      {params.hosgeldin && (
        <div className="paper px-5 py-4">
          <FormNotice tone="ok">
            Hesabın hazır.{" "}
            {user.emailVerified
              ? "İlk randevunu almak için takvime göz at."
              : `${user.email} adresine bir doğrulama bağlantısı gönderdik.`}
          </FormNotice>
        </div>
      )}
      {params.dogrulandi && user.emailVerified && (
        <div className="paper px-5 py-4">
          <FormNotice tone="ok">E-postan doğrulandı, teşekkürler.</FormNotice>
        </div>
      )}

      <PaperCard label="Profil">
        <div className="space-y-8">
          <EmailStatus email={user.email} verified={user.emailVerified} />
          <ProfileForm name={user.name} phone={user.phone} />
        </div>
      </PaperCard>

      <PaperCard label="İletişim izinleri">
        <ConsentToggles email={consents.pazarlama_eposta} sms={consents.pazarlama_sms} />
        <p className="text-sm text-murekkep/65">
          Randevu hatırlatması ve sipariş bilgisi bu izinlerden bağımsız gönderilir.{" "}
          <Link href="/acik-riza" className="font-semibold text-stencil underline-offset-4 hover:underline">
            Açık rıza metni
          </Link>
        </p>
      </PaperCard>
    </div>
  );
}
