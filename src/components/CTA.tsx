import { useCatalogPricingSummary } from "@/lib/kb/landingCatalog";
import { rupiah } from "@/lib/kb/pricing";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import hero from "@/assets/hero.jpg";

import { DEFAULT_LANDING, useLandingContent } from "@/lib/kb/siteContent";

export function CTA() {
  const landing = useLandingContent().data ?? DEFAULT_LANDING;
  const c = landing.cta;
  const prices = useCatalogPricingSummary();
  const description =
    c.description === DEFAULT_LANDING.cta.description
      ? `Template ${prices.varied ? "mulai " : ""}${rupiah(prices.template)}. Lengkap dengan Guestbook QR ${prices.varied ? "mulai " : ""}${rupiah(prices.guestbook)} total.`
      : c.description;
  return (
    <section id="cta" className="relative px-4 py-28">
      <div className="relative mx-auto max-w-7xl overflow-hidden shadow-luxe">
        <img
          src={c.image || hero}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-foreground/75" />
        <div className="relative px-6 py-24 sm:py-32 text-center text-cream">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-4xl font-semibold leading-tight sm:text-6xl"
          >
            {c.title} <br />
            <span className="font-light text-primary">{c.highlight}</span>
          </motion.h2>
          <p className="mt-6 max-w-xl mx-auto text-cream/75">{description}</p>
          <a
            href={landing.sections.templates ? "#templates" : "/templates"}
            className="mt-10 inline-flex items-center gap-2 rounded-full bg-cream text-ink px-8 py-4 text-sm hover:scale-[1.02] transition"
          >
            {c.button}
            <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
