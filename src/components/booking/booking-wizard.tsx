"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createBooking } from "@/app/randevu/actions";
import { CheckField, FormNotice } from "@/components/form/field";
import { buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";
import { ANY_ARTIST } from "@/lib/booking/constants";
import { formatDayLong } from "@/lib/booking/time";
import { formatPrice } from "@/lib/money";
import { formatTrPhone, normalizeTrPhone } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { DetailsStep, type DetailErrors } from "./details-step";
import { ServiceStep } from "./service-step";
import { ArtistStep } from "./artist-step";
import { StepTrail } from "./step-trail";
import { TimeStep } from "./time-step";
import { EMPTY_STATE, type BookingRules, type CatalogArtist, type CatalogProduct, type CatalogService, type WizardState, type WizardUpdate } from "./types";

const STORAGE = "karinca:randevu";
const PART = { ogle: "öğlen", aksam: "akşam", farketmez: "fark etmez" } as const;

/**
 * Randevu sihirbazı. Seçimler tarayıcıda (sessionStorage) tutulur: giriş yapmak için
 * sayfadan çıkıp dönen kişi kaldığı yerden devam eder.
 */
export function BookingWizard({
  services,
  artists,
  products,
  rules,
}: {
  services: CatalogService[];
  artists: CatalogArtist[];
  products: CatalogProduct[];
  rules: BookingRules;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [state, setState] = useState<WizardState>(EMPTY_STATE);
  const [step, setStep] = useState(0);
  const [restored, setRestored] = useState(false);
  const [errors, setErrors] = useState<DetailErrors>({});
  const [notice, setNotice] = useState<{ text: string; code?: string } | null>(null);
  const [accept, setAccept] = useState(false);
  const [acceptError, setAcceptError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const service = services.find((s) => s.id === state.serviceId) ?? null;
  const eligible = useMemo(() => (service ? artists.filter((a) => a.serviceKinds.includes(service.kind)) : []), [service, artists]);
  // Dövmede müşteri stüdyoya bırakabilir ya da sanatçı seçer; diğerlerinde tek sanatçı varsa adım atlanır
  const showArtistStep = Boolean(service) && eligible.length > 0 && (eligible.length > 1 || service!.kind === "dovme" || service!.kind === "on_gorusme");
  const artistId = showArtistStep ? state.artistId : (eligible[0]?.id ?? null);
  const artistName = artistId === ANY_ARTIST ? "Stüdyo seçer" : (artists.find((a) => a.id === artistId)?.name ?? null);

  const steps = useMemo(() => {
    const list = [{ id: "hizmet", label: "Hizmet" }];
    if (showArtistStep) list.push({ id: "sanatci", label: "Sanatçı" });
    list.push({ id: "zaman", label: service?.bookingMode === "talep" ? "Günler" : "Zaman" });
    list.push({ id: "detay", label: "Detay" }, { id: "onay", label: "Onay" });
    return list;
  }, [showArtistStep, service?.bookingMode]);
  const stepId = steps[Math.min(step, steps.length - 1)].id;

  // Geri yükleme: önce sessionStorage, sonra ?hizmet=slug
  useEffect(() => {
    let next = EMPTY_STATE;
    let nextStep = 0;
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE) ?? "null");
      if (saved?.state) {
        next = { ...EMPTY_STATE, ...saved.state };
        if (params.get("devam")) nextStep = saved.step ?? 0;
      }
    } catch {}
    const slug = params.get("hizmet");
    const fromSlug = slug ? services.find((s) => s.slug === slug) : null;
    if (fromSlug && fromSlug.id !== next.serviceId) {
      next = { ...EMPTY_STATE, serviceId: fromSlug.id };
      nextStep = 1;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tarayıcı deposundan tek seferlik geri yükleme
    setState(next);
    setStep(nextStep);
    setRestored(true);
  }, [params, services]);

  useEffect(() => {
    if (!restored) return;
    try {
      sessionStorage.setItem(STORAGE, JSON.stringify({ state, step }));
    } catch {}
  }, [state, step, restored]);

  // Telefonu hesaptan doldur
  useEffect(() => {
    const phone = session?.user.phone as string | null | undefined;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- oturum gelince boş alanı bir kez doldur
    if (phone && !state.phone) setState((s) => ({ ...s, phone: formatTrPhone(phone) }));
  }, [session?.user.phone, state.phone]);

  const update: WizardUpdate = useCallback(
    (patch) => setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) })),
    []
  );

  const go = (i: number) => {
    setStep(i);
    setNotice(null);
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
  };

  function validateDetails(): DetailErrors {
    if (!service) return {};
    const e: DetailErrors = {};
    const age = Number(state.age);
    const lowest = service.guardianAllowedFromAge ?? service.minAge;
    if (!state.age || !Number.isFinite(age) || age < 1) e.age = "Yaşını yaz.";
    else if (age < lowest) e.age = `Bu işlem için en az ${lowest} yaşında olmalısın.`;
    else if (age < service.minAge) {
      if (state.guardianName.trim().length < 2) e.guardianName = "Velinin adını yaz.";
      if (!normalizeTrPhone(state.guardianPhone)) e.guardianPhone = "Velinin telefonunu 05xx xxx xx xx biçiminde yaz.";
    }
    if (state.phone && !normalizeTrPhone(state.phone)) e.phone = "Telefonu 05xx xxx xx xx biçiminde yaz.";
    if (service.bookingMode === "talep" && state.description.trim().length < 10) e.description = "Fikrini birkaç cümleyle anlat.";
    const chosenProduct = products.find((p) => p.id === state.productId);
    if (chosenProduct && chosenProduct.variants.length > 1 && !state.variantId) e.variantId = "Takının ölçüsünü seç ya da \"Stüdyoda seçerim\" de.";
    return e;
  }

  const canNext =
    stepId === "hizmet" ? Boolean(service) :
    stepId === "sanatci" ? Boolean(artistId) :
    stepId === "zaman" ? (service?.bookingMode === "talep" ? state.preferredDays.length > 0 : Boolean(state.date && state.time)) :
    true;

  async function submit() {
    if (!service || !artistId) return;
    if (!accept) {
      setAcceptError("Devam etmek için iptal koşullarını onayla.");
      return;
    }
    setSubmitting(true);
    setNotice(null);
    const res = await createBooking({
      serviceId: service.id,
      artistId,
      date: state.date ?? undefined,
      time: state.time ?? undefined,
      preferredDays: state.preferredDays,
      placement: state.placement,
      sizeCm: state.sizeCm,
      description: state.description,
      referenceImages: state.refs.map((r) => r.key),
      phone: state.phone,
      age: Number(state.age),
      guardianName: state.guardianName,
      guardianPhone: state.guardianPhone,
      variantId: state.variantId,
      note: state.note,
      acceptPolicy: accept,
    });
    if (res.ok) {
      sessionStorage.removeItem(STORAGE);
      router.push(`/randevu/yonet/${res.token}?yeni=1`);
      return;
    }
    setSubmitting(false);
    if (res.code === "saat_dolu") {
      update({ time: null });
      go(steps.findIndex((s) => s.id === "zaman"));
      setNotice({ text: res.error });
      return;
    }
    if (res.field && ["age", "guardianName", "guardianPhone", "phone", "description", "variantId"].includes(res.field)) {
      setErrors({ [res.field]: res.error });
      go(steps.findIndex((s) => s.id === "detay"));
      return;
    }
    setNotice({ text: res.error, code: res.code });
  }

  const signedIn = Boolean(session?.user);
  const verified = Boolean(session?.user.emailVerified);
  const product = products.find((p) => p.id === state.productId);
  const variant = product?.variants.find((v) => v.id === state.variantId);

  return (
    <div ref={top} className="scroll-mt-24">
      <StepTrail steps={steps} current={Math.min(step, steps.length - 1)} onSelect={go} />

      <div className="mt-12 min-h-[24rem]">
        {notice && stepId !== "onay" && (
          <div className="paper mb-8 px-5 py-4">
            <FormNotice>{notice.text}</FormNotice>
          </div>
        )}

        {stepId === "hizmet" && (
          <ServiceStep
            services={services}
            selected={state.serviceId}
            onSelect={(id) => {
              if (id !== state.serviceId) setState({ ...EMPTY_STATE, serviceId: id, phone: state.phone, age: state.age });
              go(1);
            }}
          />
        )}

        {stepId === "sanatci" && service && (
          <ArtistStep
            service={service}
            artists={eligible}
            selected={artistId}
            onSelect={(id) => {
              if (id !== state.artistId) update({ artistId: id, date: null, time: null, preferredDays: [] });
              go(step + 1);
            }}
          />
        )}

        {stepId === "zaman" && service && artistId && <TimeStep service={service} artistId={artistId} state={state} update={update} />}

        {stepId === "detay" && service && (
          <div className="paper grain relative px-6 pt-8 pb-9 sm:px-10">
            <DetailsStep service={service} products={products} state={state} update={update} errors={errors} signedIn={signedIn} />
          </div>
        )}

        {stepId === "onay" && service && artistName && (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,30rem)_1fr]">
            <Receipt
              service={service}
              artistName={artistName}
              state={state}
              productName={product ? `${product.name}${variant ? ` (${variant.label})` : ""}` : undefined}
              productPrice={variant?.priceKurus ?? product?.fromPriceKurus ?? null}
            />
            <div className="space-y-6">
              {notice && (
                <div className="paper px-5 py-4">
                  <FormNotice>{notice.text}</FormNotice>
                </div>
              )}
              <PolicyBox service={service} rules={rules} />
              {sessionPending ? (
                <div className="h-24 animate-pulse bg-is" />
              ) : !signedIn ? (
                <div className="space-y-4 border border-kemik/15 p-6">
                  <p className="text-kemik/80">Randevunu takip edebilmen için son adımda giriş yap. Seçimlerin kaybolmaz.</p>
                  <div className="flex flex-wrap gap-3">
                    <Link href="/giris?sonra=%2Frandevu%3Fdevam%3D1" className={buttonVariants()}>
                      Giriş yap
                    </Link>
                    <Link href="/kayit?sonra=%2Frandevu%3Fdevam%3D1" className={buttonVariants({ variant: "outline" })}>
                      Kayıt ol
                    </Link>
                  </div>
                </div>
              ) : !verified ? (
                <VerifyPrompt email={session!.user.email} />
              ) : (
                <>
                  <div className="paper px-5 py-4">
                    <CheckField
                      checked={accept}
                      onChange={(e) => {
                        setAccept(e.target.checked);
                        setAcceptError("");
                      }}
                      aria-invalid={acceptError ? true : undefined}
                    >
                      İptal ve kapora koşullarını okudum.
                    </CheckField>
                    {acceptError && <p className="mt-1.5 ml-8 text-sm font-medium text-pas-koyu">{acceptError}</p>}
                  </div>
                  <button type="button" disabled={submitting} onClick={submit} className={cn(buttonVariants({ size: "lg" }), "w-full")}>
                    {submitting ? "Gönderiliyor…" : service.bookingMode === "talep" ? "Talebi gönder" : service.depositRequired ? "Saati ayır" : "Randevuyu onayla"}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {stepId !== "hizmet" && stepId !== "onay" && (
        <div className="mt-10 flex items-center justify-between gap-4 border-t border-kemik/10 pt-6">
          <button type="button" onClick={() => go(step - 1)} className={buttonVariants({ variant: "ghost" })}>
            Geri
          </button>
          <button
            type="button"
            disabled={!canNext}
            onClick={() => {
              if (stepId === "detay") {
                const e = validateDetails();
                setErrors(e);
                if (Object.keys(e).length) {
                  requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
                  return;
                }
              }
              go(step + 1);
            }}
            className={buttonVariants({ size: "lg" })}
          >
            Devam
          </button>
        </div>
      )}
      {stepId === "onay" && (
        <div className="mt-10 border-t border-kemik/10 pt-6">
          <button type="button" onClick={() => go(step - 1)} className={buttonVariants({ variant: "ghost" })}>
            Geri
          </button>
        </div>
      )}
    </div>
  );
}

/** Onay adımı: stüdyonun fiş defterinden koparılmış bir fiş */
function Receipt({
  service,
  artistName,
  state,
  productName,
  productPrice,
}: {
  service: CatalogService;
  artistName: string;
  state: WizardState;
  productName?: string;
  productPrice: number | null;
}) {
  const rows: [string, string][] = [
    ["Hizmet", service.name],
    ["Sanatçı", artistName],
  ];
  if (service.bookingMode === "talep") {
    rows.push(["Uygun günler", state.preferredDays.map((d) => `${formatDayLong(d.date)} (${PART[d.part]})`).join("\n")]);
    if (state.placement) rows.push(["Bölge", state.placement]);
    if (state.sizeCm) rows.push(["Boyut", state.sizeCm]);
    if (state.refs.length) rows.push(["Referans", `${state.refs.length} görsel`]);
  } else if (state.date && state.time) {
    rows.push(["Gün", formatDayLong(state.date)], ["Saat", state.time]);
    if (service.durationMinutes) rows.push(["Süre", `${service.durationMinutes} dk`]);
  }
  if (productName) rows.push(["Takı", `${productName}${productPrice ? ` · ${formatPrice(productPrice)}` : ""}`]);
  rows.push(["Ücret", service.priceKurus ? formatPrice(service.priceKurus) : service.bookingMode === "talep" ? "Teklifle belirlenir" : "Stüdyoda"]);
  if (service.depositRequired) rows.push(["Kapora", service.depositKurus ? formatPrice(service.depositKurus) : "Stüdyo bildirir"]);

  return (
    <div className="paper grain relative px-7 pt-7 pb-9 [mask-image:radial-gradient(circle_at_0.6rem_100%,transparent_0.45rem,black_0.5rem)] [mask-position:0_0] [mask-size:1.2rem_100%] [mask-repeat:repeat-x]">
      <p className="text-center font-mono text-[0.7rem] tracking-[0.18em] uppercase">Karınca Tattoo · Randevu fişi</p>
      <p className="mt-1 text-center font-mono text-[0.65rem] text-murekkep/60">{service.bookingMode === "talep" ? "talep" : "kod onaydan sonra"}</p>
      <dl className="mt-6 border-t-2 border-dashed border-murekkep/40">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-6 border-b border-dashed border-murekkep/20 py-3">
            <dt className="font-mono text-[0.68rem] tracking-[0.1em] text-murekkep/65 uppercase">{k}</dt>
            <dd className="text-right whitespace-pre-line">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function PolicyBox({ service, rules }: { service: CatalogService; rules: BookingRules }) {
  return (
    <div className="space-y-3 text-[0.95rem] text-kemik/75">
      <h3 className="font-mono text-[0.7rem] tracking-[0.12em] text-krom uppercase">İptal ve kapora</h3>
      {service.bookingMode === "talep" ? (
        <p>Talebin bağlayıcı değil. Cem fiyat ve saatle döndüğünde kabul edersen saatin ayrılır{service.depositRequired ? " ve kapora istenir" : ""}.</p>
      ) : service.depositRequired ? (
        <p>Saatin {rules.depositHoldHours} saat boyunca senin için tutulur. Kapora bu sürede ulaşmazsa saat boşa çıkar.</p>
      ) : (
        <p>Bu randevu için kapora yok.</p>
      )}
      <p>
        Randevuna {rules.cancelWindowHours} saatten fazla varken e-postadaki bağlantıdan iptal edebilir ya da erteleyebilirsin; ödenmiş kapora iade
        edilir ya da yeni randevuna aktarılır. Daha geç iptallerde kapora iade edilmez.
      </p>
    </div>
  );
}

function VerifyPrompt({ email }: { email: string }) {
  const [sent, setSent] = useState(false);
  return (
    <div className="space-y-3 border border-kemik/15 p-6">
      <p className="text-kemik/85">
        Randevu bilgilerini <b>{email}</b> adresine göndereceğiz. Önce adresini doğrula, sonra bu sayfaya dönüp devam et.
      </p>
      {sent ? (
        <p role="status" className="text-stencil-ink">
          Doğrulama bağlantısını gönderdik.
        </p>
      ) : (
        <button
          type="button"
          className={buttonVariants({ variant: "outline" })}
          onClick={async () => {
            await authClient.sendVerificationEmail({ email, callbackURL: "/randevu?devam=1" });
            setSent(true);
          }}
        >
          Doğrulama e-postası gönder
        </button>
      )}
    </div>
  );
}
