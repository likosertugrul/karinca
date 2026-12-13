import {
  boolean,
  customType,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  index,
  primaryKey,
} from "drizzle-orm/pg-core";

/**
 * Anahtar-değer ayarlar. Cem abiye sorulacak varsayımlar burada yaşar
 * (bkz. docs/arastirma.md → Varsayımlar). Değerler panelden değiştirilir.
 */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const serviceKind = pgEnum("service_kind", [
  "dovme",
  "piercing",
  "on_gorusme",
]);

export const artists = pgTable("artists", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  bio: text("bio"),
  /** Yaptığı hizmet türleri. Randevuda sanatçı listesi buna göre süzülür. */
  serviceKinds: serviceKind("service_kinds").array().default(["dovme", "piercing", "on_gorusme"]).notNull(),
  /** Sanatçının site hesabı (rolü "artist" ya da "admin"): panelde kendi randevularını görür */
  userId: text("user_id"),
  active: boolean("active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const productCategory = pgEnum("product_category", [
  "septum",
  "labret",
  "tunel",
  "gobek",
  "helix",
  "bioplast",
]);

/**
 * dogrudan: müşteri boş saati seçer (piercing, ön görüşme).
 * talep: müşteri fikrini ve uygun günlerini yollar, stüdyo fiyat ve saatle döner (dövme).
 */
export const bookingMode = pgEnum("booking_mode", ["dogrudan", "talep"]);

export const services = pgTable("services", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  kind: serviceKind("kind").notNull(),
  name: text("name").notNull(),
  /** Setlist'te adın yanında görünen kısa not, ör. "ön görüşmeyle" */
  note: text("note"),
  durationMinutes: integer("duration_minutes"),
  /** Kuruş cinsinden. null = fiyat ön görüşmede belirlenir */
  priceKurus: integer("price_kurus"),
  depositRequired: boolean("deposit_required").default(false).notNull(),
  depositKurus: integer("deposit_kurus"),
  minAge: integer("min_age").default(18).notNull(),
  /** minAge altı kabul ediliyorsa veli eşliği ve onam formu gerekir */
  guardianAllowedFromAge: integer("guardian_allowed_from_age"),
  jewelryIncluded: boolean("jewelry_included").default(false).notNull(),
  bookingMode: bookingMode("booking_mode").default("dogrudan").notNull(),
  /** Randevuda seçilebilecek takı kategorileri (piercing). Boşsa takı adımı gösterilmez. */
  jewelryCategories: productCategory("jewelry_categories").array().default([]).notNull(),
  active: boolean("active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Service = typeof services.$inferSelect;
export type Artist = typeof artists.$inferSelect;

/**
 * Takılar. Ölçü ve renk seçenekleri `product_variants`'ta, stok varyant başına tutulur.
 * Trendyol'dan içe aktarılacak. Sitede Trendyol'a yönlendirme yok, satış sitede.
 */
export const products = pgTable("products", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  category: productCategory("category").notNull(),
  material: text("material"),
  description: text("description"),
  /** Varyant seçeneklerinin sırası, ör. ["Kalınlık", "Uzunluk", "Renk"] */
  optionNames: text("option_names").array().default([]).notNull(),
  /** Taban fiyat, kuruş. Varyantın kendi fiyatı yoksa bu geçerli. null = fiyat henüz girilmedi */
  priceKurus: integer("price_kurus"),
  /** Ürünü anlatan YouTube videosu (yalnızca 11 karakterlik kimlik). null = video yok */
  youtubeId: text("youtube_id"),
  /** Kaydederken YouTube'dan okunan başlık; oynatıcının adı olarak kullanılır */
  youtubeTitle: text("youtube_title"),
  active: boolean("active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Product = typeof products.$inferSelect;

export const productVariants = pgTable(
  "product_variants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    sku: text("sku").unique(),
    /** Seçenek adı → değer, ör. { "Kalınlık": "1,2 mm", "Uzunluk": "8 mm" }. Anahtarlar products.option_names'tekiler. */
    options: jsonb("options").$type<Record<string, string>>().default({}).notNull(),
    /** null = ürünün taban fiyatı */
    priceKurus: integer("price_kurus"),
    stock: integer("stock").default(0).notNull(),
    active: boolean("active").default(true).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
  },
  (t) => [index("product_variants_product_idx").on(t.productId)]
);

export type ProductVariant = typeof productVariants.$inferSelect;
export type ProductCategory = (typeof productCategory.enumValues)[number];

/* ─────────────────────────── Üyelik (Better Auth) ───────────────────────────
 * Tablo alanları Better Auth'un beklediği adlarda (JS anahtarları camelCase).
 * Kimlikler Better Auth'un ürettiği metin id'ler. Ek alanlar src/lib/auth/index.ts'te
 * user.additionalFields ile tanımlı, ikisi birlikte değişmeli.
 */

export const userRole = pgEnum("user_role", ["customer", "artist", "admin"]);
export type UserRole = (typeof userRole.enumValues)[number];

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  role: userRole("role").default("customer").notNull(),
  phone: text("phone"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    token: text("token").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)]
);

export const accounts = pgTable(
  "accounts",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    /** Yalnızca e-posta/şifre hesabında: scrypt özeti */
    password: text("password"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("accounts_user_idx").on(t.userId)]
);

export const verifications = pgTable(
  "verifications",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("verifications_identifier_idx").on(t.identifier)]
);

/** Teslimat adresleri. Faz 4'te siparişte seçilir. */
export const addresses = pgTable(
  "addresses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** "Ev", "İş" gibi kısa ad */
    title: text("title").notNull(),
    fullName: text("full_name").notNull(),
    phone: text("phone").notNull(),
    city: text("city").notNull(),
    district: text("district").notNull(),
    line: text("line").notNull(),
    postalCode: text("postal_code"),
    isDefault: boolean("is_default").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("addresses_user_idx").on(t.userId)]
);

export type Address = typeof addresses.$inferSelect;

export const favorites = pgTable(
  "favorites",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.productId] })]
);

export const consentKind = pgEnum("consent_kind", [
  /** Aydınlatma metninin gösterildiği ve okunduğu (rıza değil, bilgilendirme kaydı) */
  "aydinlatma",
  /** Ticari elektronik ileti: e-posta */
  "pazarlama_eposta",
  /** Ticari elektronik ileti: SMS */
  "pazarlama_sms",
]);

/**
 * KVKK ve İYS için onay geçmişi. Satırlar silinmez ve güncellenmez:
 * her değişiklik yeni satırdır, son satır geçerli durumdur.
 */
export const consents = pgTable(
  "consents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: consentKind("kind").notNull(),
    granted: boolean("granted").notNull(),
    /** Onay anında gösterilen metnin sürümü (src/lib/legal/versions.ts) */
    textVersion: text("text_version").notNull(),
    /** "kayit", "hesabim", "google" gibi */
    source: text("source").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("consents_user_kind_idx").on(t.userId, t.kind)]
);

export type ConsentKind = (typeof consentKind.enumValues)[number];

/* ─────────────────────────── Randevu ─────────────────────────── */

/** Sanatçıya özel haftalık saatler. Satır yoksa stüdyo saatleri (settings.hours) geçerli. 0 = Pazartesi. */
export const artistHours = pgTable(
  "artist_hours",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    artistId: uuid("artist_id")
      .notNull()
      .references(() => artists.id, { onDelete: "cascade" }),
    weekday: integer("weekday").notNull(),
    /** "12:00" biçiminde, İstanbul saati. İkisi de null ise o gün kapalı. */
    open: text("open"),
    close: text("close"),
  },
  (t) => [index("artist_hours_artist_idx").on(t.artistId)]
);

/** İzin, tatil, kapalı günler. artistId null ise tüm stüdyo kapalı. */
export const timeOff = pgTable("time_off", {
  id: uuid("id").primaryKey().defaultRandom(),
  artistId: uuid("artist_id").references(() => artists.id, { onDelete: "cascade" }),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  reason: text("reason"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const appointmentStatus = pgEnum("appointment_status", [
  /** Dövme talebi: stüdyonun fiyat ve saatle dönmesi bekleniyor */
  "talep",
  /** Saat ayrıldı, kapora bekleniyor (ayırma süresi dolunca saat boşa çıkar) */
  "kapora_bekliyor",
  "onaylandi",
  "tamamlandi",
  "iptal",
  "gelmedi",
]);

export const depositStatus = pgEnum("deposit_status", ["yok", "bekliyor", "odendi", "iade", "yandi", "aktarildi"]);

export const ageDeclaration = pgEnum("age_declaration", ["yetiskin", "veli_eslik"]);

export const appointments = pgTable(
  "appointments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Müşterinin göreceği kısa kod, ör. "K7F3QD" */
    code: text("code").notNull().unique(),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => services.id),
    /** Müşteri "stüdyoya bırak" dediyse talep yanıtlanana kadar null */
    artistId: uuid("artist_id").references(() => artists.id),
    /** Müşteri sanatçı seçmedi, stüdyo atadı/atayacak */
    anyArtist: boolean("any_artist").default(false).notNull(),
    status: appointmentStatus("status").notNull(),
    /** Talepte stüdyo saat verene kadar null */
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    /** Anlık görüntü: hizmet fiyatı sonradan değişse de randevudaki geçerli kalır. Kuruş. */
    priceKurus: integer("price_kurus"),
    depositKurus: integer("deposit_kurus"),
    depositStatus: depositStatus("deposit_status").default("yok").notNull(),
    /** Kapora bekleyen randevunun saati bu ana kadar tutulur */
    holdUntil: timestamp("hold_until", { withTimezone: true }),

    // İletişim (randevu anındaki hâli)
    customerName: text("customer_name").notNull(),
    customerEmail: text("customer_email").notNull(),
    customerPhone: text("customer_phone"),

    // Yaş beyanı
    ageDeclaration: ageDeclaration("age_declaration").notNull(),
    declaredAge: integer("declared_age"),
    guardianName: text("guardian_name"),
    guardianPhone: text("guardian_phone"),

    // Talep detayları (dövme)
    /** Müşterinin uygun olduğu günler: [{ date: "2026-12-20", part: "ogle" | "aksam" | "farketmez" }] */
    preferredDays: jsonb("preferred_days").$type<{ date: string; part: "ogle" | "aksam" | "farketmez" }[]>(),
    placement: text("placement"),
    sizeCm: text("size_cm"),
    description: text("description"),
    /** Yüklenen referans görsellerin depolama anahtarları */
    referenceImages: jsonb("reference_images").$type<string[]>().default([]).notNull(),
    /** Stüdyonun müşteriye notu (teklif açıklaması vb.) */
    studioNote: text("studio_note"),

    /** Piercing: seçilen takı ve ölçüsü (varyant stoktan ayrılır) */
    productId: uuid("product_id").references(() => products.id, { onDelete: "set null" }),
    variantId: uuid("variant_id").references(() => productVariants.id, { onDelete: "set null" }),
    customerNote: text("customer_note"),

    /** E-postadaki yönetim bağlantısı için. Tahmin edilemez, tek başına yetki verir. */
    manageToken: text("manage_token").notNull().unique(),
    reminderSentAt: timestamp("reminder_sent_at", { withTimezone: true }),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    cancelledBy: text("cancelled_by"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("appointments_artist_start_idx").on(t.artistId, t.startsAt),
    index("appointments_user_idx").on(t.userId),
    index("appointments_status_idx").on(t.status),
  ]
);

export type Appointment = typeof appointments.$inferSelect;
export type AppointmentStatus = (typeof appointmentStatus.enumValues)[number];
export type DepositStatus = (typeof depositStatus.enumValues)[number];

/** bytea: Buffer olarak okunur/yazılır */
const bytea = customType<{ data: Buffer; driverData: Buffer | Uint8Array }>({
  dataType: () => "bytea",
  fromDriver: (v) => Buffer.from(v),
});

/**
 * Yüklenen dosyalar (referans görseller), yalnızca yayında ve nesne depolama yokken.
 * Görseller küçültülüp webp'ye çevrildiği için küçük. TODO(yayın): trafik artarsa R2/S3'e taşı.
 */
export const uploads = pgTable("uploads", {
  key: text("key").primaryKey(),
  data: bytea("data").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
