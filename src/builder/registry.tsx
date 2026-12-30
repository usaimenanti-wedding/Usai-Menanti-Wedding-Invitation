import type { ElementNode, ElementStyle, ElementType } from "./types";
import { INVITATION_FONT_CSS } from "./fonts";

export interface ElementDef {
  type: ElementType;
  label: string;
  category: "Basic" | "Media" | "Decor" | "Wedding" | "Layout";
  icon: string;
  retired?: boolean;
  defaultProps: () => Record<string, any>;
  defaultStyle: () => ElementStyle;
}

const baseStyle = (s: Partial<ElementStyle> = {}): ElementStyle => ({
  paddingY: 24,
  paddingX: 24,
  textAlign: "center",
  ...s,
});

export const ELEMENT_REGISTRY: Record<ElementType, ElementDef> = {
  "guest-name": {
    type: "guest-name", label: "Tamu Undangan", category: "Wedding", icon: "👤",
    defaultProps: () => ({ label: "YTH. BAPAK/IBU/SAUDARA/I :", placeholder: "Tamu Undangan" }),
    defaultStyle: () => baseStyle({ fontSize: 20, color: "var(--foreground)" }),
  },
  heading: {
    type: "heading", label: "Heading", category: "Basic", icon: "H",
    defaultProps: () => ({ text: "Judul Indah", tag: "h2" }),
    defaultStyle: () => baseStyle({ fontFamily: "display", fontSize: 48, fontWeight: 500, color: "#3b2a20" }),
  },
  paragraph: {
    type: "paragraph", label: "Paragraph", category: "Basic", icon: "¶",
    defaultProps: () => ({ text: "Bersama keluarga, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di hari bahagia kami." }),
    defaultStyle: () => baseStyle({ fontSize: 16, color: "#5b4a3e", lineHeight: 1.7 }),
  },
  button: {
    type: "button", label: "Button", category: "Basic", icon: "▭",
    defaultProps: () => ({ text: "Buka Undangan", url: "#", newTab: false }),
    defaultStyle: () => baseStyle({ background: "linear-gradient(135deg,#c9a55a,#d9b88a)", color: "#fff", borderRadius: 999 }),
  },
  divider: {
    type: "divider", label: "Divider", category: "Basic", icon: "—",
    defaultProps: () => ({}), defaultStyle: () => baseStyle({ paddingY: 16 }),
  },
  spacer: {
    type: "spacer", label: "Spacer", category: "Basic", icon: "↕",
    defaultProps: () => ({ height: 60 }), defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }),
  },
  image: {
    type: "image", label: "Image", category: "Media", icon: "🖼",
    defaultProps: () => ({
      src: "https://images.unsplash.com/photo-1519741497674-611481863552?w=1200",
      alt: "Wedding photo", width: 100,
    }),
    defaultStyle: () => baseStyle({ borderRadius: 24 }),
  },
  gallery: {
    type: "gallery", label: "Gallery", category: "Media", icon: "▦",
    defaultProps: () => ({
      images: [
        "https://images.unsplash.com/photo-1606800052052-a08af7148866?w=800",
        "https://images.unsplash.com/photo-1519741497674-611481863552?w=800",
        "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800",
        "https://images.unsplash.com/photo-1525258946800-98cfd641d0de?w=800",
      ],
      columns: 2,
    }),
    defaultStyle: () => baseStyle({}),
  },
  decoration: {
    type: "decoration", label: "Dekorasi PNG", category: "Decor", icon: "🌸",
    defaultProps: () => ({
      src: "",
      width: 220,
      offsetX: 0,
      offsetY: 0,
      rotate: 0,
      opacity: 1,
      flip: false,
      align: "center" as "left" | "center" | "right",
    }),
    defaultStyle: () => baseStyle({ paddingY: 8, paddingX: 8 }),
  },
  video: {
    type: "video", label: "Video", category: "Media", icon: "🎬",
    defaultProps: () => ({
      src: "",
      autoplay: false, loop: true, muted: true, controls: true,
      poster: "",
    }),
    defaultStyle: () => baseStyle({ borderRadius: 24 }),
  },
  "audio-bg": {
    type: "audio-bg", label: "Musik Background", category: "Media", icon: "🎵",
    defaultProps: () => ({
      src: "",
      title: "Background Music",
      autoplay: true, loop: true,
    }),
    defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }),
  },
  "hero-couple": {
    type: "hero-couple", label: "Hero Couple", category: "Wedding", icon: "💍",
    defaultProps: () => ({
      groom: "Arman", bride: "Sari", date: "12 Desember 2026",
      image: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1600",
      tagline: "The Wedding Of",
    }),
    defaultStyle: () => baseStyle({ paddingY: 80, color: "#fff" }),
  },
  "profil-mempelai": {
    type: "profil-mempelai", label: "Profil Mempelai", category: "Wedding", icon: "👫",
    defaultProps: () => ({
      groomName: "Arman Pratama", groomParents: "Putra dari Bpk. A & Ibu B",
      groomPhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600",
      brideName: "Sari Anggraini", brideParents: "Putri dari Bpk. C & Ibu D",
      bridePhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600",
    }),
    defaultStyle: () => baseStyle({ paddingY: 60 }),
  },
  countdown: {
    type: "countdown", label: "Countdown", category: "Wedding", icon: "⏳",
    defaultProps: () => ({ targetDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 60).toISOString() }),
    defaultStyle: () => baseStyle({ paddingY: 40 }),
  },
  "event-akad": {
    type: "event-akad", label: "Event Akad", category: "Wedding", icon: "🕌",
    defaultProps: () => ({
      title: "Akad Nikah", date: "Sabtu, 12 Desember 2026",
      time: "08.00 WIB", venue: "Masjid Al-Hikmah, Jakarta",
      mapsUrl: "https://maps.google.com",
    }),
    defaultStyle: () => baseStyle({ paddingY: 40 }),
  },
  "event-resepsi": {
    type: "event-resepsi", label: "Event Resepsi", category: "Wedding", icon: "🥂",
    defaultProps: () => ({
      title: "Resepsi", date: "Sabtu, 12 Desember 2026",
      time: "11.00 - selesai", venue: "Ballroom Grand Hyatt, Jakarta",
      mapsUrl: "https://maps.google.com",
    }),
    defaultStyle: () => baseStyle({ paddingY: 40 }),
  },
  "story-timeline": {
    type: "story-timeline", label: "Story Timeline", category: "Wedding", icon: "📖",
    defaultProps: () => ({
      items: [
        { date: "Maret 2022", title: "Pertama Bertemu", text: "Sebuah kebetulan yang manis." },
        { date: "September 2023", title: "Resmi Berpacaran", text: "Janji untuk saling menjaga." },
        { date: "Juni 2026", title: "Lamaran", text: "Sebuah komitmen suci." },
      ],
    }),
    defaultStyle: () => baseStyle({ paddingY: 60 }),
  },
  "wedding-gift": {
    type: "wedding-gift", label: "Wedding Gift", category: "Wedding", icon: "🎁",
    defaultProps: () => ({
      accounts: [
        { bank: "BCA", number: "1234567890", name: "Arman Pratama" },
        { bank: "Mandiri", number: "9876543210", name: "Sari Anggraini" },
      ],
    }),
    defaultStyle: () => baseStyle({ paddingY: 60 }),
  },
  rsvp: {
    type: "rsvp", label: "RSVP Form", category: "Wedding", icon: "✉",
    defaultProps: () => ({ title: "Konfirmasi Kehadiran" }),
    defaultStyle: () => baseStyle({ paddingY: 60 }),
  },
  guestbook: {
    type: "guestbook", label: "Guest Book", category: "Wedding", icon: "💌",
    defaultProps: () => ({ title: "Ucapan & Doa" }),
    defaultStyle: () => baseStyle({ paddingY: 60 }),
  },
  maps: {
    type: "maps", label: "Maps Lokasi", category: "Wedding", icon: "📍",
    defaultProps: () => ({
      embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31708.43!2d106.82!3d-6.20!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1",
    }),
    defaultStyle: () => baseStyle({ paddingY: 40 }),
  },
  "love-story": {
    type: "love-story", label: "Love Story", category: "Wedding", icon: "❤",
    defaultProps: () => ({ text: "Cinta yang sederhana, tumbuh dari doa dan kesabaran." }),
    defaultStyle: () => baseStyle({ paddingY: 60, fontFamily: "display", fontSize: 22, color: "#5b4a3e" }),
  },
  doa: {
    type: "doa", label: "Ucapan Doa", category: "Wedding", icon: "🤲",
    defaultProps: () => ({
      text: "\"Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan dari jenismu sendiri.\" — Ar-Rum: 21",
    }),
    defaultStyle: () => baseStyle({ paddingY: 60, fontFamily: "display", fontSize: 20, color: "#7a5a3a" }),
  },
  section: {
    type: "section", label: "Section", category: "Layout", icon: "▭",
    defaultProps: () => ({ children: "Section" }),
    defaultStyle: () => baseStyle({ paddingY: 60, background: "#faf6ef" }),
  },
  frame: {
    type: "frame", label: "Frame (Canvas)", category: "Layout", icon: "▣",
    defaultProps: () => ({
      fullpage: false,
      width: 390,
      height: 720,
      bgColor: "#f3ece1",
      bgImage: "",
      bgFit: "cover",
      overflow: "hidden",
      borderWidth: 0,
      borderColor: "#c9a55a",
      shadow: true,
    }),
    defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0, borderRadius: 28 }),
  },
  "template-pinvite": {
    type: "template-pinvite", label: "Bingkai Rasa", category: "Wedding", icon: "🌿",
    defaultProps: () => ({ data: {} }),
    defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }),
  },
  get "template-pinvite-diani"() { return this["template-ayu-dimas"]; },
  "template-ayu-dimas": {
    type: "template-ayu-dimas", label: "Cahaya Janji", category: "Wedding", icon: "🖤",
    defaultProps: () => ({ data: {} }),
    defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }),
  },
  "template-pinvite-islamic-modern": { retired: true,
    type: "template-pinvite-islamic-modern", label: "Islamic Modern", category: "Wedding", icon: "✦",
    defaultProps: () => ({ data: {} }),
    defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }),
  },
  "template-pinvite-minimal-modern": { retired: true,
    type: "template-pinvite-minimal-modern", label: "Minimal Modern", category: "Wedding", icon: "✦",
    defaultProps: () => ({ data: {} }),
    defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }),
  },
  "template-pinvite-jewel-tones": { retired: true,
    type: "template-pinvite-jewel-tones", label: "Jewel Tones", category: "Wedding", icon: "✦",
    defaultProps: () => ({ data: {} }),
    defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }),
  },
  "template-pinvite-joglo": { type: "template-pinvite-joglo", label: "Janji Joglo", category: "Wedding", icon: "✦", defaultProps: () => ({ data: {} }), defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }) },
  "template-pinvite-diani-putih": { retired: true, type: "template-pinvite-diani-putih", label: "Diani & Dimas Minimalis Putih", category: "Wedding", icon: "✦", defaultProps: () => ({ data: {} }), defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }) },
  "template-ivory-botanical": { retired: true, type: "template-ivory-botanical", label: "Ivory Botanical", category: "Wedding", icon: "✦", defaultProps: () => ({ data: {} }), defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }) },
  "template-premium-romance": { retired: true, type: "template-premium-romance", label: "Premium Romance", category: "Wedding", icon: "✦", defaultProps: () => ({ data: {} }), defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }) },
  "template-taman-cerita": { type: "template-taman-cerita", label: "Mekar Cerita", category: "Wedding", icon: "✦", defaultProps: () => ({ data: {} }), defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }) },
  "template-garden": { retired: true, type: "template-garden", label: "The Garden of Love", category: "Wedding", icon: "✦", defaultProps: () => ({ data: {} }), defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }) },
  "template-paspor-dua-hati": { retired: true, type: "template-paspor-dua-hati", label: "Paspor Dua Hati", category: "Wedding", icon: "✦", defaultProps: () => ({ data: {} }), defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }) },
  "template-surat-kabar-v16": { retired: true, type: "template-surat-kabar-v16", label: "Surat Kabar V16", category: "Wedding", icon: "✦", defaultProps: () => ({ data: {} }), defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }) },
  "template-warta-dua-hati": { retired: true, type: "template-warta-dua-hati", label: "Warta Dua Hati", category: "Wedding", icon: "✦", defaultProps: () => ({ data: {} }), defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }) },
  "template-sekar-pendopo": { type: "template-sekar-pendopo", label: "Sekar Pendopo", category: "Wedding", icon: "✦", defaultProps: () => ({ data: {} }), defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }) },
  "template-hening-antara": { type: "template-hening-antara", label: "Hening di Antara", category: "Wedding", icon: "✦", defaultProps: () => ({ data: {} }), defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }) },
  "template-sela": { type: "template-sela", label: "Sela Monokrom", category: "Wedding", icon: "✦", defaultProps: () => ({ data: {} }), defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }) },
  "template-satu-tim": { type: "template-satu-tim", label: "Janji Satu Tim", category: "Wedding", icon: "✦", defaultProps: () => ({ data: {} }), defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }) },
  "template-pinvite-adrian-clara": { type: "template-pinvite-adrian-clara", label: "Rona Ivory", category: "Wedding", icon: "✦", defaultProps: () => ({ data: {} }), defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }) },
  "template-pinvite-ultra-mewah": { type: "template-pinvite-ultra-mewah", label: "Laras Abadi", category: "Wedding", icon: "✦", defaultProps: () => ({ data: {} }), defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }) },
  "template-pinvite-lumen": { retired: true,
    type: "template-pinvite-lumen", label: "Lumen", category: "Wedding", icon: "✦",
    defaultProps: () => ({ data: {} }),
    defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }),
  },
  "template-pinvite-botanical": {
    type: "template-pinvite-botanical", label: "Rimbun Kasih", category: "Wedding", icon: "✦",
    defaultProps: () => ({ data: {} }),
    defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }),
  },
  "template-pinvite-cinematic": {
    type: "template-pinvite-cinematic", label: "Senja Sinema", category: "Wedding", icon: "✦",
    defaultProps: () => ({ data: {} }),
    defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }),
  },
  get "template-pinvite-heritage"() { return this["template-heritage"]; },
  "template-heritage": {
    type: "template-heritage", label: "Pusaka Cinta", category: "Wedding", icon: "✦",
    defaultProps: () => ({ data: {} }),
    defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }),
  },
  get "template-pinvite-islamic-luxury"() { return this["template-islamic-luxury"]; },
  "template-islamic-luxury": {
    type: "template-islamic-luxury", label: "Sakinah Melayu", category: "Wedding", icon: "✦",
    defaultProps: () => ({ data: {} }),
    defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }),
  },
  "template-pinvite-minimalis": {
    type: "template-pinvite-minimalis", label: "Ruang Berdua", category: "Wedding", icon: "🤍",
    defaultProps: () => ({ data: {} }),
    defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }),
  },
  "template-pinvite-diani-cinematic": { retired: true,
    type: "template-pinvite-diani-cinematic", label: "Template Diani Cinematic", category: "Wedding", icon: "🖤",
    defaultProps: () => ({ data: {} }),
    defaultStyle: () => baseStyle({ paddingY: 0, paddingX: 0 }),
  },
};

// Compatibility only: old stored nodes render with the new template definition.

export const ELEMENT_LIST: ElementDef[] = Object.values(ELEMENT_REGISTRY).filter((def, index, all) => !def.retired && all.findIndex(item => item.type === def.type) === index);

export function elementsByCategory() {
  const groups: Record<string, ElementDef[]> = {};
  for (const e of ELEMENT_LIST) {
    (groups[e.category] ||= []).push(e);
  }
  return groups;
}

export function styleToCss(s: ElementStyle): React.CSSProperties {
  const shadowMap: Record<string, string | undefined> = {
    none: undefined,
    soft: "0 12px 32px -20px color-mix(in oklab, var(--ink) 28%, transparent)",
    luxe: "0 26px 70px -34px color-mix(in oklab, var(--gold) 45%, transparent)",
    deep: "0 35px 90px -42px rgba(35, 24, 16, 0.45)",
  };
  return {
    fontFamily: s.fontFamily ? INVITATION_FONT_CSS[s.fontFamily] : undefined,
    fontSize: s.fontSize,
    fontWeight: s.fontWeight,
    color: s.color,
    textAlign: s.textAlign,
    lineHeight: s.lineHeight,
    letterSpacing: s.letterSpacing ? `${s.letterSpacing}px` : undefined,
    background: s.bgImage
      ? `url(${s.bgImage}) ${s.bgPosition || "center"}/${s.bgSize || "cover"} no-repeat, ${s.background ?? "transparent"}`
      : s.background,
    textTransform: s.textTransform && s.textTransform !== "none" ? s.textTransform : undefined,
    borderRadius: s.radiusCorners
      ? s.radiusCorners.map((n) => `${n}px`).join(" ")
      : s.borderRadius,

    border: s.borderWidth ? `${s.borderWidth}px solid ${s.borderColor || "var(--gold)"}` : undefined,
    opacity: s.opacity,
    boxShadow: s.shadow ? shadowMap[s.shadow] : undefined,
    paddingTop: s.paddingY,
    paddingBottom: s.paddingY,
    paddingLeft: s.paddingX,
    paddingRight: s.paddingX,
    marginTop: s.marginTop,
    marginBottom: s.marginBottom,
  };
}

export function animationProps(node: ElementNode) {
  const a = node.advanced.animation ?? "none";
  const dur = node.advanced.durationMs ? node.advanced.durationMs / 1000 : node.advanced.duration === "fast" ? 0.4 : node.advanced.duration === "slow" ? 1.2 : 0.7;
  const delay = (node.advanced.delay ?? 0) / 1000;
  const ease = [0.22, 1, 0.36, 1] as any;

  const loop: Record<string, any> = {
    float: { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: [0, -10, 0] }, transition: { duration: 4, delay, repeat: Infinity, ease: "easeInOut" } },
    sway:  { initial: { opacity: 0, rotate: 0 }, animate: { opacity: 1, rotate: [-2, 2, -2] }, transition: { duration: 5, delay, repeat: Infinity, ease: "easeInOut" } },
    pulse: { initial: { opacity: 0, scale: 1 }, animate: { opacity: 1, scale: [1, 1.04, 1] }, transition: { duration: 2.4, delay, repeat: Infinity, ease: "easeInOut" } },
    shake: { initial: { opacity: 0, x: 0 }, animate: { opacity: 1, x: [0, -4, 4, -3, 3, 0] }, transition: { duration: 0.9, delay, repeat: Infinity, repeatDelay: 2 } },
    wobble:{ initial: { opacity: 0, rotate: 0 }, animate: { opacity: 1, rotate: [-3, 3, -2, 2, 0] }, transition: { duration: 1.4, delay, repeat: Infinity, repeatDelay: 2.6, ease: "easeInOut" } },
    glow:  { initial: { opacity: 0, filter: "drop-shadow(0 0 0 rgba(201,165,90,0))" }, animate: { opacity: 1, filter: ["drop-shadow(0 0 0 rgba(201,165,90,0))","drop-shadow(0 0 22px rgba(201,165,90,0.55))","drop-shadow(0 0 0 rgba(201,165,90,0))"] }, transition: { duration: 3, delay, repeat: Infinity, ease: "easeInOut" } },
  };
  if (loop[a]) return loop[a];

  const map: Record<string, { initial: any; animate: any; transition?: any }> = {
    none: { initial: {}, animate: {} },
    "fade-up":     { initial: { opacity: 0, y: 30 },  animate: { opacity: 1, y: 0 } },
    "fade-down":   { initial: { opacity: 0, y: -30 }, animate: { opacity: 1, y: 0 } },
    "fade-left":   { initial: { opacity: 0, x: -30 }, animate: { opacity: 1, x: 0 } },
    "fade-right":  { initial: { opacity: 0, x: 30 },  animate: { opacity: 1, x: 0 } },
    "zoom-in":     { initial: { opacity: 0, scale: 0.9 }, animate: { opacity: 1, scale: 1 } },
    "zoom-out":    { initial: { opacity: 0, scale: 1.1 }, animate: { opacity: 1, scale: 1 } },
    "slide-up":    { initial: { opacity: 0, y: 80 },  animate: { opacity: 1, y: 0 } },
    "slide-down":  { initial: { opacity: 0, y: -80 }, animate: { opacity: 1, y: 0 } },
    "slide-left":  { initial: { opacity: 0, x: -80 }, animate: { opacity: 1, x: 0 } },
    "slide-right": { initial: { opacity: 0, x: 80 },  animate: { opacity: 1, x: 0 } },
    "blur-in":     { initial: { opacity: 0, filter: "blur(14px)" }, animate: { opacity: 1, filter: "blur(0px)" } },
    "rotate-in":   { initial: { opacity: 0, rotate: -12, scale: 0.9 }, animate: { opacity: 1, rotate: 0, scale: 1 } },
    "flip-x":      { initial: { opacity: 0, rotateX: 90 }, animate: { opacity: 1, rotateX: 0 } },
    "flip-y":      { initial: { opacity: 0, rotateY: 90 }, animate: { opacity: 1, rotateY: 0 } },
    "reveal-left": { initial: { opacity: 0, clipPath: "inset(0 100% 0 0)" }, animate: { opacity: 1, clipPath: "inset(0 0% 0 0)" } },
    "reveal-right":{ initial: { opacity: 0, clipPath: "inset(0 0 0 100%)" }, animate: { opacity: 1, clipPath: "inset(0 0 0 0%)" } },
    "typewriter":  { initial: { opacity: 0, clipPath: "inset(0 100% 0 0)" }, animate: { opacity: 1, clipPath: "inset(0 0 0 0)" }, transition: { duration: Math.max(dur, 1.2), delay, ease: "linear" } },
    "bounce-in":   { initial: { opacity: 0, scale: 0.6, y: -20 }, animate: { opacity: 1, scale: 1, y: 0 }, transition: { type: "spring", stiffness: 380, damping: 12, delay } },
    "elastic-in":  { initial: { opacity: 0, scale: 0.4 }, animate: { opacity: 1, scale: 1 }, transition: { type: "spring", stiffness: 220, damping: 8, delay } },
  };
  const m = map[a] || map.none;
  const EASE_MAP: Record<string, any> = {
    linear: "linear",
    ease: "easeInOut",
    "ease-in": "easeIn",
    "ease-out": "easeOut",
    "ease-in-out": "easeInOut",
    spring: [0.16, 1, 0.3, 1],
  };
  const easeChoice = node.advanced.easing ? EASE_MAP[node.advanced.easing] ?? ease : ease;
  return { ...m, transition: m.transition ?? { duration: dur, delay, ease: easeChoice } };
}

/** Total animation duration in ms for a node (freeform, no presets required). */
export function animDurationMs(node: ElementNode): number {
  return (
    node.advanced.durationMs ??
    (node.advanced.duration === "fast" ? 400 : node.advanced.duration === "slow" ? 1200 : 700)
  );
}

export function animDelayMs(node: ElementNode): number {
  return node.advanced.delay ?? 0;
}

const EASINGS: Record<string, (t: number) => number> = {
  linear: (t) => t,
  ease: (t) => t * t * (3 - 2 * t),
  "ease-in": (t) => t * t,
  "ease-out": (t) => 1 - (1 - t) * (1 - t),
  "ease-in-out": (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  spring: (t) => 1 - Math.pow(2, -10 * t) * Math.cos((t - 0.075) * (2 * Math.PI) / 0.3),
};

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/**
 * Freeze-frame style for a node at timeline position `timeMs`.
 * Used by the timeline playhead so the canvas shows the exact animation state.
 */
export function animStyleAt(node: ElementNode, timeMs: number): React.CSSProperties {
  const anim = animationProps(node);
  const from = anim.initial || {};
  const to = Array.isArray(anim.animate) ? anim.animate : anim.animate || {};
  const delay = animDelayMs(node);
  const dur = Math.max(1, animDurationMs(node));
  const raw = Math.min(1, Math.max(0, (timeMs - delay) / dur));
  const easeFn = EASINGS[node.advanced.easing || "ease-out"] || EASINGS["ease-out"];
  const p = easeFn(raw);

  const num = (k: string, fallback: number) => {
    const f = (from as any)[k];
    const t = (to as any)[k];
    const tv = Array.isArray(t) ? t[t.length - 1] : t;
    if (f === undefined && tv === undefined) return undefined;
    return lerp(typeof f === "number" ? f : fallback, typeof tv === "number" ? tv : fallback, p);
  };

  const x = num("x", 0);
  const y = num("y", 0);
  const scale = num("scale", 1);
  const rotate = num("rotate", 0);
  const rotateX = num("rotateX", 0);
  const rotateY = num("rotateY", 0);
  const opacity = num("opacity", 1);

  const transforms: string[] = [];
  if (x !== undefined) transforms.push(`translateX(${x}px)`);
  if (y !== undefined) transforms.push(`translateY(${y}px)`);
  if (scale !== undefined) transforms.push(`scale(${scale})`);
  if (rotate !== undefined) transforms.push(`rotate(${rotate}deg)`);
  if (rotateX !== undefined) transforms.push(`rotateX(${rotateX}deg)`);
  if (rotateY !== undefined) transforms.push(`rotateY(${rotateY}deg)`);

  const fromBlur = typeof (from as any).filter === "string" && (from as any).filter.includes("blur");
  const style: React.CSSProperties = {
    opacity: opacity ?? 1,
    transform: transforms.length ? transforms.join(" ") : undefined,
  };
  if (fromBlur) style.filter = `blur(${lerp(14, 0, p)}px)`;

  const fromClip = (from as any).clipPath as string | undefined;
  if (fromClip) {
    const pct = (1 - p) * 100;
    style.clipPath = fromClip.includes("0 100% 0 0")
      ? `inset(0 ${pct}% 0 0)`
      : `inset(0 0 0 ${pct}%)`;
  }
  return style;
}
