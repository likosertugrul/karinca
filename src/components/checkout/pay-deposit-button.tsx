"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { payDepositDemo } from "@/app/randevu/actions";
import { FormNotice } from "@/components/form/field";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PayDepositButton({ token, label }: { token: string; label: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="space-y-3">
      {error && <FormNotice>{error}</FormNotice>}
      <button
        type="button"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          const res = await payDepositDemo(token);
          if (res.ok) router.push(`/randevu/yonet/${token}?odendi=1`);
          else {
            setError(res.error ?? "Ödeme tamamlanamadı.");
            setPending(false);
          }
        }}
        className={cn(buttonVariants({ variant: "ink", size: "lg" }), "w-full")}
      >
        {pending ? "Onaylanıyor…" : label}
      </button>
    </div>
  );
}
