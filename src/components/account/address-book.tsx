"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { deleteAddress, saveAddress, type AddressFormState } from "@/app/hesabim/actions";
import { CheckField, Field, FormNotice } from "@/components/form/field";
import { buttonVariants } from "@/components/ui/button";
import type { Address } from "@/lib/db/schema";
import { formatTrPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { EmptyState } from "./empty-state";
import { PaperCard } from "./paper-card";

export function AddressBook({ addresses }: { addresses: Address[] }) {
  // null: form kapalı, "new": yeni adres, id: düzenlenen adres
  const [editing, setEditing] = useState<string | null>(addresses.length ? null : "new");
  const current = addresses.find((a) => a.id === editing);

  return (
    <div className="space-y-6">
      {addresses.length > 0 && (
        <ul className="grid gap-4 md:grid-cols-2">
          {addresses.map((a) => (
            <AddressItem key={a.id} address={a} onEdit={() => setEditing(a.id)} />
          ))}
        </ul>
      )}

      {editing ? (
        <AddressForm key={editing} address={current} onDone={() => setEditing(null)} canCancel={addresses.length > 0} />
      ) : addresses.length === 0 ? (
        <EmptyState title="Kayıtlı adresin yok">Siparişte tek tıkla seçebilmen için bir adres ekle.</EmptyState>
      ) : (
        <button type="button" onClick={() => setEditing("new")} className={buttonVariants({ variant: "outline" })}>
          Yeni adres ekle
        </button>
      )}
    </div>
  );
}

function AddressItem({ address: a, onEdit }: { address: Address; onEdit: () => void }) {
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  return (
    <li className={cn("flex flex-col border p-5 transition-opacity", a.isDefault ? "border-stencil-ink/60" : "border-kemik/15", pending && "opacity-50")}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-lg font-semibold">{a.title}</h3>
        {a.isDefault && <span className="font-mono text-[0.68rem] tracking-[0.1em] text-stencil-ink uppercase">Varsayılan</span>}
      </div>
      <address className="mt-2 flex-1 space-y-0.5 text-[0.95rem] not-italic text-kemik/75">
        <p>{a.fullName}</p>
        <p>{a.line}</p>
        <p>
          {a.district} / {a.city} {a.postalCode}
        </p>
        <p className="font-mono text-sm">{formatTrPhone(a.phone)}</p>
      </address>
      <div className="mt-4 flex gap-4 text-sm font-semibold">
        <button type="button" onClick={onEdit} className="text-stencil-ink underline-offset-4 hover:underline">
          Düzenle
        </button>
        {confirming ? (
          <span className="flex gap-3">
            <button
              type="button"
              className="text-pas-ink underline-offset-4 hover:underline"
              onClick={() => startTransition(() => deleteAddress(a.id))}
            >
              Evet, sil
            </button>
            <button type="button" className="text-kemik/60 hover:text-kemik" onClick={() => setConfirming(false)}>
              Vazgeç
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className="text-kemik/60 hover:text-kemik">
            Sil
          </button>
        )}
      </div>
    </li>
  );
}

function AddressForm({ address, onDone, canCancel }: { address?: Address; onDone: () => void; canCancel: boolean }) {
  const [state, action, pending] = useActionState<AddressFormState, FormData>(saveAddress, {});
  useEffect(() => {
    if (state.ok) onDone();
  }, [state.ok, onDone]);
  const e = state.errors ?? {};

  return (
    <PaperCard label={address ? "Adresi düzenle" : "Yeni adres"}>
      <form action={action} noValidate className="space-y-6">
        {state.message && <FormNotice>{state.message}</FormNotice>}
        {address && <input type="hidden" name="id" value={address.id} />}
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Adres adı" name="title" defaultValue={address?.title ?? "Ev"} required hint="Ev, İş, Annemler…" />
          <Field label="Teslim alacak kişi" name="fullName" defaultValue={address?.fullName} autoComplete="name" required error={e.fullName} />
          <Field
            label="Telefon"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="05xx xxx xx xx"
            defaultValue={formatTrPhone(address?.phone)}
            required
            error={e.phone}
          />
          <Field label="Posta kodu" name="postalCode" inputMode="numeric" autoComplete="postal-code" defaultValue={address?.postalCode ?? ""} error={e.postalCode} />
          <Field label="İl" name="city" defaultValue={address?.city ?? "İstanbul"} autoComplete="address-level1" required error={e.city} />
          <Field label="İlçe" name="district" defaultValue={address?.district} autoComplete="address-level2" required error={e.district} />
        </div>
        <Field
          label="Açık adres"
          name="line"
          defaultValue={address?.line}
          autoComplete="street-address"
          required
          hint="Mahalle, sokak, bina no, daire no"
          error={e.line}
        />
        <CheckField name="isDefault" defaultChecked={address?.isDefault ?? false}>
          Varsayılan adresim olsun
        </CheckField>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={pending} className={buttonVariants({ variant: "ink" })}>
            {pending ? "Kaydediliyor…" : "Adresi kaydet"}
          </button>
          {canCancel && (
            <button
              type="button"
              onClick={onDone}
              className={buttonVariants({ variant: "outline", className: "border-murekkep/40 text-murekkep hover:border-murekkep hover:bg-murekkep/5" })}
            >
              Vazgeç
            </button>
          )}
        </div>
      </form>
    </PaperCard>
  );
}
