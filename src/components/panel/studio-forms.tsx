"use client";

import { CheckField, Field } from "@/components/form/field";
import { saveBooking, saveHours, saveShop, saveStudio } from "@/app/panel/studyo/actions";
import { liraInput } from "@/lib/panel/form";
import type { SiteSettings } from "@/lib/settings/defaults";
import { FormResult, SaveButton, usePanelForm, WeekFields } from "./admin-ui";

export function HoursForm({ value }: { value: SiteSettings["hours"] }) {
  const f = usePanelForm(saveHours);
  const errorDay = f.state.field?.startsWith("day-") ? Number(f.state.field.slice(4)) : undefined;
  return (
    <form action={f.action} noValidate className="space-y-6">
      <FormResult state={f.state} />
      <WeekFields value={value} error={errorDay !== undefined ? f.state.error : undefined} errorDay={errorDay} />
      <p className="text-sm text-murekkep/65">Sitedeki &ldquo;şu an açık&rdquo; bilgisi, footer ve randevu saatleri buna göre. Kendi saati olan sanatçılar etkilenmez.</p>
      <SaveButton pending={f.pending} />
    </form>
  );
}

export function BookingForm({ value }: { value: SiteSettings["booking"] }) {
  const f = usePanelForm(saveBooking);
  const num = (name: keyof SiteSettings["booking"], label: string, hint: string, unit: string) => (
    <Field
      label={`${label} (${unit})`}
      name={name}
      type="number"
      inputMode="numeric"
      required
      defaultValue={String(value[name] ?? "")}
      hint={hint}
      error={f.err(name)}
    />
  );
  return (
    <form action={f.action} noValidate className="space-y-6">
      <FormResult state={f.state} />
      <div className="grid gap-6 sm:grid-cols-2">
        {num("minNoticeHours", "En erken", "Şu andan kaç saat sonrasına randevu alınabilir.", "saat")}
        {num("maxDaysAhead", "En ileri", "Kaç gün sonrasına kadar takvim açık.", "gün")}
        {num("slotStepMinutes", "Saat aralığı", "Takvimdeki saatler kaç dakikada bir.", "dk")}
        {num("bufferMinutes", "Randevu arası", "İki randevu arasında hazırlık payı.", "dk")}
        {num("cancelWindowHours", "Ücretsiz iptal", "Bu kadar saat öncesine kadar iptal ve erteleme serbest.", "saat")}
        {num("depositHoldHours", "Kapora süresi", "Kapora bekleyen randevunun saati ne kadar tutulur.", "saat")}
        {num("reminderHoursBefore", "Hatırlatma", "Randevudan kaç saat önce hatırlatma gider.", "saat")}
      </div>
      <div className="grid gap-6 border-t border-murekkep/15 pt-6 sm:grid-cols-2">
        <Field label="Kapora IBAN" name="iban" defaultValue={value.iban ?? ""} placeholder="TR00 0000 …" hint="Kapora bekleyen müşteriye gösterilir." error={f.err("iban")} />
        <Field label="Hesap sahibi" name="ibanHolder" defaultValue={value.ibanHolder ?? ""} />
      </div>
      <SaveButton pending={f.pending} />
    </form>
  );
}

export function ShopSettingsForm({ value }: { value: SiteSettings["shop"] }) {
  const f = usePanelForm(saveShop);
  return (
    <form action={f.action} noValidate className="space-y-6">
      <FormResult state={f.state} />
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Kargo ücreti (TL)" name="shipping" inputMode="decimal" required defaultValue={liraInput(value.shippingKurus)} error={f.err("shipping")} />
        <Field
          label="Ücretsiz kargo eşiği (TL)"
          name="freeOver"
          inputMode="decimal"
          defaultValue={liraInput(value.freeShippingOverKurus)}
          hint="Boşsa kargo her zaman ücretli."
          error={f.err("freeOver")}
        />
      </div>
      <CheckField name="pickup" defaultChecked={value.pickupEnabled}>
        Stüdyodan teslim al seçeneği açık
      </CheckField>
      <SaveButton pending={f.pending} />
    </form>
  );
}

export function StudioInfoForm({ value }: { value: SiteSettings["studio"] }) {
  const f = usePanelForm(saveStudio);
  return (
    <form action={f.action} noValidate className="space-y-6">
      <FormResult state={f.state} />
      <Field label="Adres" name="addressLine" required defaultValue={value.addressLine} error={f.err("addressLine")} />
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="İlçe" name="district" required defaultValue={value.district} />
        <Field label="Şehir" name="city" required defaultValue={value.city} />
        <Field label="Telefon" name="phone" type="tel" defaultValue={value.phone ?? ""} placeholder="0216 …" />
        <Field label="E-posta" name="email" type="email" defaultValue={value.email ?? ""} error={f.err("email")} />
      </div>
      <SaveButton pending={f.pending} />
    </form>
  );
}
