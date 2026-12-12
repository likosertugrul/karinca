"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { availabilityByToken, cancelByToken, rescheduleByToken } from "@/app/randevu/actions";
import { FormNotice } from "@/components/form/field";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { TimeStep } from "./time-step";
import type { CatalogService, WizardState } from "./types";

export function ManageActions({
  token,
  service,
  artistId,
  canCancel,
  canReschedule,
  cancelWarning,
}: {
  token: string;
  service: CatalogService;
  artistId: string;
  canCancel: boolean;
  canReschedule: boolean;
  cancelWarning: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"none" | "cancel" | "reschedule">("none");
  const [pick, setPick] = useState<Pick<WizardState, "date" | "time" | "preferredDays">>({ date: null, time: null, preferredDays: [] });
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const loader = useCallback(() => availabilityByToken(token), [token]);

  if (!canCancel && !canReschedule) return null;

  return (
    <div className="space-y-6">
      {error && (
        <div className="paper px-5 py-4">
          <FormNotice>{error}</FormNotice>
        </div>
      )}

      {mode === "none" && (
        <div className="flex flex-wrap gap-3">
          {canReschedule && (
            <button type="button" onClick={() => setMode("reschedule")} className={buttonVariants({ variant: "outline" })}>
              Saati değiştir
            </button>
          )}
          {canCancel && (
            <button type="button" onClick={() => setMode("cancel")} className={buttonVariants({ variant: "ghost", className: "text-pas-ink" })}>
              Randevuyu iptal et
            </button>
          )}
        </div>
      )}

      {mode === "cancel" && (
        <div className="border border-pas/50 p-6">
          <p className="font-semibold">İptal etmek istediğine emin misin?</p>
          {cancelWarning && <p className="mt-2 text-kemik/75">{cancelWarning}</p>}
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={pending}
              className={buttonVariants({ variant: "destructive" })}
              onClick={async () => {
                setPending(true);
                const res = await cancelByToken(token);
                setPending(false);
                if (!res.ok) setError(res.error ?? "İptal edilemedi.");
                setMode("none");
                router.refresh();
              }}
            >
              {pending ? "İptal ediliyor…" : "Evet, iptal et"}
            </button>
            <button type="button" onClick={() => setMode("none")} className={buttonVariants({ variant: "ghost" })}>
              Vazgeç
            </button>
          </div>
        </div>
      )}

      {mode === "reschedule" && (
        <div className="space-y-6 border border-kemik/15 p-5 sm:p-8">
          <TimeStep
            service={service}
            artistId={artistId}
            state={pick}
            update={(p) => setPick((s) => ({ ...s, ...(typeof p === "function" ? p({ ...s } as WizardState) : p) }))}
            loader={loader}
          />
          <div className="flex flex-wrap gap-3 border-t border-kemik/10 pt-6">
            <button
              type="button"
              disabled={!pick.date || !pick.time || pending}
              className={cn(buttonVariants())}
              onClick={async () => {
                setPending(true);
                setError("");
                const res = await rescheduleByToken(token, pick.date!, pick.time!);
                setPending(false);
                if (!res.ok) {
                  setError(res.error ?? "Değiştirilemedi.");
                  return;
                }
                setMode("none");
                router.refresh();
              }}
            >
              {pending ? "Kaydediliyor…" : "Yeni saati kaydet"}
            </button>
            <button type="button" onClick={() => setMode("none")} className={buttonVariants({ variant: "ghost" })}>
              Vazgeç
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
