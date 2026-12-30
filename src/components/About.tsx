import { ArrowRight, CalendarDays, Mail, UserRound } from "lucide-react";
import { ProductPreview } from "./landing/ProductPreview";
import { useLandingDemo } from "./landing/LandingDemo";
import { DEFAULT_LANDING, useLandingContent } from "@/lib/kb/siteContent";

export function About() {
  const openDemo = useLandingDemo();
  const { data } = useLandingContent();
  const c = (data ?? DEFAULT_LANDING).about;
  return (
    <section id="about" className="kb-experience" aria-labelledby="kb-experience-title">
      <div className="kb-experience-grid">
        <div className="kb-experience-copy">
          <p className="kb-eyebrow">{c.eyebrow}</p>
          <h2 id="kb-experience-title">
            {c.title.split("\n").map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </h2>
          <p className="kb-experience-description">{c.description}</p>
          <ul className="kb-experience-features">
            {c.features.map((label, i) => {
              const Icon = [UserRound, CalendarDays, Mail][i % 3];
              return (
                <li key={i}>
                  <Icon size={22} strokeWidth={1.5} />
                  <span>{label}</span>
                </li>
              );
            })}
          </ul>
          <button type="button" className="kb-experience-link" onClick={openDemo}>
            {c.button}
            <ArrowRight size={17} />
          </button>
        </div>
        <figure
          className="kb-experience-art"
          aria-label="Ilustrasi undangan digital dan dashboard pengelolaan tamu"
        >
          <div className="kb-experience-phones">
            <ProductPreview image={c.image || data?.heroImage} />
            <ProductPreview kind="dashboard" />
          </div>
          <figcaption>{c.caption}</figcaption>
        </figure>
      </div>
    </section>
  );
}
