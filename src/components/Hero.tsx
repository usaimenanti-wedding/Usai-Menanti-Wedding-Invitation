import { ArrowDown, ArrowRight } from "lucide-react";
import { DEFAULT_LANDING, useLandingContent } from "@/lib/kb/siteContent";
import { DesktopInvitation, ProductPreview } from "./landing/ProductPreview";
import { useLandingDemo } from "./landing/LandingDemo";
import "./landing/landing.css";

export function Hero() {
  const c = useLandingContent().data ?? DEFAULT_LANDING;
  const openDemo = useLandingDemo();
  return (
    <section id="top" className="kb-hero" aria-labelledby="kb-hero-title">
      <div className="kb-hero-art" aria-hidden="true">
        <DesktopInvitation image={c.heroImage} />
        <ProductPreview image={c.heroImage} className="kb-hero-phone" />
      </div>
      <div className="kb-hero-overlay" />
      <div className="kb-hero-content">
        <p className="kb-eyebrow">{c.eyebrow}</p>
        <h1 id="kb-hero-title">
          {c.titleTop}
          <br />
          {c.titleBottom}
        </h1>
        <p className="kb-hero-description">{c.subtitle}</p>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/75">Undangan digital pernikahan dengan galeri foto, RSVP, dan ucapan tamu. Wedding digital invitation yang mudah dipersonalisasi dan dibagikan.</p>
        <div className="kb-hero-actions">
          <a
            href={c.sections.templates ? "#templates" : "/templates"}
            className="kb-button kb-button-light"
          >
            {c.primaryCta}
            <ArrowRight size={17} />
          </a>
          <button type="button" onClick={openDemo} className="kb-button kb-button-outline">
            {c.secondaryCta}
          </button>
        </div>
      </div>
      {c.sections.about && (
        <a href="#about" className="kb-hero-scroll" aria-label="Jelajahi pengalaman Usai Menanti">
          <ArrowDown size={16} />
        </a>
      )}
    </section>
  );
}
