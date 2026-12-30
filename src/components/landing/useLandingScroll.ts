import { useEffect, type RefObject } from "react";
import { createBotanicalScroll } from "@/builder/templates/BotanicalScroll";

/** Smooth the landing document while keeping touch, nested views and dialogs native. */
export function useLandingScroll(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const locked = () => document.body.style.position === "fixed" ||
      /hidden|clip/.test(getComputedStyle(document.documentElement).overflowY) ||
      getComputedStyle(document.body).overflowY === "hidden" ||
      !!document.querySelector('dialog[open], [role="dialog"][data-state="open"]');
    const scroll = createBotanicalScroll({
      read: () => window.scrollY,
      write: top => window.scrollTo({ top, behavior: "instant" }),
      limit: () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
      reduced: () => preference.matches,
      frame: step => requestAnimationFrame(time => { if (locked()) scroll.cancel(); else step(time); }),
      cancelFrame: id => cancelAnimationFrame(id),
      now: () => performance.now(),
    });
    const wheel = (event: WheelEvent) => {
      if (event.defaultPrevented || !event.cancelable || preference.matches || locked() ||
        event.ctrlKey || event.metaKey || event.shiftKey || !event.deltaY ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)) { scroll.cancel(); return; }
      let node = event.target instanceof Element ? event.target : null;
      if (node?.closest('input,textarea,select,video,iframe,dialog,[role="dialog"],[contenteditable],[data-native-scroll]')) {
        scroll.cancel(); return;
      }
      while (node && node !== element) {
        if (/(auto|scroll)/.test(getComputedStyle(node).overflowY) && node.scrollHeight > node.clientHeight + 1) {
          scroll.cancel(); return;
        }
        node = node.parentElement;
      }
      const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? window.innerHeight : 1;
      const bound = Math.max(180, window.innerHeight * .65);
      if (scroll.nudge(Math.max(-bound, Math.min(bound, event.deltaY * unit)))) event.preventDefault();
    };
    const navigate = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || locked()) return;
      const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      if (!anchor || anchor.target || anchor.hasAttribute("download")) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      let id: string;
      try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
      const target = document.getElementById(id);
      if (!target || !element.contains(target)) return;
      event.preventDefault();
      const offset = (element.querySelector('nav[aria-label="Navigasi utama"]')?.getBoundingClientRect().height ?? 88) + (id === "about" ? 0 : 16);
      const top = window.scrollY + target.getBoundingClientRect().top - (id === "top" ? 0 : offset);
      // Keep section links shareable without a second native scroll animation.
      if (window.location.hash !== hash) window.history.pushState(window.history.state, "", hash);
      if (!target.hasAttribute("tabindex")) {
        target.setAttribute("tabindex", "-1");
        target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
      }
      target.focus({ preventScroll: true });
      scroll.to(top);
    };
    const keyboard = (event: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Tab", "Escape"].includes(event.key)) scroll.cancel();
    };
    const outsideWheel = (event: WheelEvent) => { if (!(event.target instanceof Node) || !element.contains(event.target)) scroll.cancel(); };
    element.addEventListener("wheel", wheel, { passive: false });
    element.addEventListener("click", navigate);
    window.addEventListener("wheel", outsideWheel, { passive: true });
    window.addEventListener("touchstart", scroll.cancel, { passive: true });
    window.addEventListener("pointerdown", scroll.cancel, { passive: true });
    window.addEventListener("keydown", keyboard);
    window.addEventListener("popstate", scroll.cancel);
    document.addEventListener("visibilitychange", scroll.cancel);
    preference.addEventListener("change", scroll.cancel);
    return () => {
      scroll.cancel();
      element.removeEventListener("wheel", wheel);
      element.removeEventListener("click", navigate);
      window.removeEventListener("wheel", outsideWheel);
      window.removeEventListener("touchstart", scroll.cancel);
      window.removeEventListener("pointerdown", scroll.cancel);
      window.removeEventListener("keydown", keyboard);
      window.removeEventListener("popstate", scroll.cancel);
      document.removeEventListener("visibilitychange", scroll.cancel);
      preference.removeEventListener("change", scroll.cancel);
    };
  }, [root]);
}
