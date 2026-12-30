import { DEFAULT_CATALOG_PRICES, type CatalogPrices } from "./pricing";
import { CATALOG, type CatalogItem } from "./catalog";
import { useLandingContent, type LandingCatalogEntry } from "./siteContent";

export const CATALOG_CATEGORIES = [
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
export function resolveLandingCatalog(entries: LandingCatalogEntry[] = []) {
  const known = new Map(CATALOG.map((t) => [t.slug, t]));
  const seen = new Set<string>();
  const result: (CatalogItem & { visible: boolean; featured: boolean; prices: CatalogPrices })[] =
    [];
  for (const entry of entries) {
    const base = known.get(entry.slug);
    if (!base || seen.has(entry.slug)) continue;
    seen.add(entry.slug);
    result.push({
      ...base,
      ...entry,
      ...(base.slug === "hening-antara" &&
      entry.cover === "/template-thumbnails/hening-di-antara-v1.svg"
        ? { cover: base.cover }
        : {}),
      prices: entry.prices ?? base.prices ?? { ...DEFAULT_CATALOG_PRICES },
      category: (CATALOG_CATEGORIES.includes(entry.category)
        ? entry.category
        : base.category) as CatalogItem["category"],
    });
  }
  for (const base of CATALOG)
    if (!seen.has(base.slug))
      result.push({
        ...base,
        prices: base.prices ?? { ...DEFAULT_CATALOG_PRICES },
        visible: true,
        featured: true,
      });
  return result;
}
export function usePublishedCatalog() {
  const { data } = useLandingContent();
  return resolveLandingCatalog(data?.catalog).filter((t) => t.visible);
}
/** Existing purchases keep their registered template even if it is hidden from discovery. */
export function useCatalogItem(slug: string) {
  const { data } = useLandingContent();
  return resolveLandingCatalog(data?.catalog).find((item) => item.slug === slug);
}

export function useTemplatePrices(slug?: string) {
  const canonical =
    slug === "pinvite-diani"
      ? "ayu-dimas"
      : slug === "pinvite-heritage"
        ? "heritage"
        : slug === "pinvite-islamic-luxury"
          ? "islamic-luxury"
          : slug;
  const item = useCatalogItem(canonical ?? "");
  return item?.prices ?? DEFAULT_CATALOG_PRICES;
}
export function useCatalogPricingSummary() {
  const items = usePublishedCatalog();
  const prices = items.length ? items.map((item) => item.prices) : [DEFAULT_CATALOG_PRICES];
  return {
    template: Math.min(...prices.map((p) => p.template)),
    guestbook: Math.min(...prices.map((p) => p.guestbook)),
    varied:
      new Set(prices.map((p) => p.template)).size > 1 ||
      new Set(prices.map((p) => p.guestbook)).size > 1,
  };
}
