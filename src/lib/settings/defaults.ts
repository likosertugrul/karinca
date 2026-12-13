/**
 * Varsayılan ayarlar. Cem abi onaylayana kadar bu değerler kullanılır,
 * DB'deki `settings` satırları bunların üstüne yazar.
 * Kaynak: docs/arastirma.md → Varsayımlar
 */

export type DayHours = { open: string; close: string } | null;

/** 0 = Pazartesi … 6 = Pazar */
export type WeekHours = [DayHours, DayHours, DayHours, DayHours, DayHours, DayHours, DayHours];

export type SiteSettings = {
  studio: {
    name: string;
    // TODO(cem): adresi doğrula (Yandex'te "Acıbadem Cad. 44B" yazıyor)
    addressLine: string;
    district: string;
    city: string;
    mapsQuery: string;
    phone: string | null;
    email: string | null;
  };
  // TODO(cem): çalışma günlerini doğrula
  hours: WeekHours;
  booking: {
    /** Bu kadar saat öncesine kadar iptal/erteleme serbest, kapora iade ya da aktarılır. Sonrasında kapora yanar. */
    cancelWindowHours: number;
    /** İki randevu arası temizlik/hazırlık payı (dk) */
    bufferMinutes: number;
    /** Saat seçeneklerinin aralığı (dk) */
    slotStepMinutes: number;
    /** En erken kaç saat sonrasına randevu alınabilir */
    minNoticeHours: number;
    /** Kaç gün ilerisine kadar randevu alınabilir */
    maxDaysAhead: number;
    /** Kapora bekleyen randevunun saati kaç saat tutulur */
    depositHoldHours: number;
    /**
     * Kapora nasıl alınır. "manuel": stüdyo IBAN ya da elden alır, panelden "ödendi" işaretlenir.
     * "online": Faz 4'te ödeme sağlayıcısı (iyzico/PayTR) bağlanınca.
     */
    depositMethod: "manuel" | "online";
    // TODO(cem): kapora için IBAN ve alıcı adı (manuel yöntemde müşteriye gösterilir)
    iban: string | null;
    ibanHolder: string | null;
    /** Randevudan kaç saat önce hatırlatma gider */
    reminderHoursBefore: number;
  };
  social: {
    instagram: string;
    instagramPiercing: string;
    tiktok: string;
    youtube: string;
    pinterest: string;
  };
  /**
   * Yasal metinlerde (KVKK, mesafeli satış) görünen veri sorumlusu bilgileri.
   * null olan alan sayfada "eklenecek" uyarısıyla görünür. Yayından önce dolmalı.
   */
  legal: {
    // TODO(cem): işletmenin resmi unvanı (şahıs işletmesiyse ad soyad + "Karınca Tattoo")
    controllerName: string | null;
    // TODO(cem): vergi dairesi ve numarası
    taxInfo: string | null;
    // TODO(cem): KVKK başvuruları için e-posta adresi
    kvkkEmail: string | null;
  };
  shop: {
    // TODO(cem): demo değerleri, gerçek kargo ücreti ve ücretsiz kargo eşiği
    /** Kargo ücreti, kuruş */
    shippingKurus: number;
    /** Bu tutarın üstünde kargo ücretsiz, kuruş. null = eşik yok */
    freeShippingOverKurus: number | null;
    /** Stüdyodan teslim al seçeneği */
    pickupEnabled: boolean;
  };
  /** Footer'daki "Stüdyoda şu an çalan". null ise gösterilmez. */
  spotifyPlaylistUrl: string | null;
  features: {
    /** Geçiş döneminde Trendyol stok senkronizasyonu (arka planda). Sitede Trendyol'a link verilmez. */
    trendyolSync: boolean;
    /**
     * GEÇİCİ: Yeni kayıt olan herkes yönetici olur (Cem abinin ilk girişi için).
     * Yalnızca demo modunda çalışır. Panel → Stüdyo sekmesinin altından kapatılır. Yayından önce kapalı olmalı.
     */
    openAdminSignup: boolean;
    /**
     * GEÇİCİ: Panel girişsiz açık (Cem abiye sunum için). Oturumu olmayan ziyaretçi yönetici gibi girer.
     * Yalnızca demo modunda çalışır. Panel → Stüdyo sekmesinin altından kapatılır. Yayından önce kapalı olmalı.
     */
    openPanel: boolean;
  };
};

const everyDay = { open: "12:00", close: "20:00" };

export const DEFAULT_SETTINGS: SiteSettings = {
  studio: {
    name: "Karınca Tattoo",
    addressLine: "Acıbadem Mah. Şamfıstığı Sk. No:51/B",
    district: "Kadıköy",
    city: "İstanbul",
    mapsQuery: "Karınca Tattoo Acıbadem Kadıköy",
    phone: null,
    email: null,
  },
  hours: [everyDay, everyDay, everyDay, everyDay, everyDay, everyDay, everyDay],
  booking: {
    cancelWindowHours: 48,
    bufferMinutes: 15,
    slotStepMinutes: 30,
    minNoticeHours: 3,
    maxDaysAhead: 60,
    depositHoldHours: 24,
    depositMethod: "manuel",
    iban: null,
    ibanHolder: null,
    reminderHoursBefore: 24,
  },
  social: {
    instagram: "https://www.instagram.com/karincatattoo/",
    instagramPiercing: "https://www.instagram.com/karincapiercing/",
    tiktok: "https://www.tiktok.com/@karincatattoo",
    youtube: "https://www.youtube.com/channel/UCerik9T0BBhl-3GKrz8XKrw",
    pinterest: "https://tr.pinterest.com/karincatattoostudio/",
  },
  legal: { controllerName: null, taxInfo: null, kvkkEmail: null },
  shop: { shippingKurus: 4990, freeShippingOverKurus: 50000, pickupEnabled: true },
  spotifyPlaylistUrl: null,
  features: { trendyolSync: true, openAdminSignup: true, openPanel: true },
};

export const DAY_NAMES = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"] as const;
