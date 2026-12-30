import type { CatalogItem } from "./catalog";

/** Public catalog metadata uses display names; storage and purchase IDs are not titles. */
export function templateMetadata(
  item: Pick<CatalogItem, "name" | "description" | "category">,
  preview = false,
) {
  const title = preview
    ? `${item.name} — Pratinjau Usai Menanti`
    : `${item.name} — Template Undangan Usai Menanti`;
  return [
    { title },
    { name: "description", content: item.description },
    { property: "og:title", content: title },
    { property: "og:description", content: item.description },
    { property: "og:site_name", content: "Usai Menanti" },
    { property: "og:type", content: "article" },
    { property: "article:section", content: item.category },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: item.description },
    ...(preview ? [{ name: "robots", content: "noindex" }] : []),
  ];
}

/** Clean older default brand values without changing a customer's own branding. */
export function displayTemplateBrand(value: string | undefined, _fallback?: string) {
  const brand = value?.trim();
  return !brand || /\bpinvite\b/i.test(brand) || /^(kisah\s+berdua|rimbun kasih|ruang berdua|cinematic wedding)$/i.test(brand)
    ? "Usai Menanti"
    : brand;
}
