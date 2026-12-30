import { DEFAULT_LANDING, useLandingContent } from "@/lib/kb/siteContent";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { LandingBrand } from "./landing/LandingBrand";

const NAV_LINKS = [
  { href: "#templates", label: "Template", section: "templates" },
  { href: "#about", label: "Pengalaman", section: "about" },
  { href: "#testimonial", label: "Testimoni", section: "testimonials" },
] as const;

export function SiteNav() {
  const content = useLandingContent().data ?? DEFAULT_LANDING;
  const links = NAV_LINKS.filter((l) => content.sections[l.section]);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    if (open) window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [open]);
  const dark = !scrolled;
  const linkColor = dark
    ? "text-[#e8e2d7] hover:text-white"
    : "text-foreground/75 hover:text-foreground";
  return (
    <header
      className={`${scrolled ? "fixed border-b border-border/60 bg-background/95 shadow-sm backdrop-blur" : "absolute bg-transparent"} inset-x-0 top-0 z-50 transition-colors duration-200`}
    >
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex min-h-[88px] max-w-7xl items-center justify-between gap-6 px-6 lg:px-8"
      >
        <a href="#top" aria-label={`${content.brand.name} — beranda`}>
          <LandingBrand light={dark} blackSymbol={scrolled} />
        </a>
        <div className="ml-auto hidden items-center gap-8 md:flex">
          <ul className="flex items-center gap-7">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className={`text-[13px] font-medium transition-colors ${linkColor}`}
                >
                  {content.navigation[l.section]}
                </a>
              </li>
            ))}
          </ul>
          <a
            href="/auth"
            className={`inline-flex min-h-11 items-center rounded-full border px-6 text-[13px] font-medium transition-colors ${dark ? "border-white/60 text-white hover:bg-white/10" : "border-foreground/35 text-foreground hover:bg-secondary"}`}
          >
            {content.navigation.login}
          </a>
        </div>
        <button
          ref={menuButton}
          type="button"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
          aria-controls="kb-mobile-nav"
          onClick={() => setOpen((v) => !v)}
          className={`grid h-11 w-11 place-items-center rounded-full md:hidden ${dark ? "text-white hover:bg-white/10" : "text-foreground hover:bg-secondary"}`}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>
      <div
        id="kb-mobile-nav"
        hidden={!open}
        className={`border-t px-6 pb-6 pt-3 md:hidden ${dark ? "border-white/15 bg-[#24211e] text-white" : "border-border bg-background text-foreground"}`}
      >
        <ul>
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={() => setOpen(false)}
                className="block min-h-11 py-3 text-sm"
              >
                {content.navigation[l.section]}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="/auth"
          className="mt-3 flex min-h-11 items-center justify-center rounded-full bg-foreground px-5 text-sm text-background ring-1 ring-current"
        >
          {content.navigation.login}
        </a>
      </div>
    </header>
  );
}
