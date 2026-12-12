"use client";

import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { FormNotice } from "@/components/form/field";
import { buttonVariants } from "@/components/ui/button";
import type { ActionState } from "@/lib/panel/form";
import { DAY_NAMES, type WeekHours } from "@/lib/settings/defaults";
import { cn } from "@/lib/utils";

type Action = (prev: ActionState, form: FormData) => Promise<ActionState>;

/** useActionState + alan hatası yardımcısı. Başarı mesajı birkaç saniye sonra kaybolur. */
export function usePanelForm(action: Action) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, {});
  const [shown, setShown] = useState<ActionState>({});
  const last = useRef(state);
  useEffect(() => {
    if (last.current === state) return;
    last.current = state;
    setShown(state);
    if (state.ok) {
      const t = setTimeout(() => setShown({}), 4000);
      return () => clearTimeout(t);
    }
  }, [state]);
  const err = (f: string) => (state.field === f ? state.error : undefined);
  return { state: shown, action: formAction, pending, err };
}

/** Formun üstündeki genel hata ya da altındaki "kaydedildi" notu. */
export function FormResult({ state, ok = true }: { state: ActionState; ok?: boolean }) {
  if (state.error && !state.field) return <FormNotice>{state.error}</FormNotice>;
  if (ok && state.ok && state.message) return <FormNotice tone="ok">{state.message}</FormNotice>;
  return null;
}

export function SaveButton({ pending, children = "Kaydet", busy = "Kaydediliyor…", className }: { pending: boolean; children?: ReactNode; busy?: string; className?: string }) {
  return (
    <button type="submit" disabled={pending} className={buttonVariants({ variant: "ink", className })}>
      {pending ? busy : children}
    </button>
  );
}

/** Koyu zeminde bilgi notu (FormNotice kâğıt içindir). */
export function PanelNote({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="max-w-2xl border-l-4 border-stencil bg-stencil/10 px-4 py-3 text-[0.95rem] text-kemik">
      {children}
    </div>
  );
}

/** Kâğıt üstünde başlıklı form kartı. */
export function PaperCard({ title, aside, children, className }: { title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn("paper grain px-6 pt-6 pb-8 sm:px-8", className)}>
      <div className="flex items-baseline justify-between gap-4 border-b-2 border-murekkep pb-3">
        <h2 className="font-mono text-[0.75rem] tracking-[0.16em] uppercase">{title}</h2>
        {aside && <span className="text-sm text-murekkep/60">{aside}</span>}
      </div>
      <div className="mt-6">{children}</div>
    </div>
  );
}

/**
 * Haftalık saat tablosu: her gün açık/kapalı ve açılış-kapanış.
 * Alanlar on-0 / open-0 / close-0 adlarıyla gönderilir (0 = Pazartesi).
 */
export function WeekFields({ value, error, errorDay, disabled }: { value: WeekHours; error?: string; errorDay?: number; disabled?: boolean }) {
  const [open, setOpen] = useState(() => value.map(Boolean));
  return (
    <fieldset disabled={disabled} className="disabled:opacity-45">
      <legend className="sr-only">Haftalık çalışma saatleri</legend>
      <ul className="divide-y divide-murekkep/15 border-y border-murekkep/15">
        {DAY_NAMES.map((day, d) => {
          const h = value[d];
          const on = open[d];
          return (
            <li key={day} className={cn("grid grid-cols-[6.5rem_1fr] items-center gap-x-4 gap-y-2 py-2.5 sm:grid-cols-[8rem_7rem_1fr]", errorDay === d && "bg-pas/10")}>
              <span className="font-semibold">{day}</span>
              <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  name={`on-${d}`}
                  checked={on}
                  onChange={(e) => setOpen((o) => o.map((x, i) => (i === d ? e.target.checked : x)))}
                  className="size-4 accent-murekkep"
                />
                {on ? "Açık" : <span className="text-murekkep/55">Kapalı</span>}
              </label>
              <span className={cn("col-span-2 flex items-center gap-2 font-mono sm:col-span-1", !on && "invisible")}>
                <TimeInput name={`open-${d}`} defaultValue={h?.open ?? "12:00"} label={`${day} açılış`} />
                <span aria-hidden className="text-murekkep/50">–</span>
                <TimeInput name={`close-${d}`} defaultValue={h?.close ?? "20:00"} label={`${day} kapanış`} />
              </span>
            </li>
          );
        })}
      </ul>
      {error && <p className="mt-2 text-sm font-medium text-pas-koyu">{error}</p>}
    </fieldset>
  );
}

function TimeInput({ name, defaultValue, label }: { name: string; defaultValue: string; label: string }) {
  return (
    <input
      type="time"
      step={900}
      name={name}
      defaultValue={defaultValue}
      aria-label={label}
      className="h-9 w-[6.5rem] border-0 border-b-2 border-murekkep/30 bg-transparent px-1 text-base tabular-nums focus:border-stencil focus-visible:outline-none"
    />
  );
}

/** "Emin misin?" adımlı tehlikeli buton (silme, satıştan kaldırma). */
export function ConfirmButton({
  label,
  confirm,
  onConfirm,
  tone = "danger",
  className,
}: {
  label: string;
  confirm: string;
  onConfirm: () => Promise<ActionState | void>;
  tone?: "danger" | "plain";
  className?: string;
}) {
  const [asking, setAsking] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  if (!asking)
    return (
      <span className={className}>
        <button type="button" onClick={() => setAsking(true)} className={buttonVariants({ variant: "ghost", size: "sm", className: tone === "danger" ? "text-pas-ink" : "" })}>
          {label}
        </button>
        {error && <span role="alert" className="ml-2 text-sm text-pas-ink">{error}</span>}
      </span>
    );
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-2", className)}>
      <span className="text-sm text-kemik/75">{confirm}</span>
      <button
        type="button"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          const r = await onConfirm();
          setPending(false);
          setAsking(false);
          setError(r && r.error ? r.error : undefined);
        }}
        className={buttonVariants({ variant: tone === "danger" ? "destructive" : "outline", size: "sm" })}
      >
        Evet
      </button>
      <button type="button" onClick={() => setAsking(false)} className={buttonVariants({ variant: "ghost", size: "sm" })}>
        Vazgeç
      </button>
    </span>
  );
}
