import { useCallback, useEffect, useRef } from "react";
import type { RefObject } from "react";

type ScrollDriver = {
  read: () => number;
  write: (top: number) => void;
  limit: () => number;
  reduced: () => boolean;
  frame: (step: (time: number) => void) => number;
  cancelFrame: (id: number) => void;
  now: () => number;
};

/** One animation owns the surface at a time: wheel, navigation, or native user input. */
export function createBotanicalScroll(driver: ScrollDriver) {
  let frame = 0;
  let destination = driver.read();
  let mode: "idle" | "wheel" | "navigation" = "idle";
  let lastTime = 0;
  const clamp = (value: number) => Math.max(0, Math.min(driver.limit(), value));
  const cancel = () => {
    driver.cancelFrame(frame);
    frame = 0;
    mode = "idle";
    destination = driver.read();
  };
  const nudge = (delta: number) => {
    if (driver.reduced()) {
      cancel();
      return false;
    }
    const position = driver.read();
    if (mode !== "wheel" || (destination - position) * delta < 0) {
      cancel();
      destination = position;
    }
    const next = clamp(destination + delta);
    if (next === destination && !frame) return false;
    destination = next;
    mode = "wheel";
    if (!frame) {
      lastTime = driver.now();
      const step = (time: number) => {
        if (driver.reduced()) {
          cancel();
          return;
        }
        const dt = Math.max(1, Math.min(40, time - lastTime));
        lastTime = time;
        destination = clamp(destination);
        const current = driver.read();
        const distance = destination - current;
        if (Math.abs(distance) < 0.6) {
          driver.write(destination);
          frame = 0;
          mode = "idle";
          return;
        }
        // Browsers may round scrollTop to physical pixels; always advance near the end.
        const amount = Math.min(
          Math.abs(distance),
          Math.max(0.75, Math.abs(distance) * (1 - Math.exp(-dt / 95))),
        );
        driver.write(current + Math.sign(distance) * amount);
        frame = driver.frame(step);
      };
      frame = driver.frame(step);
    }
    return true;
  };
  const to = (top: number) => {
    cancel();
    const from = driver.read();
    const target = clamp(top);
    if (driver.reduced() || Math.abs(target - from) < 1) {
      driver.write(target);
      return;
    }
    mode = "navigation";
    const started = driver.now();
    const duration = Math.min(1350, 700 + Math.abs(target - from) * 0.065);
    const step = (time: number) => {
      if (driver.reduced()) {
        cancel();
        driver.write(clamp(target));
        return;
      }
      const t = Math.min(1, (time - started) / duration);
      // Cubic ease-in-out has zero velocity at both ends of a chapter transition.
      const ease = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      driver.write(clamp(from + (clamp(target) - from) * ease));
      if (t < 1) frame = driver.frame(step);
      else {
        frame = 0;
        mode = "idle";
      }
    };
    frame = driver.frame(step);
  };
  return { nudge, to, cancel };
}

export function useBotanicalScroll(
  root: RefObject<HTMLDivElement | null>,
  embedded: boolean,
  enabled: boolean,
) {
  const controller = useRef<ReturnType<typeof createBotanicalScroll> | null>(null);
  useEffect(() => {
    const element = root.current;
    if (!element || !enabled) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => (embedded ? element.scrollTop : window.scrollY);
    const viewport = () => (embedded ? element.clientHeight : window.innerHeight);
    const limit = () =>
      Math.max(
        0,
        (embedded ? element.scrollHeight : document.documentElement.scrollHeight) - viewport(),
      );
    const write = (top: number) => {
      // Instant writes prevent CSS scroll-behavior from starting a second competing animation.
      if (embedded) element.scrollTo({ top, behavior: "instant" });
      else window.scrollTo({ top, behavior: "instant" });
    };
    const scroll = createBotanicalScroll({
      read,
      write,
      limit,
      reduced: () => preference.matches,
      frame: (step) => window.requestAnimationFrame(step),
      cancelFrame: (id) => window.cancelAnimationFrame(id),
      now: () => performance.now(),
    });
    controller.current = scroll;
    const wheel = (event: WheelEvent) => {
      if (
        event.defaultPrevented ||
        !event.cancelable ||
        preference.matches ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        !event.deltaY ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ) {
        scroll.cancel();
        return;
      }
      let node = event.target instanceof Element ? event.target : null;
      if (
        node?.closest(
          "input,textarea,select,video,iframe,dialog,[contenteditable],[data-native-scroll]",
        )
      ) {
        scroll.cancel();
        return;
      }
      // Message lists and other nested scroll areas keep their native scrolling.
      while (node && node !== element) {
        const overflow = getComputedStyle(node).overflowY;
        if (/(auto|scroll)/.test(overflow) && node.scrollHeight > node.clientHeight + 1) {
          scroll.cancel();
          return;
        }
        node = node.parentElement;
      }
      const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? viewport() : 1;
      const bound = Math.max(180, viewport() * 0.65);
      const delta = Math.max(-bound, Math.min(bound, event.deltaY * unit));
      if (scroll.nudge(delta)) event.preventDefault();
    };
    const outsideWheel = (event: WheelEvent) => {
      if (!(event.target instanceof Node) || !element.contains(event.target)) scroll.cancel();
    };
    const keyboard = (event: KeyboardEvent) => {
      if (
        [
          "ArrowUp",
          "ArrowDown",
          "PageUp",
          "PageDown",
          "Home",
          "End",
          " ",
          "Escape",
          "Tab",
        ].includes(event.key)
      )
        scroll.cancel();
    };
    element.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("wheel", outsideWheel, { passive: true });
    window.addEventListener("touchstart", scroll.cancel, { passive: true });
    window.addEventListener("pointerdown", scroll.cancel, { passive: true });
    window.addEventListener("keydown", keyboard);
    preference.addEventListener("change", scroll.cancel);
    return () => {
      scroll.cancel();
      controller.current = null;
      element.removeEventListener("wheel", wheel);
      window.removeEventListener("wheel", outsideWheel);
      window.removeEventListener("touchstart", scroll.cancel);
      window.removeEventListener("pointerdown", scroll.cancel);
      window.removeEventListener("keydown", keyboard);
      preference.removeEventListener("change", scroll.cancel);
    };
  }, [root, embedded, enabled]);

  return useCallback(
    (id: string) => {
      const element = root.current;
      const target = element?.querySelector<HTMLElement>(`#${id}`);
      if (!element || !target) return;
      const position = embedded ? element.scrollTop : window.scrollY;
      const top =
        target.getBoundingClientRect().top -
        (embedded ? element.getBoundingClientRect().top : 0) +
        position -
        12;
      if (controller.current) controller.current.to(top);
      else target.scrollIntoView({ behavior: "instant", block: "start" });
      target.focus({ preventScroll: true });
    },
    [root, embedded],
  );
}
