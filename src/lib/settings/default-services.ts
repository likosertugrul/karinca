/**
 * Varsayılan hizmetler. Seed bunları DB'ye yazar; DB'ye ulaşılamazsa site bunları gösterir.
 * Fiyat ve süreler placeholder. TODO(cem): gerçek değerler panelden girilecek.
 * bookingMode: dövme "talep" (stüdyo fiyat ve saatle döner), diğerleri doğrudan saat seçimi.
 * jewelryCategories: piercing randevusunda seçilebilecek takı türleri.
 * Yaş: dövme 18+, piercing'de guardianAllowedFromAge ve üstü veli eşliğiyle (bkz. docs/arastirma.md → Varsayımlar).
 */
import type { services } from "../db/schema";

export type NewService = typeof services.$inferInsert;

export const DEFAULT_SERVICES: NewService[] = [
  { slug: "dovme-on-gorusme", kind: "on_gorusme", name: "Dövme ön görüşme", note: "fikrini konuşalım", durationMinutes: 20, minAge: 18, sortOrder: 10 },
  { slug: "dovme", kind: "dovme", name: "Dövme", note: "teklif sonrası, kaporalı", durationMinutes: null, depositRequired: true, minAge: 18, bookingMode: "talep", sortOrder: 20 },
  { slug: "piercing-kulak", kind: "piercing", name: "Kulak memesi", durationMinutes: 15, minAge: 18, guardianAllowedFromAge: 12, jewelryCategories: ["helix", "labret", "bioplast"], sortOrder: 30 },
  { slug: "piercing-helix", kind: "piercing", name: "Helix / kıkırdak", durationMinutes: 20, minAge: 18, guardianAllowedFromAge: 16, jewelryCategories: ["helix", "labret"], sortOrder: 40 },
  { slug: "piercing-burun", kind: "piercing", name: "Burun", durationMinutes: 20, minAge: 18, guardianAllowedFromAge: 16, jewelryCategories: ["labret", "bioplast"], sortOrder: 50 },
  { slug: "piercing-septum", kind: "piercing", name: "Septum", durationMinutes: 20, minAge: 18, guardianAllowedFromAge: 16, jewelryCategories: ["septum"], sortOrder: 60 },
  { slug: "piercing-kas", kind: "piercing", name: "Kaş", durationMinutes: 20, minAge: 18, guardianAllowedFromAge: 16, jewelryCategories: ["labret"], sortOrder: 70 },
  { slug: "piercing-dudak", kind: "piercing", name: "Dudak / labret", durationMinutes: 20, minAge: 18, guardianAllowedFromAge: 16, jewelryCategories: ["labret", "bioplast"], sortOrder: 80 },
  { slug: "piercing-dil", kind: "piercing", name: "Dil", durationMinutes: 25, minAge: 18, jewelryCategories: ["labret"], sortOrder: 90 },
  { slug: "piercing-gobek", kind: "piercing", name: "Göbek", durationMinutes: 25, minAge: 18, guardianAllowedFromAge: 16, jewelryCategories: ["gobek"], sortOrder: 100 },
];
