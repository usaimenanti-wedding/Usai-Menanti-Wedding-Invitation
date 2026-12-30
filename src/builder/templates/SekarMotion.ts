import { useEffect, type RefObject } from "react";
import "./SekarMotion.css";

/** Reveal the actual content, not a fading section-sized canvas. No hidden SSR content. */
export function useSekarMotion(root: RefObject<HTMLDivElement | null>, enabled: boolean) {
  useEffect(() => {
    const surface = root.current;
    if (!surface || !enabled || typeof IntersectionObserver === "undefined") return;
    const targets = new Set<HTMLElement>();
    const add = (selector: string, kind: string | ((index: number) => string), step = 60) => {
      surface.querySelectorAll<HTMLElement>(selector).forEach((node, index) => {
        if (targets.has(node)) return;
        node.dataset.spMotion = typeof kind === "function" ? kind(index) : kind;
        node.style.setProperty("--sp-motion-delay", `${Math.min(index % 5, 3) * step}ms`);
        targets.add(node);
      });
    };

    // Salam: a curtain title followed by ink, quote and an unfolding invitation.
    add(".sp-opening-caption > .sp-eyebrow", "tracking");
    add(".sp-opening-caption > h2", "curtain");
    add(".sp-opening-copy > .sp-arab", "ink");
    add(".sp-opening-copy > blockquote", "focus");
    add(".sp-opening-copy > .sp-eyebrow, .sp-opening-copy > p:not(.sp-arab)", "rise");
    add(".sp-opening-copy > button", "line");

    // Every chapter has a different title treatment, with individual body text timing.
    const headings = [
      [".sp-couple", "curtain"],
      [".sp-events", "focus"],
      [".sp-story", "weave-left"],
      [".sp-album", "ink"],
      [".sp-gifts", "unfold"],
      [".sp-guest", "curtain"],
      [".sp-footer", "bloom"],
    ];
    headings.forEach(([scope, kind]) => {
      add(`${scope} > h2`, kind);
      add(`${scope} > .sp-eyebrow`, "tracking");
      add(`${scope} > p, ${scope} > small`, "rise");
    });
    add(".sp-portraits > article", (i) => (i % 2 ? "weave-right" : "weave-left"), 140);
    add(".sp-portrait", "arch", 130);
    add(".sp-portrait-ornament", "ornament", 120);
    add(".sp-portraits article > .sp-eyebrow", "tracking");
    add(".sp-portraits article > h3", "ink", 100);
    add(".sp-portraits article > p", "rise", 100);

    // The two event cards settle from opposite angles; flower entrance is separate from sway.
    add(".sp-countdown > div", "unfold", 90);
    add(".sp-event-card", (i) => (i % 2 ? "capsule-right" : "capsule-left"), 150);
    add(".sp-event-frame", "ornament", 100);
    add(".sp-event-living-flowers", "ornament", 150);
    add(".sp-event-content > h3", "ink", 110);
    add(".sp-event-content > .sp-event-divider", "line", 80);
    add(".sp-event-content > p, .sp-event-content > h4", "rise", 65);
    add(".sp-event-content > a, .sp-events > a", "unfold", 100);
    add(".sp-event-pin", "bloom", 90);

    add(".sp-story article", (i) => (i % 2 ? "weave-right" : "weave-left"), 100);
    add(".sp-story-dot", "ornament", 100);
    add(
      ".sp-album-grid > button",
      (i) => (i % 3 === 2 ? "unfold" : i % 2 ? "shutter-right" : "shutter-left"),
      140,
    );
    add(".sp-gifts > article", (i) => (i % 2 ? "capsule-right" : "capsule-left"), 120);
    add(".sp-gifts article > strong, .sp-gifts article > p", "ink", 50);
    add(".sp-gifts article > button", "line", 60);
    add(".sp-demo-form, .sp-guest #guest-actions", "unfold");
    add(".sp-demo-form > label", "rise", 100);
    add(".sp-footer-line", "line");
    add(".sp-pages .sp-gunungan", "draw", 70);
    add(".sp-pages .sp-foliage", "ornament", 100);

    const reveal = (node: HTMLElement) => {
      node.dataset.spVisible = "true";
      observer.unobserve(node);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) reveal(entry.target as HTMLElement);
        });
      },
      { root: surface, threshold: 0.04, rootMargin: "0px 0px -24px 0px" },
    );
    targets.forEach((node) => observer.observe(node));
    // Keyboard interaction never waits for a visual entrance.
    const onFocus = (event: FocusEvent) => {
      if (!(event.target instanceof HTMLElement)) return;
      targets.forEach((node) => {
        if (node.contains(event.target as Node)) reveal(node);
      });
    };
    surface.addEventListener("focusin", onFocus);
    return () => {
      observer.disconnect();
      surface.removeEventListener("focusin", onFocus);
      targets.forEach((node) => {
        delete node.dataset.spMotion;
        delete node.dataset.spVisible;
        node.style.removeProperty("--sp-motion-delay");
      });
    };
  }, [root, enabled]);
}
