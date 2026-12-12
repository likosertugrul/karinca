"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Field, TextAreaField } from "@/components/form/field";
import { buttonVariants } from "@/components/ui/button";
import {
  addTimeOff,
  createArtist,
  deleteArtist,
  deleteTimeOff,
  moveArtist,
  saveArtistHours,
  setArtistActive,
  updateArtist,
} from "@/app/panel/sanatcilar/actions";
import type { WeekHours } from "@/lib/settings/defaults";
import { cn } from "@/lib/utils";
import { ConfirmButton, FormResult, SaveButton, usePanelForm, WeekFields } from "./admin-ui";

const KINDS = [
  ["dovme", "Dövme"],
  ["piercing", "Piercing"],
  ["on_gorusme", "Ön görüşme"],
] as const;

type ArtistValue = { id: string; name: string; bio: string | null; serviceKinds: string[]; email: string | null };

export function ArtistForm({ artist }: { artist?: ArtistValue }) {
  const f = usePanelForm(artist ? updateArtist : createArtist);
  return (
    <form action={f.action} noValidate className="space-y-6">
      {artist && <input type="hidden" name="id" value={artist.id} />}
      <FormResult state={f.state} />
      <Field label="Ad soyad" name="name" required defaultValue={artist?.name} placeholder="Sitede böyle görünür" error={f.err("name")} />
      <fieldset>
        <legend className="font-mono text-[0.7rem] tracking-[0.12em] text-murekkep/70 uppercase">Yaptığı işler</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {KINDS.map(([v, l]) => (
            <label
              key={v}
              className="cursor-pointer rounded-sm border border-murekkep/25 px-3.5 py-2 text-sm has-checked:border-murekkep has-checked:bg-murekkep has-checked:text-kemik has-focus-visible:outline-2 has-focus-visible:outline-stencil"
            >
              <input type="checkbox" name="kinds" value={v} defaultChecked={artist ? artist.serviceKinds.includes(v) : v !== "piercing"} className="sr-only" />
              {l}
            </label>
          ))}
        </div>
        <p className="mt-1.5 text-sm text-murekkep/65">Randevuda yalnızca seçili hizmetlerde listelenir.</p>
        {f.err("kinds") && <p className="mt-1.5 text-sm font-medium text-pas-koyu">{f.err("kinds")}</p>}
      </fieldset>
      <Field
        label="Site hesabı e-postası"
        name="email"
        type="email"
        autoComplete="off"
        defaultValue={artist?.email ?? ""}
        hint="Bağlarsan sanatçı panele girip kendi randevularını görür. Önce siteye üye olmalı."
        error={f.err("email")}
      />
      <TextAreaField label="Kısa tanıtım" name="bio" rows={3} maxLength={600} defaultValue={artist?.bio ?? ""} placeholder="Stili, sevdiği işler…" />
      <SaveButton pending={f.pending} busy={artist ? "Kaydediliyor…" : "Ekleniyor…"}>
        {artist ? "Kaydet" : "Sanatçıyı ekle"}
      </SaveButton>
    </form>
  );
}

/** Sanatçının saatleri: stüdyo saatleri ya da kendine özel hafta. */
export function ArtistHoursForm({ id, custom, value, studio }: { id: string; custom: boolean; value: WeekHours; studio: WeekHours }) {
  const f = usePanelForm(saveArtistHours);
  const [mode, setMode] = useState<"studyo" | "ozel">(custom ? "ozel" : "studyo");
  const errorDay = f.state.field?.startsWith("day-") ? Number(f.state.field.slice(4)) : undefined;
  return (
    <form action={f.action} noValidate className="space-y-6">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="mode" value={mode} />
      <FormResult state={f.state} />
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Saat kaynağı">
        {(
          [
            ["studyo", "Stüdyo saatleriyle aynı"],
            ["ozel", "Kendine özel"],
          ] as const
        ).map(([v, l]) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={mode === v}
            onClick={() => setMode(v)}
            className={cn("rounded-sm border px-3.5 py-2 text-sm", mode === v ? "border-murekkep bg-murekkep text-kemik" : "border-murekkep/25")}
          >
            {l}
          </button>
        ))}
      </div>
      <WeekFields key={mode} value={mode === "ozel" ? value : studio} disabled={mode === "studyo"} error={errorDay !== undefined ? f.state.error : undefined} errorDay={errorDay} />
      <SaveButton pending={f.pending} />
    </form>
  );
}

/** İzin ya da kapalı gün ekleme. artistId boşsa tüm stüdyo kapalı. */
export function TimeOffForm({ artistId, today }: { artistId?: string; today: string }) {
  const f = usePanelForm(addTimeOff);
  return (
    <form action={f.action} noValidate className="space-y-5">
      {artistId && <input type="hidden" name="artistId" value={artistId} />}
      <FormResult state={f.state} />
      <div className="grid gap-5 sm:grid-cols-[1fr_1fr_1.4fr]">
        <Field label="İlk gün" name="from" type="date" min={today} required error={f.err("from")} />
        <Field label="Son gün" name="to" type="date" min={today} hint="Tek günse boş bırak." error={f.err("to")} />
        <Field label="Not" name="reason" placeholder={artistId ? "ör. Konvansiyon" : "ör. Bayram"} />
      </div>
      <SaveButton pending={f.pending} busy="Ekleniyor…">
        {artistId ? "İzin ekle" : "Kapalı gün ekle"}
      </SaveButton>
    </form>
  );
}

export function TimeOffRemove({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => start(() => deleteTimeOff(id))} className={buttonVariants({ variant: "ghost", size: "sm", className: "text-kemik/55 hover:text-pas-ink" })}>
      Kaldır
    </button>
  );
}

export function ArtistDanger({ id, active, canDelete }: { id: string; active: boolean; canDelete: boolean }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await setArtistActive(id, !active);
            setError(r.error);
          })
        }
        className={buttonVariants({ variant: active ? "outline" : "default", size: "sm" })}
      >
        {active ? "Pasif yap" : "Yeniden aktif yap"}
      </button>
      {canDelete && <ConfirmButton label="Sanatçıyı sil" confirm="Kalıcı olarak silinsin mi?" onConfirm={() => deleteArtist(id)} />}
      {error && <p role="alert" className="w-full text-sm text-pas-ink">{error}</p>}
      <p className="w-full text-sm text-kemik/55">
        {active ? "Pasif sanatçı randevu sayfasında görünmez, mevcut randevuları kalır." : "Randevu sayfasında görünmüyor."}
        {!canDelete && " Randevu kaydı olduğu için silinemez."}
      </p>
    </div>
  );
}

export function MoveArtist({ id, first, last }: { id: string; first: boolean; last: boolean }) {
  const [pending, start] = useTransition();
  return (
    <span className="flex">
      <button type="button" disabled={pending || first} onClick={() => start(() => moveArtist(id, -1))} aria-label="Yukarı taşı" className={buttonVariants({ variant: "ghost", size: "icon-sm", className: "disabled:opacity-20" })}>
        <ArrowUp />
      </button>
      <button type="button" disabled={pending || last} onClick={() => start(() => moveArtist(id, 1))} aria-label="Aşağı taşı" className={buttonVariants({ variant: "ghost", size: "icon-sm", className: "disabled:opacity-20" })}>
        <ArrowDown />
      </button>
    </span>
  );
}
