import type { InvitationFont } from "./fonts";

export type ElementType =
  | "heading"
  | "paragraph"
  | "guest-name"
  | "button"
  | "divider"
  | "spacer"
  | "image"
  | "gallery"
  | "decoration"
  | "video"
  | "audio-bg"
  | "hero-couple"
  | "profil-mempelai"
  | "countdown"
  | "event-akad"
  | "event-resepsi"
  | "story-timeline"
  | "wedding-gift"
  | "rsvp"
  | "guestbook"
  | "maps"
  | "love-story"
  | "doa"
  | "section"
  | "frame"
  | "template-pinvite"
  | "template-ayu-dimas"
  | "template-pinvite-diani" // Legacy saved invitation type.
  | "template-pinvite-diani-cinematic"
  | "template-pinvite-minimalis"
  | "template-pinvite-islamic-modern"
  | "template-pinvite-minimal-modern"
  | "template-pinvite-jewel-tones"
  | "template-pinvite-joglo"
  | "template-pinvite-diani-putih"
  | "template-ivory-botanical"
  | "template-premium-romance"
  | "template-taman-cerita"
  | "template-garden"
  | "template-paspor-dua-hati"
  | "template-surat-kabar-v16"
  | "template-warta-dua-hati"
  | "template-sekar-pendopo"
  | "template-hening-antara"
  | "template-sela"
  | "template-satu-tim"
  | "template-pinvite-adrian-clara"
  | "template-pinvite-ultra-mewah"
  | "template-pinvite-lumen"
  | "template-pinvite-botanical"
  | "template-pinvite-cinematic"
  | "template-heritage"
  | "template-pinvite-heritage" // Legacy saved invitation type.
  | "template-islamic-luxury"
  | "template-pinvite-islamic-luxury"; // Legacy stored node.

export type DeviceMode = "desktop" | "tablet" | "mobile";

export type AnimationType =
  | "none"
  | "fade-up" | "fade-down" | "fade-left" | "fade-right"
  | "zoom-in" | "zoom-out"
  | "slide-up" | "slide-down" | "slide-left" | "slide-right"
  | "blur-in"
  | "rotate-in"
  | "flip-x" | "flip-y"
  | "bounce-in" | "elastic-in"
  | "reveal-left" | "reveal-right"
  | "typewriter"
  | "float" | "sway" | "pulse" | "shake" | "wobble" | "glow";

export interface ElementStyle {
  fontFamily?: InvitationFont;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  textAlign?: "left" | "center" | "right";
  lineHeight?: number;
  letterSpacing?: number;
  textTransform?: "none" | "uppercase" | "lowercase" | "capitalize";
  background?: string;
  bgImage?: string;
  bgSize?: "cover" | "contain" | "auto" | "100% 100%";
  bgPosition?: string;
  borderRadius?: number;
  /** Optional per-corner radius override (tl, tr, br, bl). */
  radiusCorners?: [number, number, number, number];
  borderWidth?: number;
  borderColor?: string;
  opacity?: number;
  shadow?: "none" | "soft" | "luxe" | "deep";
  paddingY?: number;
  paddingX?: number;
  marginTop?: number;
  marginBottom?: number;
}

export interface ElementAdvanced {
  animation?: AnimationType;
  duration?: "fast" | "normal" | "slow";
  durationMs?: number;
  delay?: number;
  /** Easing curve name for entrance animations. */
  easing?: "linear" | "ease" | "ease-in" | "ease-out" | "ease-in-out" | "spring";
  replayKey?: number;
  hideDesktop?: boolean;
  hideTablet?: boolean;
  hideMobile?: boolean;
  customClass?: string;
}

// Free positioning of a node inside a `frame` (free-layout) container.
export interface FreePos {
  x: number;       // px from frame top-left
  y: number;
  w: number;       // px width
  h: number;       // px height (use "auto" by setting h=0)
  rotate?: number; // deg
  scale?: number;  // visual multiplier (1 = 100%)
  z?: number;      // stack order
}

export interface CanvasDoc {
  width: number;
  height: number;
  background?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  overflow?: "hidden" | "visible";
}

export interface ElementNode {
  id: string;
  type: ElementType;
  props: Record<string, any>;
  style: ElementStyle;
  advanced: ElementAdvanced;
  /** Only meaningful for `frame` — children laid out freely (absolute). */
  children?: ElementNode[];
  /** Present when this node is inside a `frame` parent, OR at top-level (base = desktop). */
  pos?: FreePos;
  /** Per-device overrides for pos. `pos` is the base (desktop). */
  posByDevice?: Partial<Record<DeviceMode, Partial<FreePos>>>;
  /** Per-device element visibility overrides (e.g. hide on mobile only). */
  hiddenByDevice?: Partial<Record<DeviceMode, boolean>>;
  /** Per-device style overrides (font size, padding, radius, etc.). */
  styleByDevice?: Partial<Record<DeviceMode, Partial<ElementStyle>>>;
  /** Which page/section this top-level element belongs to. */
  sectionId?: string;
  /** Locked elements can't be moved/resized on canvas. */
  locked?: boolean;
}

/** A real page inside one invitation (Cover, Invitation content, extra pages…). */
export interface SectionDoc {
  id: string;
  name: string;
  kind: "cover" | "content" | "custom";
  /** Optional per-page canvas override (falls back to page canvas). */
  canvas?: Partial<CanvasDoc>;
}

export interface PageDoc {
  id: string;
  slug: string;
  title: string;
  templateId?: string;
  /** Design canvas settings (base = desktop). */
  canvas?: CanvasDoc;
  /** Per-device canvas overrides. */
  canvasByDevice?: Partial<Record<DeviceMode, Partial<CanvasDoc>>>;
  /** Page system: Cover + Invitation (+ custom pages). */
  sections?: SectionDoc[];
  elements: ElementNode[];
  published: boolean;
  updatedAt: number;
}



/** Pinvite components include their own cover and invitation layout. */
export function isPinviteTemplate(type: ElementType | undefined): boolean {
  return type === "template-sekar-pendopo" || type === "template-hening-antara" || type === "template-taman-cerita" || type === "template-premium-romance" || type === "template-ivory-botanical" || type === "template-garden" || type === "template-sela" || type === "template-satu-tim" || type === "template-paspor-dua-hati" || type === "template-surat-kabar-v16" || type === "template-warta-dua-hati" || type === "template-islamic-luxury" || type === "template-ayu-dimas" || type === "template-heritage" || type === "template-pinvite" || !!type?.startsWith("template-pinvite-");
}
