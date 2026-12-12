import type { Product, Service } from "@/lib/db/schema";

export type CatalogService = Pick<
  Service,
  | "id"
  | "slug"
  | "kind"
  | "name"
  | "note"
  | "durationMinutes"
  | "priceKurus"
  | "depositRequired"
  | "depositKurus"
  | "minAge"
  | "guardianAllowedFromAge"
  | "bookingMode"
  | "jewelryCategories"
>;

export type CatalogArtist = { id: string; name: string; serviceKinds: Service["kind"][] };

export type CatalogVariant = { id: string; label: string; priceKurus: number | null; stock: number };

export type CatalogProduct = Pick<Product, "id" | "name" | "category" | "material"> & {
  fromPriceKurus: number | null;
  stock: number;
  variants: CatalogVariant[];
};

export type BookingRules = {
  cancelWindowHours: number;
  depositHoldHours: number;
  depositMethod: "manuel" | "online";
};

export type DayPart = "ogle" | "aksam" | "farketmez";

export type WizardState = {
  serviceId: string | null;
  artistId: string | null;
  date: string | null;
  time: string | null;
  preferredDays: { date: string; part: DayPart }[];
  placement: string;
  sizeCm: string;
  description: string;
  refs: { key: string; url: string }[];
  age: string;
  guardianName: string;
  guardianPhone: string;
  phone: string;
  productId: string | null;
  variantId: string | null;
  note: string;
};

export const EMPTY_STATE: WizardState = {
  serviceId: null,
  artistId: null,
  date: null,
  time: null,
  preferredDays: [],
  placement: "",
  sizeCm: "",
  description: "",
  refs: [],
  age: "",
  guardianName: "",
  guardianPhone: "",
  phone: "",
  productId: null,
  variantId: null,
  note: "",
};

/** Yama ya da mevcut duruma göre yama üreten fonksiyon (art arda hızlı tıklamalarda eski durumu kullanmamak için) */
export type WizardUpdate = (patch: Partial<WizardState> | ((s: WizardState) => Partial<WizardState>)) => void;
