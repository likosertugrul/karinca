import type { Appointment, DepositStatus } from "@/lib/db/schema";

/**
 * İptal ve erteleme kuralları. Saf fonksiyon: hem arayüz (ne gösterilecek) hem server action (ne yapılacak) kullanır.
 */
export type ManageOptions = {
  canCancel: boolean;
  canReschedule: boolean;
  /** Erteleme/iptal penceresinin içinde mi (kapora korunur) */
  insideWindow: boolean;
  /** Müşteri şimdi iptal ederse kaporanın yeni durumu */
  depositOnCancel: DepositStatus;
  hoursLeft: number | null;
};

export function manageOptions(
  a: Pick<Appointment, "status" | "startsAt" | "depositStatus">,
  now: Date,
  cancelWindowHours: number
): ManageOptions {
  const active = a.status === "talep" || a.status === "kapora_bekliyor" || a.status === "onaylandi";
  const hoursLeft = a.startsAt ? (a.startsAt.getTime() - now.getTime()) / 3_600_000 : null;
  if (!active || (hoursLeft !== null && hoursLeft <= 0)) {
    return { canCancel: false, canReschedule: false, insideWindow: false, depositOnCancel: a.depositStatus, hoursLeft };
  }
  const insideWindow = hoursLeft === null || hoursLeft >= cancelWindowHours;
  const paid = a.depositStatus === "odendi";
  return {
    canCancel: true,
    // Talepte henüz saat yok; ertelemek yerine stüdyoyla konuşulur
    canReschedule: a.status !== "talep" && insideWindow,
    insideWindow,
    depositOnCancel: paid ? (insideWindow ? "iade" : "yandi") : a.depositStatus === "bekliyor" ? "yok" : a.depositStatus,
    hoursLeft,
  };
}

export const STATUS_LABELS: Record<Appointment["status"], string> = {
  talep: "Talep alındı",
  kapora_bekliyor: "Kapora bekleniyor",
  onaylandi: "Onaylandı",
  tamamlandi: "Tamamlandı",
  iptal: "İptal edildi",
  gelmedi: "Gelinmedi",
};

export const DEPOSIT_LABELS: Record<DepositStatus, string> = {
  yok: "Kapora yok",
  bekliyor: "Kapora bekleniyor",
  odendi: "Kapora ödendi",
  iade: "Kapora iade edilecek",
  yandi: "Kapora yandı",
  aktarildi: "Kapora aktarıldı",
};
