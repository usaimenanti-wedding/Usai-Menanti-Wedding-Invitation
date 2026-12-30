import { BrandLogo } from "../BrandLogo";
import { DEFAULT_LANDING, useLandingContent } from "@/lib/kb/siteContent";
export function LandingBrand({ light = false, blackSymbol = false }: { light?: boolean; blackSymbol?: boolean }) {
  const { brand } = useLandingContent().data ?? DEFAULT_LANDING;
  const logo = light ? brand.logoLight || brand.logo : brand.logo;
  if (logo)
    return <img src={logo} alt={brand.name} className="h-12 max-w-[220px] object-contain" />;
  if (brand.name !== DEFAULT_LANDING.brand.name)
    return (
      <span className={`text-xl font-semibold ${light ? "text-white" : "text-foreground"}`}>
        {brand.name}
      </span>
    );
  return <BrandLogo blackSymbol={blackSymbol} tone={light ? "light" : "default"} />;
}
