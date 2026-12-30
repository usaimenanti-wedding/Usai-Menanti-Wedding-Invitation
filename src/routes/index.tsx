import { publicHead, HOME_TITLE, HOME_DESCRIPTION, homepageSchema, serializeSchema } from "@/lib/seo.mjs";
import { LandingDemoProvider } from "@/components/landing/LandingDemo";
import { useEffect, useState, useRef, type CSSProperties } from "react";
import { useLandingScroll } from "@/components/landing/useLandingScroll";
import { createFileRoute } from "@tanstack/react-router";
import { SiteNav } from "@/components/SiteNav";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Templates } from "@/components/Templates";
import { Testimonials } from "@/components/Testimonials";
import { CTA } from "@/components/CTA";
import { Footer } from "@/components/Footer";
import { FloatingWA } from "@/components/FloatingWA";
import {
  DEFAULT_LANDING,
  useLandingContent,
  LandingDraftContext,
  mergeLanding,
  type LandingContent,
} from "@/lib/kb/siteContent";

export const Route = createFileRoute("/")({
  head: () => {
    const schema = homepageSchema();
    return { ...publicHead({ title: HOME_TITLE, description: HOME_DESCRIPTION }),
      scripts: schema ? [{ type: "application/ld+json", children: serializeSchema(schema) }] : [] };
  },
  component: Index,
});

function Index() {
  const [draft, setDraft] = useState<LandingContent | null>(null);
  useEffect(() => {
    if (
      window.parent === window ||
      new URLSearchParams(window.location.search).get("admin-preview") !== "1"
    )
      return;
    const receive = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      if (e.data?.type === "kb-landing-draft") setDraft(mergeLanding(e.data.content));
      if (e.data?.type === "kb-landing-section" && typeof e.data.id === "string")
        document.getElementById(e.data.id)?.scrollIntoView({ behavior: "smooth" });
    };
    const selectSection = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element) || target.closest("button,a,input,textarea,select")) return;
      const section = target.closest("section[id],footer[id]");
      if (section)
        window.parent.postMessage(
          { type: "kb-landing-select", id: section.id },
          window.location.origin,
        );
    };
    document.addEventListener("click", selectSection);
    window.addEventListener("message", receive);
    window.parent.postMessage({ type: "kb-landing-ready" }, window.location.origin);
    return () => {
      window.removeEventListener("message", receive);
      document.removeEventListener("click", selectSection);
    };
  }, []);
  return (
    <LandingDraftContext.Provider value={draft}>
      <LandingPage />
    </LandingDraftContext.Provider>
  );
}
function LandingPage() {
  const root = useRef<HTMLElement>(null);
  useLandingScroll(root);
  const c = useLandingContent().data ?? DEFAULT_LANDING;
  return (
    <LandingDemoProvider>
      <main
        ref={root}
        className="kb-landing relative overflow-x-clip"
        style={
          {
            "--cream": c.appearance.background,
            "--background": c.appearance.background,
            "--ink": c.appearance.ink,
            "--foreground": c.appearance.ink,
            "--gold": c.appearance.accent,
            "--gold-soft": c.appearance.accent,
            "--primary": c.appearance.accent,
          } as CSSProperties
        }
      >
        {c.announcement ? (
          <div className="relative z-[60] bg-foreground px-4 py-2 text-center text-xs text-background">
            {c.announcement}
          </div>
        ) : null}
        <div className="relative">
          <SiteNav />
          <Hero />
        </div>
        {c.sectionOrder.map((key) =>
          c.sections[key] ? (
            <div key={key}>
              {key === "about" ? (
                <About />
              ) : key === "templates" ? (
                <Templates />
              ) : key === "testimonials" ? (
                <Testimonials />
              ) : (
                <CTA />
              )}
            </div>
          ) : null,
        )}
        <Footer />
        <FloatingWA />
      </main>
    </LandingDemoProvider>
  );
}
