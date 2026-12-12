"use client";

import { useActionState, useState, useTransition } from "react";
import { cancelByStudio, confirmDeposit, markOutcome, quoteRequest, type QuoteState } from "@/app/panel/actions";
import { Field, FormNotice, TextAreaField } from "@/components/form/field";
import { buttonVariants } from "@/components/ui/button";

export function QuoteForm({
  id,
  suggestedDate,
  defaultDuration,
  artists,
}: {
  id: string;
  suggestedDate?: string;
  defaultDuration?: number | null;
  /** Doluysa talep stüdyoya bırakılmış: sanatçı seçilir */
  artists: { id: string; name: string }[];
}) {
  const [state, action, pending] = useActionState<QuoteState, FormData>(quoteRequest, {});
  const err = (f: string) => (state.field === f ? state.error : undefined);
  return (
    <form action={action} noValidate className="space-y-6">
      <input type="hidden" name="id" value={id} />
      {state.error && !state.field && <FormNotice>{state.error}</FormNotice>}
      {artists.length > 0 && (
        <fieldset>
          <legend className="font-mono text-[0.68rem] tracking-[0.12em] uppercase">Sanatçı</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {artists.map((x, i) => (
              <label
                key={x.id}
                className="cursor-pointer rounded-sm border border-murekkep/25 px-3.5 py-2 text-sm has-checked:border-murekkep has-checked:bg-murekkep has-checked:text-kemik has-focus-visible:outline-2 has-focus-visible:outline-stencil"
              >
                <input type="radio" name="artistId" value={x.id} defaultChecked={i === 0} className="sr-only" />
                {x.name}
              </label>
            ))}
          </div>
          {err("artistId") && <p className="mt-1.5 text-sm font-medium text-pas-koyu">{err("artistId")}</p>}
        </fieldset>
      )}
      <div className="grid gap-6 sm:grid-cols-3">
        <Field label="Gün" name="date" type="date" required defaultValue={suggestedDate} error={err("date")} />
        <Field label="Saat" name="time" type="time" step={300} required error={err("time")} />
        <Field label="Süre (dk)" name="duration" type="number" inputMode="numeric" min={15} max={720} step={15} required defaultValue={defaultDuration ?? 120} error={err("duration")} />
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Ücret (TL)" name="price" inputMode="decimal" placeholder="ör. 4.500" error={err("price")} />
        <Field label="Kapora (TL)" name="deposit" inputMode="decimal" placeholder="Yoksa boş bırak" hint="Girersen saat ayrılır, kapora gelince kesinleşir." error={err("deposit")} />
      </div>
      <TextAreaField label="Müşteriye not" name="note" rows={3} maxLength={1000} placeholder="Tasarım, süre, hazırlık hakkında…" />
      <button type="submit" disabled={pending} className={buttonVariants({ variant: "ink" })}>
        {pending ? "Gönderiliyor…" : "Teklifi gönder"}
      </button>
    </form>
  );
}

export function StatusActions({
  id,
  status,
  isPast,
  depositPaid,
}: {
  id: string;
  status: string;
  isPast: boolean;
  depositPaid: boolean;
}) {
  const [pending, start] = useTransition();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const active = status === "talep" || status === "kapora_bekliyor" || status === "onaylandi";
  if (!active) return null;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {status === "kapora_bekliyor" && (
        <button type="button" disabled={pending} onClick={() => start(() => confirmDeposit(id))} className={buttonVariants()}>
          Kapora ulaştı
        </button>
      )}
      {status === "onaylandi" && isPast && (
        <>
          <button type="button" disabled={pending} onClick={() => start(() => markOutcome(id, "tamamlandi"))} className={buttonVariants()}>
            Tamamlandı
          </button>
          <button type="button" disabled={pending} onClick={() => start(() => markOutcome(id, "gelmedi"))} className={buttonVariants({ variant: "outline" })}>
            Gelmedi
          </button>
        </>
      )}
      {!isPast &&
        (confirmCancel ? (
          <span className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-kemik/75">{depositPaid ? "Kapora iade edilecek olarak işaretlenir. " : ""}Müşteriye e-posta gider.</span>
            <button type="button" disabled={pending} onClick={() => start(() => cancelByStudio(id))} className={buttonVariants({ variant: "destructive" })}>
              Evet, iptal et
            </button>
            <button type="button" onClick={() => setConfirmCancel(false)} className={buttonVariants({ variant: "ghost" })}>
              Vazgeç
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirmCancel(true)} className={buttonVariants({ variant: "ghost", className: "text-pas-ink" })}>
            {status === "talep" ? "Talebi reddet" : "Randevuyu iptal et"}
          </button>
        ))}
    </div>
  );
}
