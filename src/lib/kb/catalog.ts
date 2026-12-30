import { TEMPLATES, type TemplateDef } from "@/builder/templates";
import type { ElementNode } from "@/builder/types";

export interface CatalogItem {
  sourceSlug?: string;
  prices?: { template: number; guestbook: number };
  slug: string;
  name: string;
  category: TemplateDef["category"];
  cover: string;
  description: string;
}

/** Catalog metadata layered on top of the existing builder template registry. */
export const CATALOG: CatalogItem[] = [
  { slug: "sekar-pendopo", name: "Sekar Pendopo", category: "Heritage", cover: "/template-thumbnails/sekar-pendopo-v1.svg", description: "Lukisan pendopo Jawa, ornamen melati dan gunungan, potret mempelai Indonesia, gerbang pembuka, serta halaman acara dan doa bernuansa soga–gading." },
  { slug: "hening-antara", name: "Hening di Antara", category: "Cinematic", cover: "/template-thumbnails/hening-di-antara-v2.svg", description: "Jurnal film bernuansa bumi: potret Humaira berniqab di halaman batu dan Rasyid di perbukitan, sesi terpisah, cerita per adegan, serta album interaktif." },
  {
    slug: "mekar-cerita-gratis",
    sourceSlug: "taman-cerita",
    name: "Mekar Cerita — Sample",
    category: "Botanical",
    cover: "/template-thumbnails/mekar-cerita-gratis-v1.svg",
    description:
      "Duplikat Mekar Cerita untuk uji payment gateway: template Rp1.000, paket Guestbook QR Rp2.000.",
    prices: { template: 1000, guestbook: 2000 },
  },
  {
    slug: "taman-cerita",
    name: "Mekar Cerita",
    category: "Botanical",
    cover: "/template-thumbnails/mekar-cerita-v2.svg",
    description:
      "Undangan floral seperti buku kenangan: prolog, lima bab perjalanan, foto, acara dan halaman doa tamu.",
  },
  {
    slug: "pinvite-joglo",
    name: "Janji Joglo",
    category: "Heritage",
    cover: "/template-thumbnails/janji-joglo-v1.svg",
    description:
      "Nuansa joglo dan floral hangat dengan transisi pintu, galeri, musik, serta navigasi bagian.",
  },
  {
    slug: "sela",
    name: "Sela Monokrom",
    category: "Editorial",
    cover: "/template-thumbnails/sela-monokrom-v1.svg",
    description:
      "Album monokrom dengan latar foto di setiap bagian, kolase editorial, parallax lembut dan ucapan tamu.",
  },
  {
    slug: "satu-tim",
    name: "Janji Satu Tim",
    category: "Cinematic",
    cover: "/template-thumbnails/janji-satu-tim-v1.svg",
    description:
      "Album prewedding sinematik bernuansa biru dengan foto jersey, parallax, dan navigasi bawah.",
  },
  {
    slug: "pinvite-adrian-clara",
    name: "Rona Ivory",
    category: "Editorial",
    cover: "/template-thumbnails/rona-ivory-v1.svg",
    description:
      "Editorial ivory dan forest green dengan foto pasangan Indonesia, jadwal yang bisa diedit, kalender, dan galeri interaktif.",
  },
  {
    slug: "pinvite-ultra-mewah",
    name: "Laras Abadi",
    category: "Luxury",
    cover: "/template-thumbnails/laras-abadi-v1.svg",
    description:
      "Undangan editorial ivory dengan pasangan Indonesia, potret besar, cerita, galeri interaktif dan ucapan.",
  },
  {
    slug: "pinvite-botanical",
    name: "Rimbun Kasih",
    category: "Botanical",
    cover: "/template-thumbnails/rimbun-kasih-v1.svg",
    description:
      "Mahesa & Lintang, pasangan Indonesia dengan suasana taman sage dan ivory, bingkai lengkung, serta galeri candid.",
  },
  {
    slug: "pinvite-cinematic",
    name: "Senja Sinema",
    category: "Cinematic",
    cover: "/template-thumbnails/senja-sinema-v1.svg",
    description:
      "Tirta & Kinanti, pasangan Indonesia dalam suasana senja sinematik, poster film, foto candid dan galeri interaktif.",
  },
  {
    slug: "heritage",
    name: "Pusaka Cinta",
    category: "Heritage",
    cover: "/template-thumbnails/pusaka-cinta-v1.svg",
    description: "Ornamen klasik dan nuansa tradisional.",
  },
  {
    slug: "islamic-luxury",
    name: "Sakinah Melayu",
    category: "Islamic Luxury",
    cover: "/template-thumbnails/sakinah-melayu-v1.svg",
    description: "Undangan bernuansa Islami dengan aksen mewah.",
  },

  {
    slug: "pinvite-minimalis",
    name: "Ruang Berdua",
    category: "Minimalis",
    cover: "/template-thumbnails/ruang-berdua-v1.svg",
    description: "Undangan editorial hitam-putih dengan tipografi tegas dan ruang yang lapang.",
  },
  {
    slug: "pinvite-delia",
    name: "Bingkai Rasa",
    category: "Cinematic",
    cover: "/template-thumbnails/bingkai-rasa-v1.svg",
    description:
      "Album pernikahan dengan latar foto penuh, nuansa hangat, dan momen candid pasangan Indonesia.",
  },
  {
    slug: "ayu-dimas",
    name: "Cahaya Janji",
    category: "Cinematic",
    cover: "/template-thumbnails/cahaya-janji-v1.svg",
    description: "Template sinematik dengan foto penuh dan tata letak elegan.",
  },
];

export function getCatalogItem(slug: string): CatalogItem | undefined {
  return CATALOG.find(
    (t) =>
      t.slug ===
      (slug === "pinvite-diani"
        ? "ayu-dimas"
        : slug === "pinvite-heritage"
          ? "heritage"
          : slug === "pinvite-islamic-luxury"
            ? "islamic-luxury"
            : slug),
  );
}

export function templateName(slug: string | null | undefined): string {
  if (!slug) return "Tanpa template";
  return (
    getCatalogItem(slug)?.name ??
    slug
      .replace(/^pinvite[-_\s—]*/i, "")
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase())
  );
}

export function templateCover(slug: string | null | undefined): string | undefined {
  if (!slug) return undefined;
  return getCatalogItem(slug)?.cover;
}

/** Build the initial editor elements for a template slug. */
export function buildTemplateElements(slug: string): ElementNode[] {
  const def = TEMPLATES.find(
    (t) =>
      t.id ===
      (slug === "pinvite-diani"
        ? "ayu-dimas"
        : slug === "pinvite-heritage"
          ? "heritage"
          : slug === "pinvite-islamic-luxury"
            ? "islamic-luxury"
            : slug),
  );
  const elements = def ? def.build() : [];
  if (slug === "pinvite-islamic-luxury")
    return elements.map((node) => ({ ...node, type: "template-pinvite-islamic-luxury" as const }));
  if (slug === "pinvite-heritage")
    return elements.map((node) => ({ ...node, type: "template-pinvite-heritage" as const }));
  return slug === "pinvite-diani"
    ? elements.map((node) => ({ ...node, type: "template-pinvite-diani" as const }))
    : elements;
}
