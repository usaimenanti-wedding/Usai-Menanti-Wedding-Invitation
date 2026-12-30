import { Instagram, Music2, Mail, MessageCircle } from "lucide-react";
import { LandingBrand } from "./landing/LandingBrand";

import { DEFAULT_LANDING, useLandingContent } from "@/lib/kb/siteContent";

export function Footer() {
  const c = useLandingContent().data ?? DEFAULT_LANDING;
  const f = c.footer;
  return (
    <footer id="footer" className="border-t border-border bg-background px-5 py-14">
      <div className="mx-auto max-w-6xl grid gap-10 md:grid-cols-3">
        <div>
          <LandingBrand />
          <p className="mt-4 text-sm text-foreground/65 max-w-xs">{f.description}</p>
        </div>

        <div>
          <p className="text-xs tracking-[0.3em] uppercase text-foreground/50">
            {f.navigationLabel}
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            {c.sections.about && (
              <li>
                <a href="#about" className="hover:text-gold transition">
                  {c.navigation.about}
                </a>
              </li>
            )}
            {c.sections.templates && (
              <li>
                <a href="#templates" className="hover:text-gold transition">
                  {c.navigation.templates}
                </a>
              </li>
            )}
            {c.sections.testimonials && (
              <li>
                <a href="#testimonial" className="hover:text-gold transition">
                  {c.navigation.testimonials}
                </a>
              </li>
            )}
          </ul>
        </div>

        <div>
          <p className="text-xs tracking-[0.3em] uppercase text-foreground/50">{f.contactLabel}</p>
          <div className="mt-4 flex gap-3">
            {[
              { icon: Instagram, label: "Instagram", href: f.instagram },
              {
                icon: MessageCircle,
                label: "WhatsApp",
                href: c.whatsapp ? `https://wa.me/${c.whatsapp.replace(/\D/g, "")}` : "",
              },
              { icon: Music2, label: "TikTok", href: f.tiktok },
              { icon: Mail, label: "Email", href: f.email ? `mailto:${f.email}` : "" },
            ]
              .filter((s) => s.href)
              .map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="grid h-10 w-10 place-items-center rounded-full glass hover:bg-foreground hover:text-background transition"
                >
                  <s.icon size={16} />
                </a>
              ))}
          </div>
          <p className="mt-6 text-sm text-foreground/60">{f.email}</p>
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-6xl border-t border-border/60 pt-6 text-center text-xs text-foreground/50">
        © {new Date().getFullYear()} {c.brand.name}. {f.copyright}
      </div>
    </footer>
  );
}
