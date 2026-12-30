import airTerjun from "@/assets/decor/air-terjun.png";
import bunga1 from "@/assets/decor/bunga-1.png";
import bunga2 from "@/assets/decor/bunga-2.png";
import bunga4 from "@/assets/decor/bunga-4.png";
import bunga5 from "@/assets/decor/bunga-5.png";
import greenGrass from "@/assets/decor/green-grass.png";
import pohon1 from "@/assets/decor/pohon-1.png";
import pohon2 from "@/assets/decor/pohon-2.png";

export interface DecorItem {
  id: string;
  name: string;
  src: string;
  tag: "floral" | "tree" | "scenery";
}

export const DECOR_LIBRARY: DecorItem[] = [
  { id: "bunga-1", name: "Bunga Biru", src: bunga1, tag: "floral" },
  { id: "bunga-2", name: "Bunga Ungu", src: bunga2, tag: "floral" },
  { id: "bunga-4", name: "Jasmine Putih", src: bunga4, tag: "floral" },
  { id: "bunga-5", name: "Watercolor Lavender", src: bunga5, tag: "floral" },
  { id: "pohon-1", name: "Pohon Lilac", src: pohon1, tag: "tree" },
  { id: "pohon-2", name: "Pohon Sakura", src: pohon2, tag: "tree" },
  { id: "air-terjun", name: "Air Terjun", src: airTerjun, tag: "scenery" },
  { id: "green-grass", name: "Padang Lavender", src: greenGrass, tag: "scenery" },
];
