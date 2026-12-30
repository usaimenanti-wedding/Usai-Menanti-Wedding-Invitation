import { validCatalogPrices } from "../catalog-pricing.mjs";
const slugs = [
  "mekar-cerita-gratis",
  "taman-cerita",
  "sekar-pendopo",
  "hening-antara",
  "pinvite-joglo",
  "sela",
  "satu-tim",
  "pinvite-adrian-clara",
  "pinvite-ultra-mewah",
  "pinvite-botanical",
  "pinvite-cinematic",
  "heritage",
  "islamic-luxury",
  "pinvite-minimalis",
  "pinvite-delia",
  "ayu-dimas",
];
const categories = [
  "Elegant",
  "Luxury",
  "Modern",
  "Islamic",
  "Cinematic",
  "Minimalis",
  "Botanical",
  "Heritage",
  "Islamic Luxury",
  "Editorial",
];
const fail = (message) => {
  throw Object.assign(new Error(message), { status: 400 });
};
const string = (v) => typeof v === "string" && v.length <= 6000;
const bool = (v) => typeof v === "boolean";
const image = (v) =>
  string(v) && (!v || /^\/(?!\/)/.test(v) || /^https?:\/\//i.test(v)) && !/[\x00-\x1f]/.test(v);
const url = (v) => string(v) && (!v || /^https?:\/\//i.test(v)) && !/[\x00-\x1f]/.test(v);
const color = (v) => typeof v === "string" && /^#[\da-f]{6}$/i.test(v);
const object = (fields) => (v) =>
  v &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  Object.entries(v).every(([k, value]) => Object.hasOwn(fields, k) && fields[k](value));
const list = (check, max) => (v) => Array.isArray(v) && v.length <= max && v.every(check);
const section = (v) => ["about", "templates", "testimonials", "cta"].includes(v);
const schema = {
  eyebrow: string,
  titleTop: string,
  titleBottom: string,
  subtitle: string,
  primaryCta: string,
  secondaryCta: string,
  heroImage: image,
  demoSlug: (v) => slugs.includes(v),
  stats: list(object({ value: string, label: string }), 20),
  announcement: string,
  whatsapp: (v) => string(v) && (!v || /^\+?[\d\s()-]{4,30}$/.test(v)),
  sections: object({ about: bool, templates: bool, pricing: bool, testimonials: bool, cta: bool }),
  brand: object({ name: string, logo: image, logoLight: image }),
  navigation: object({ templates: string, about: string, testimonials: string, login: string }),
  appearance: object({ background: color, ink: color, accent: color }),
  about: object({
    eyebrow: string,
    title: string,
    description: string,
    button: string,
    image,
    caption: string,
    features: list(string, 6),
  }),
  collection: object({
    eyebrow: string,
    title: string,
    description: string,
    previewLabel: string,
    useLabel: string,
    bundleTitle: string,
    bundleDescription: string,
    bundleButton: string,
  }),
  testimonials: object({
    eyebrow: string,
    title: string,
    items: list(
      object({
        name: string,
        text: string,
        rating: (v) => Number.isInteger(v) && v >= 1 && v <= 5,
      }),
      20,
    ),
  }),
  cta: object({ title: string, highlight: string, description: string, button: string, image }),
  footer: object({
    description: string,
    navigationLabel: string,
    contactLabel: string,
    email: (v) => string(v) && (!v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)),
    instagram: url,
    tiktok: url,
    copyright: string,
  }),
  product: object({
    couple: string,
    date: string,
    dateLong: string,
    caption: string,
    recipient: string,
    openLabel: string,
  }),
  sectionOrder: (v) => list(section, 4)(v) && new Set(v).size === v.length,
  catalog: (v) =>
    list(
      object({
        prices: validCatalogPrices,
        sourceSlug: (value) => value === "taman-cerita",
        slug: (s) => slugs.includes(s),
        name: string,
        category: (c) => categories.includes(c),
        cover: image,
        description: string,
        visible: bool,
        featured: bool,
      }),
      slugs.length,
    )(v) &&
    v.every(
      (t) =>
        t.slug &&
        typeof t.visible === "boolean" &&
        typeof t.featured === "boolean" &&
        t.name?.trim() &&
        t.category,
    ) &&
    new Set(v.map((t) => t.slug)).size === v.length,
};
export function validateLanding(content) {
  if (
    !content ||
    Array.isArray(content) ||
    typeof content !== "object" ||
    JSON.stringify(content).length > 100000
  )
    fail("Konten landing tidak valid atau terlalu besar.");
  for (const [key, value] of Object.entries(content))
    if (!Object.hasOwn(schema, key) || !schema[key](value))
      fail(`Pengaturan ${key} tidak valid. Periksa isi, tautan, atau jumlah item.`);
  return content;
}
