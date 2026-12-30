export const DEFAULT_PRICES = Object.freeze({ template: 99000, guestbook: 125000, upgrade: 26000 });
export function validCatalogPrices(value) {
  return (
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.keys(value).every((key) => ["template", "guestbook"].includes(key)) &&
    Number.isSafeInteger(value.template) &&
    (value.template === 0 || value.template >= 1000) &&
    value.template <= 100000000 &&
    Number.isSafeInteger(value.guestbook) &&
    ((value.template === 0 && value.guestbook === 0) || value.guestbook >= value.template + 1000) &&
    value.guestbook <= 100000000
  );
}
export function catalogPrices(landing, slug) {
  const canonical =
    {
      "pinvite-diani": "ayu-dimas",
      "pinvite-heritage": "heritage",
      "pinvite-islamic-luxury": "islamic-luxury",
    }[slug] ?? slug;
  const item = landing?.catalog?.find((item) => item.slug === canonical);
  if (item?.prices === undefined)
    return canonical === "mekar-cerita-gratis"
      ? { template: 1000, guestbook: 2000, upgrade: 1000 }
      : { ...DEFAULT_PRICES };
  if (!validCatalogPrices(item.prices))
    throw Object.assign(new Error("Harga katalog belum valid. Hubungi admin."), { status: 400 });
  return { ...item.prices, upgrade: item.prices.guestbook - item.prices.template };
}
