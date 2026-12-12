"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { placeDemoOrder, type CheckoutInput } from "@/app/odeme/actions";
import { CheckField, Field, FormNotice, TextAreaField } from "@/components/form/field";
import { buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";
import { formatTrPhone } from "@/lib/phone";
import { formatPrice } from "@/lib/money";
import { cart, useCart } from "@/lib/shop/cart";
import { cn } from "@/lib/utils";
import { shippingFor, toCartLines, type ShopRules } from "./cart-view";
import { DemoPayment } from "./demo-payment";
import { OrderReceipt } from "./order-receipt";

type Errors = Partial<Record<"name" | "email" | "phone" | "city" | "district" | "address" | "acceptTerms", string>>;

export const LAST_ORDER_KEY = "karinca:son-siparis";

/**
 * Ödeme sayfası. Bölüm numaraları gerçek sırayı gösterir: iletişim → teslimat → ödeme.
 */
export function CheckoutForm({ rules, demo, studioAddress }: { rules: ShopRules; demo: boolean; studioAddress: string }) {
  const router = useRouter();
  const lines = useCart();
  const { data: session } = authClient.useSession();
  const [hydrated, setHydrated] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", city: "İstanbul", district: "", address: "" });
  const [delivery, setDelivery] = useState<CheckoutInput["delivery"]>("kargo");
  const [accept, setAccept] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- sepet tarayıcı deposundan okundu
  useEffect(() => setHydrated(true), []);

  // Giriş yapmışsa iletişim bilgilerini doldur
  useEffect(() => {
    const u = session?.user;
    if (!u) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- oturum gelince boş alanları bir kez doldur
    setForm((f) => ({
      ...f,
      name: f.name || u.name,
      email: f.email || u.email,
      phone: f.phone || (u.phone ? formatTrPhone(u.phone as string) : ""),
    }));
  }, [session?.user]);

  if (!hydrated) return <div className="mt-12 h-96 animate-pulse bg-is" />;
  if (!lines.length) {
    return (
      <div className="mt-12 border border-kemik/10 p-10 text-center">
        <p className="text-xl font-semibold">Sepetin boş.</p>
        <Link href="/magaza" className={cn(buttonVariants(), "mt-6")}>
          Mağazaya git
        </Link>
      </div>
    );
  }

  const subtotal = lines.reduce((n, l) => n + (l.priceKurus ?? 0) * l.qty, 0);
  const shipping = shippingFor(subtotal, rules, delivery === "magaza");
  const total = subtotal + shipping;
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit() {
    setPending(true);
    setNotice("");
    setErrors({});
    const res = await placeDemoOrder({
      items: lines.map((l) => ({ variantId: l.variantId, qty: l.qty })),
      ...form,
      delivery,
      acceptTerms: accept,
    });
    if (res.ok) {
      sessionStorage.setItem(
        LAST_ORDER_KEY,
        JSON.stringify({ orderNo: res.orderNo, totalKurus: res.totalKurus, delivery, email: form.email, lines, shippingKurus: shipping })
      );
      cart.clear();
      router.push("/odeme/tamam");
      return;
    }
    setPending(false);
    if (res.cart) cart.replace(toCartLines(res.cart));
    if (res.field) {
      setErrors({ [res.field]: res.error });
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
    } else setNotice(res.error);
  }

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="paper grain space-y-12 px-6 pt-8 pb-10 sm:px-10">
        {notice && <FormNotice>{notice}</FormNotice>}

        <Section n={1} title="İletişim">
          <div className="grid gap-7 sm:grid-cols-2">
            <Field label="Ad soyad" required autoComplete="name" value={form.name} onChange={set("name")} error={errors.name} className="sm:col-span-2" />
            <Field label="E-posta" required type="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} hint="Sipariş özetini buraya göndeririz." />
            <Field label="Telefon" required type="tel" inputMode="tel" autoComplete="tel-national" placeholder="05xx xxx xx xx" value={form.phone} onChange={set("phone")} error={errors.phone} />
          </div>
          {!session?.user && (
            <p className="mt-5 text-sm text-murekkep/65">
              Hesabın var mı?{" "}
              <Link href="/giris?sonra=%2Fodeme" className="font-semibold text-murekkep underline underline-offset-4">
                Giriş yap
              </Link>
              , siparişlerin hesabında görünsün.
            </p>
          )}
        </Section>

        <Section n={2} title="Teslimat">
          <div role="radiogroup" aria-label="Teslimat" className="grid gap-2 sm:grid-cols-2">
            <DeliveryOption
              on={delivery === "kargo"}
              onSelect={() => setDelivery("kargo")}
              title="Kargoyla gelsin"
              detail={shippingFor(subtotal, rules) === 0 ? "Ücretsiz" : formatPrice(rules.shippingKurus)}
            />
            {rules.pickupEnabled && (
              <DeliveryOption on={delivery === "magaza"} onSelect={() => setDelivery("magaza")} title="Stüdyodan alırım" detail="Ücretsiz · hazır olunca haber veririz" />
            )}
          </div>
          {delivery === "kargo" ? (
            <div className="mt-7 grid gap-7 sm:grid-cols-2">
              <Field label="İl" required autoComplete="address-level1" value={form.city} onChange={set("city")} error={errors.city} />
              <Field label="İlçe" required autoComplete="address-level2" value={form.district} onChange={set("district")} error={errors.district} />
              <TextAreaField label="Açık adres" required rows={2} autoComplete="street-address" value={form.address} onChange={set("address")} error={errors.address} className="sm:col-span-2" />
            </div>
          ) : (
            <p className="mt-5 text-[0.95rem] text-murekkep/80">{studioAddress}</p>
          )}
        </Section>

        <Section n={3} title="Ödeme">
          {demo ? (
            <DemoPayment totalKurus={total} />
          ) : (
            <FormNotice>Online ödeme yakında açılıyor. Şimdilik siparişin için Instagram&apos;dan yaz.</FormNotice>
          )}
        </Section>

        <div className="space-y-3">
          <CheckField checked={accept} onChange={(e) => setAccept(e.target.checked)} aria-invalid={errors.acceptTerms ? true : undefined}>
            <Link href="/on-bilgilendirme" target="_blank" className="underline underline-offset-4">
              Ön bilgilendirme formunu
            </Link>{" "}
            ve{" "}
            <Link href="/mesafeli-satis" target="_blank" className="underline underline-offset-4">
              mesafeli satış sözleşmesini
            </Link>{" "}
            okudum, onaylıyorum.
          </CheckField>
          {errors.acceptTerms && <p className="ml-8 text-sm font-medium text-pas-koyu">{errors.acceptTerms}</p>}
        </div>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <OrderReceipt
          title="Sipariş fişi"
          lines={lines.map((l) => ({ key: l.variantId, name: l.name, detail: l.variantLabel, qty: l.qty, amountKurus: (l.priceKurus ?? 0) * l.qty }))}
          totals={[
            { label: "Ara toplam", amount: formatPrice(subtotal) },
            { label: delivery === "magaza" ? "Teslim (stüdyo)" : "Kargo", amount: shipping === 0 ? "Ücretsiz" : formatPrice(shipping) },
            { label: "Toplam", amount: formatPrice(total), strong: true },
          ]}
          footer={
            <>
              <button type="button" disabled={pending || !demo} onClick={submit} className={cn(buttonVariants({ variant: "ink", size: "lg" }), "w-full")}>
                {pending ? "Onaylanıyor…" : `${formatPrice(total)} öde`}
              </button>
              <Link href="/sepet" className="mt-3 block text-center text-sm text-murekkep/65 underline-offset-4 hover:underline">
                Sepete dön
              </Link>
            </>
          }
        />
      </div>
    </div>
  );
}

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`bolum-${n}`}>
      <h2 id={`bolum-${n}`} className="mb-6 flex items-baseline gap-3 border-b-2 border-murekkep pb-2.5">
        <span className="font-mono text-sm text-murekkep/55">{n}</span>
        <span className="font-mono text-[0.75rem] tracking-[0.14em] uppercase">{title}</span>
      </h2>
      {children}
    </section>
  );
}

function DeliveryOption({ on, onSelect, title, detail }: { on: boolean; onSelect: () => void; title: string; detail: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onSelect}
      className={cn("rounded-sm border-2 p-4 text-left transition-colors", on ? "border-murekkep bg-murekkep/[0.06]" : "border-murekkep/20 hover:border-murekkep/50")}
    >
      <span className="block font-semibold">{title}</span>
      <span className="block text-sm text-murekkep/65">{detail}</span>
    </button>
  );
}
