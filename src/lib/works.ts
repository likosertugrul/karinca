/**
 * Portföy. Kaynak: photos/ klasörü (Instagram'dan). Görseller public/works/ altında.
 * TODO(faz-5): DB'ye taşınacak, panelden yüklenecek; "canlı portre" videoları eklenecek.
 */

export const STYLES = ["Japanese", "Minimal", "Black", "Color", "Geek", "Illustration", "Big", "Chest"] as const;
export type Style = (typeof STYLES)[number];

export type Work = {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  styles: Style[];
};

export const WORKS: Work[] = [
  {
    id: "harry-potter-gazete-kol",
    src: "/works/harry-potter-gazete-kol.webp",
    alt: "Ön kolda gazete sayfası şeklinde, portreli ve geyikli siyah-gri Harry Potter dövmesi",
    width: 665,
    height: 908,
    styles: ["Geek", "Black"],
  },
  {
    id: "kirmizi-cicek-fineline",
    src: "/works/kirmizi-cicek-fineline.webp",
    alt: "Üst kolda ince siyah çizgili, kırmızı suluboya lekeli minimal çiçek dövmesi",
    width: 703,
    height: 899,
    styles: ["Minimal", "Color"],
  },
  {
    id: "aslan-portre",
    src: "/works/aslan-portre.webp",
    alt: "Ön kolda kırmızı geometrik detaylı, gerçekçi siyah-gri aslan portresi",
    width: 662,
    height: 884,
    styles: ["Black"],
  },
  {
    id: "kopek-kedi-portre",
    src: "/works/kopek-kedi-portre.webp",
    alt: "Ön kolda yapraklarla çevrili bir köpek ve iki kedi portresi, noktalama tekniğiyle",
    width: 657,
    height: 902,
    styles: ["Illustration", "Black"],
  },
  {
    id: "frida-line-art",
    src: "/works/frida-line-art.webp",
    alt: "Ön kolda tek çizgiyle çizilmiş kadın portresi, pembe ve mor suluboya zeminli",
    width: 665,
    height: 904,
    styles: ["Color", "Minimal"],
  },
  {
    id: "spiderman-kol",
    src: "/works/spiderman-kol.webp",
    alt: "Ön kolda yarısı kırmızı yarısı siyah maske, ağdan sarkan figür ve şehir silüetli Spider-Man dövmesi",
    width: 662,
    height: 900,
    styles: ["Geek", "Color"],
  },
];
