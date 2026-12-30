export const TEMPLATE_PRICE = 99_000;
export const TEMPLATE_GUESTBOOK_PRICE = 125_000;
export const GUESTBOOK_UPGRADE_PRICE = TEMPLATE_GUESTBOOK_PRICE - TEMPLATE_PRICE;
export type InvitationPlan = "template" | "guestbook";
export interface CatalogPrices {
  template: number;
  guestbook: number;
}
export const DEFAULT_CATALOG_PRICES: CatalogPrices = {
  template: TEMPLATE_PRICE,
  guestbook: TEMPLATE_GUESTBOOK_PRICE,
};
export function validCatalogPrices(value: CatalogPrices): boolean {
  return (
    Number.isSafeInteger(value.template) &&
    (value.template === 0 || value.template >= 1000) &&
    value.template <= 100000000 &&
    Number.isSafeInteger(value.guestbook) &&
    ((value.template === 0 && value.guestbook === 0) || value.guestbook >= value.template + 1000) &&
    value.guestbook <= 100000000
  );
}
export function planPrice(
  plan: InvitationPlan,
  prices: CatalogPrices = DEFAULT_CATALOG_PRICES,
): number {
  return prices[plan];
}
export function rupiah(amount: number): string {
  return `Rp${amount.toLocaleString("id-ID")}`;
}
