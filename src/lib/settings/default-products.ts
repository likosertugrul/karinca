/**
 * Yer tutucu ürünler: Trendyol "Karınca Piercing" mağazasındaki kategorilerden.
 * TODO(cem): Demo verisi. Gerçek ürünler, ölçüler, fiyatlar ve stok Trendyol Excel'inden içe aktarılacak (Faz 4).
 * Fiyatlar araştırmadaki aralığa (çoğu 75–300 TL) göre konmuş demo fiyatlardır.
 */
import type { productVariants, products } from "../db/schema";

export type NewProduct = typeof products.$inferInsert;
export type NewVariant = Omit<typeof productVariants.$inferInsert, "productId">;

const TL = (n: number) => n * 100;

export const DEFAULT_PRODUCTS: NewProduct[] = [
  {
    slug: "septum-clicker",
    name: "Septum clicker",
    category: "septum",
    material: "Cerrahi çelik",
    description: "Tek tıkla açılıp kapanan halka. Takması ve çıkarması kolay, iyileşmiş septum için.",
    optionNames: ["Kalınlık", "Çap", "Renk"],
    priceKurus: TL(180),
    sortOrder: 10,
  },
  {
    slug: "labret-top",
    name: "Labret, top uçlu",
    category: "labret",
    material: "Titanyum",
    description: "Düz arkalıklı çubuk, önde 3 mm top. Dudak, kulak memesi, tragus ve kıkırdakta kullanılır.",
    optionNames: ["Kalınlık", "Uzunluk", "Renk"],
    priceKurus: TL(140),
    sortOrder: 20,
  },
  {
    slug: "tunel",
    name: "Tünel",
    category: "tunel",
    material: "Cerrahi çelik",
    description: "İçi boş, iki yanı vidalı tünel. Genişletme tamamlandıktan sonra takılır.",
    optionNames: ["Çap"],
    priceKurus: TL(90),
    sortOrder: 30,
  },
  {
    slug: "gobek-tasli",
    name: "Göbek piercingi, taşlı",
    category: "gobek",
    material: "Cerrahi çelik, zirkon",
    description: "Kavisli çubuk, altta zirkon taş. Göbek piercingi için standart ölçüde.",
    optionNames: ["Kalınlık", "Uzunluk", "Taş"],
    priceKurus: TL(220),
    sortOrder: 40,
  },
  {
    slug: "helix-halka",
    name: "Helix halka",
    category: "helix",
    material: "925 gümüş",
    description: "İnce, dikişsiz halka. Helix ve kıkırdak delikleri için.",
    optionNames: ["Kalınlık", "Çap"],
    priceKurus: TL(260),
    sortOrder: 50,
  },
  {
    slug: "bioplast-tutucu",
    name: "Bioplast tutucu",
    category: "bioplast",
    material: "Bioplast",
    description: "Esnek ve şeffaf tutucu. Deliği kapatmadan gizlemek ya da iş yerinde kullanmak için.",
    optionNames: ["Kalınlık", "Uzunluk"],
    priceKurus: TL(75),
    sortOrder: 60,
  },
];

/** Seçeneklerin tüm kombinasyonları. `price` ve `stock` kombinasyona göre ayarlanabilir. */
function combos(
  axes: Record<string, string[]>,
  rule: (o: Record<string, string>, i: number) => { price?: number; stock?: number } = () => ({})
): NewVariant[] {
  let list: Record<string, string>[] = [{}];
  for (const [name, values] of Object.entries(axes)) list = list.flatMap((o) => values.map((v) => ({ ...o, [name]: v })));
  return list.map((options, i) => {
    const r = rule(options, i);
    return { options, priceKurus: r.price ? TL(r.price) : null, stock: r.stock ?? 4, sortOrder: i };
  });
}

/** Ürün slug'ı → varyantlar. TODO(cem): demo stok ve ölçüler. */
export const DEFAULT_VARIANTS: Record<string, NewVariant[]> = {
  "septum-clicker": combos({ Kalınlık: ["1,2 mm"], Çap: ["8 mm", "10 mm", "12 mm"], Renk: ["Gümüş", "Siyah", "Altın"] }, (o) => ({
    price: o.Renk === "Altın" ? 210 : undefined,
    stock: o.Çap === "12 mm" && o.Renk === "Altın" ? 0 : 4,
  })),
  "labret-top": combos({ Kalınlık: ["1,2 mm"], Uzunluk: ["6 mm", "8 mm", "10 mm"], Renk: ["Gümüş", "Altın"] }, (o) => ({
    price: o.Renk === "Altın" ? 170 : undefined,
  })),
  tunel: combos({ Çap: ["6 mm", "8 mm", "10 mm", "12 mm", "14 mm", "16 mm"] }, (_, i) => ({ price: 90 + i * 15, stock: i === 5 ? 0 : 3 })),
  "gobek-tasli": combos({ Kalınlık: ["1,6 mm"], Uzunluk: ["10 mm"], Taş: ["Beyaz", "Mor", "Pembe"] }),
  "helix-halka": combos({ Kalınlık: ["1,0 mm", "1,2 mm"], Çap: ["6 mm", "8 mm", "10 mm"] }),
  "bioplast-tutucu": combos({ Kalınlık: ["1,2 mm"], Uzunluk: ["6 mm", "8 mm", "10 mm"] }),
};

export const CATEGORY_LABELS: Record<NewProduct["category"], string> = {
  septum: "Septum",
  labret: "Labret",
  tunel: "Tünel ve tıkaç",
  gobek: "Göbek",
  helix: "Helix ve kıkırdak",
  bioplast: "Bioplast",
};
