import "server-only";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import type { Appointment } from "@/lib/db/schema";
import { sendEmail } from "@/lib/email";
import { detailsTable, detailsText, esc, layout } from "@/lib/email/templates";
import { formatPrice } from "@/lib/money";
import { getSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/site-url";
import { sendSms } from "@/lib/sms";
import { appointmentJewelry, STUDIO_ASSIGNS } from "./jewelry";
import { formatDateTime, formatDayLong } from "./time";

/**
 * Randevu bildirimleri. Gönderim hatası randevuyu bozmaz: hata loglanır, işlem devam eder.
 */

type Ctx = Awaited<ReturnType<typeof loadCtx>>;

async function loadCtx(a: Appointment) {
  const db = await getDb();
  const [[service], [artist], settings, jewelry] = await Promise.all([
    db.select().from(schema.services).where(eq(schema.services.id, a.serviceId)),
    a.artistId ? db.select().from(schema.artists).where(eq(schema.artists.id, a.artistId)) : Promise.resolve([]),
    getSettings(),
    appointmentJewelry(db, a),
  ]);
  return { a, service, artist: artist ?? null, settings, jewelry, manageUrl: siteUrl(`/randevu/yonet/${a.manageToken}`) };
}

function rows(c: Ctx): [string, string | null][] {
  const { a, service, artist, settings, jewelry } = c;
  const PART = { ogle: "öğlen", aksam: "akşam", farketmez: "fark etmez" } as const;
  return [
    ["Kod", a.code],
    ["Hizmet", service.name],
    ["Sanatçı", artist?.name ?? STUDIO_ASSIGNS],
    ["Zaman", a.startsAt ? formatDateTime(a.startsAt) : null],
    [
      "Uygun günlerin",
      !a.startsAt && a.preferredDays?.length ? a.preferredDays.map((d) => `${formatDayLong(d.date)} (${PART[d.part]})`).join(", ") : null,
    ],
    ["Takı", jewelry?.name ?? null],
    ["Ücret", a.priceKurus ? formatPrice(a.priceKurus) : null],
    ["Kapora", a.depositKurus ? formatPrice(a.depositKurus) : null],
    ["Adres", a.startsAt ? `${settings.studio.addressLine}, ${settings.studio.district}` : null],
  ];
}

async function mailCustomer(c: Ctx, subject: string, title: string, intro: string, extra = "", action = true) {
  const first = esc(c.a.customerName.split(" ")[0]);
  const r = rows(c);
  try {
    await sendEmail({
      to: c.a.customerEmail,
      subject,
      html: layout(
        title,
        `<p style="margin:0;font-size:16px;line-height:1.5">Selam ${first}, ${intro}</p>${extra}${detailsTable(r)}`,
        action ? { label: "Randevuyu görüntüle", url: c.manageUrl } : undefined
      ),
      text: `Selam ${c.a.customerName.split(" ")[0]}, ${stripTags(intro)}\n\n${stripTags(extra)}\n\n${detailsText(r)}${action ? `\n\nRandevun: ${c.manageUrl}` : ""}`,
    });
  } catch (err) {
    console.error("[randevu] müşteri e-postası gönderilemedi:", (err as Error).message);
  }
}

function stripTags(s: string) {
  return s
    .replace(/<\/p>/g, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n\s*/g, "\n\n")
    .trim();
}

function depositInstructions(c: Ctx) {
  const { booking } = c.settings;
  if (!c.a.depositKurus) return "";
  const until = c.a.holdUntil ? formatDateTime(c.a.holdUntil) : null;
  const how =
    booking.depositMethod === "manuel" && booking.iban
      ? `<b>${formatPrice(c.a.depositKurus)}</b> kaporayı <b>${esc(booking.iban)}</b> (${esc(booking.ibanHolder ?? c.settings.studio.name)}) hesabına, açıklamaya <b>${c.a.code}</b> yazarak gönder.`
      : `<b>${formatPrice(c.a.depositKurus)}</b> kaporanın nasıl ödeneceğini stüdyo sana ayrıca yazacak.`;
  return `<p style="margin:16px 0 0;font-size:15px;line-height:1.5;padding:12px 14px;background:#cfc8b8">${how}${until ? ` Saatini <b>${until}</b> tarihine kadar tutuyoruz.` : ""}</p>`;
}

function policyNote(c: Ctx) {
  return `<p style="margin:16px 0 0;font-size:14px;line-height:1.5;color:#4a4740">Randevundan ${c.settings.booking.cancelWindowHours} saat öncesine kadar bağlantıdan iptal edebilir ya da erteleyebilirsin; ödenmiş kapora iade edilir ya da yeni randevuna aktarılır. Daha geç iptallerde kapora iade edilmez.</p>`;
}

export async function notifyCreated(a: Appointment) {
  const c = await loadCtx(a);
  if (a.status === "talep") {
    await mailCustomer(c, `Talebini aldık (${a.code})`, "Talebin bize ulaştı", "fikrini ve uygun günlerini aldık. Cem bakıp fiyat ve saatle sana dönecek, genelde 1-2 gün içinde.");
  } else if (a.status === "kapora_bekliyor") {
    await mailCustomer(c, `Saatini ayırdık, kapora bekliyoruz (${a.code})`, "Saatin ayrıldı", "randevunu ayırdık. Kapora ulaşınca kesinleşecek.", depositInstructions(c) + policyNote(c));
  } else {
    await mailCustomer(c, `Randevun onaylandı (${a.code})`, "Randevun hazır", "randevun onaylandı, seni bekliyoruz.", policyNote(c));
  }
  await notifyStudio(c, a.status === "talep" ? "Yeni talep" : "Yeni randevu");
}

export async function notifyQuoted(a: Appointment) {
  const c = await loadCtx(a);
  const note = a.studioNote ? `<p style="margin:16px 0 0;font-size:15px;line-height:1.5;border-left:3px solid #0E0D0B;padding-left:12px">${esc(a.studioNote)}</p>` : "";
  if (a.status === "kapora_bekliyor") {
    await mailCustomer(c, `Talebine dönüş: saatin hazır (${a.code})`, "Talebine dönüş", "talebine baktık, senin için bir saat ayırdık.", note + depositInstructions(c) + policyNote(c));
  } else {
    await mailCustomer(c, `Randevun onaylandı (${a.code})`, "Randevun hazır", "talebine baktık, randevun onaylandı.", note + policyNote(c));
  }
}

export async function notifyDepositConfirmed(a: Appointment) {
  const c = await loadCtx(a);
  await mailCustomer(c, `Kaporan ulaştı, randevun kesin (${a.code})`, "Randevun kesinleşti", "kaporan ulaştı, randevun kesinleşti.", policyNote(c));
}

export async function notifyCancelled(a: Appointment, by: "musteri" | "studyo" | "sistem") {
  const c = await loadCtx(a);
  const deposit =
    a.depositStatus === "iade"
      ? "Ödediğin kapora iade edilecek."
      : a.depositStatus === "yandi"
        ? `Randevuya ${c.settings.booking.cancelWindowHours} saatten az kaldığı için kapora iade edilmiyor.`
        : "";
  const intro =
    by === "musteri"
      ? `randevunu iptal ettin. ${deposit}`
      : by === "sistem"
        ? "kapora ayırma süresi dolduğu için saatini boşa çıkardık. İstersen yeni bir saat seçebilirsin."
        : `stüdyo randevunu iptal etti. ${deposit} Bir aksilik olduysa sana ayrıca yazacağız.`;
  await mailCustomer(c, `Randevun iptal edildi (${a.code})`, "Randevu iptal edildi", intro, "", false);
  if (by !== "studyo") await notifyStudio(c, by === "sistem" ? "Kapora ayırması doldu" : "Müşteri iptal etti");
}

export async function notifyRescheduled(a: Appointment) {
  const c = await loadCtx(a);
  await mailCustomer(c, `Randevunun saati değişti (${a.code})`, "Yeni saatin", "randevunu yeni saate aldık.", policyNote(c));
  await notifyStudio(c, "Randevu ertelendi");
}

export async function sendReminder(a: Appointment) {
  const c = await loadCtx(a);
  await mailCustomer(
    c,
    `Yarın görüşüyoruz (${a.code})`,
    "Randevunu hatırlatalım",
    "randevun yaklaşıyor.",
    a.ageDeclaration === "veli_eslik"
      ? `<p style="margin:16px 0 0;font-size:15px;line-height:1.5"><b>Velinle birlikte gel</b>, ikinizin de kimliği yanınızda olsun. Onam formunu stüdyoda birlikte dolduracağız.</p>`
      : ""
  );
  if (a.customerPhone && a.startsAt) {
    try {
      await sendSms(a.customerPhone, `Karınca Tattoo: ${formatDateTime(a.startsAt)} randevunu hatırlatırız. Değişiklik için: ${c.manageUrl}`);
    } catch (err) {
      console.error("[randevu] SMS gönderilemedi:", (err as Error).message);
    }
  }
}

async function notifyStudio(c: Ctx, title: string) {
  const to = process.env.STUDIO_NOTIFY_EMAIL || c.settings.studio.email || process.env.ADMIN_EMAILS?.split(",")[0]?.trim();
  if (!to) return;
  const r: [string, string | null][] = [
    ...rows(c),
    ["Müşteri", c.a.customerName],
    ["E-posta", c.a.customerEmail],
    ["Telefon", c.a.customerPhone],
    ["Yaş", c.a.declaredAge ? `${c.a.declaredAge}${c.a.ageDeclaration === "veli_eslik" ? ` (veli: ${c.a.guardianName}, ${c.a.guardianPhone})` : ""}` : null],
    ["Bölge", c.a.placement],
    ["Boyut", c.a.sizeCm],
    ["Fikir", c.a.description],
    ["Not", c.a.customerNote],
  ];
  try {
    await sendEmail({
      to,
      subject: `${title}: ${c.service.name} · ${c.a.customerName} (${c.a.code})`,
      html: layout(title, detailsTable(r), { label: "Panelde aç", url: siteUrl("/panel") }),
      text: `${title}\n\n${detailsText(r)}\n\nPanel: ${siteUrl("/panel")}`,
    });
  } catch (err) {
    console.error("[randevu] stüdyo e-postası gönderilemedi:", (err as Error).message);
  }
}
