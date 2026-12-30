import { isPinviteTemplate } from "@/builder/types";
import { withoutGeneratedPinviteOpener } from "@/lib/kb/guestCover";
import { loadServerWorkspace, pushWorkspace, registerWorkspacePage } from "@/lib/kb/workspaceSync";
import { create } from "zustand";
import { get as idbGet, set as idbSet } from "idb-keyval";
import { nanoid } from "nanoid";
import type {
  CanvasDoc,
  DeviceMode,
  ElementNode,
  ElementStyle,
  FreePos,
  PageDoc,
  SectionDoc,
} from "./types";
import { ELEMENT_REGISTRY } from "./registry";

/** Merge per-device pos override into base. Device 'desktop' returns base. */
export function effectivePos(node: ElementNode, device: DeviceMode): FreePos {
  const base = node.pos || { x: 0, y: 0, w: 240, h: 0, z: 1 };
  if (device === "desktop") return base;
  const tablet = node.posByDevice?.tablet;
  const mobile = device === "mobile" ? node.posByDevice?.mobile : undefined;
  return { ...base, ...(tablet || {}), ...(mobile || {}) };
}

/** Merge per-device style override into base. */
export function effectiveStyle(node: ElementNode, device: DeviceMode): ElementStyle {
  const base = node.style || {};
  if (device === "desktop") return base;
  const tablet = node.styleByDevice?.tablet;
  const mobile = device === "mobile" ? node.styleByDevice?.mobile : undefined;
  return { ...base, ...(tablet || {}), ...(mobile || {}) };
}

/** Merge per-device canvas override into base. */
export function effectiveCanvas(page: PageDoc | undefined | null, device: DeviceMode): CanvasDoc {
  const base = { ...DEFAULT_CANVAS, ...(page?.canvas || {}) };
  if (device === "desktop") return base;
  const tablet = page?.canvasByDevice?.tablet;
  const mobile = device === "mobile" ? page?.canvasByDevice?.mobile : undefined;
  return { ...base, ...(tablet || {}), ...(mobile || {}) };
}

const LS_KEY = "kb_pages_v1";

function loadPages(): PageDoc[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as PageDoc[]) : [];
  } catch {
    return [];
  }
}

/** Persist to IndexedDB (no size limit for music/video uploads) + localStorage when it fits. */
function persist(pages: PageDoc[]) {
  if (typeof window === "undefined") return;
  void pushWorkspace(pages).catch(() => {});
  idbSet(LS_KEY, pages).catch((e) => console.error("Gagal menyimpan ke IndexedDB", e));
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(pages));
  } catch {
    // Too large for localStorage (e.g. uploaded MP3) — IndexedDB copy is the source of truth.
    try {
      localStorage.removeItem(LS_KEY);
    } catch {
      /* ignore */
    }
  }
}

async function loadPagesAsync(): Promise<PageDoc[]> {
  if (typeof window === "undefined") return [];
  try {
    const v = await idbGet(LS_KEY);
    if (Array.isArray(v) && v.length) return v as PageDoc[];
  } catch {
    /* fall back */
  }
  return loadPages();
}

// --- nested traversal helpers ---
interface FoundCtx {
  node: ElementNode;
  parent: ElementNode | null; // null = top-level
  index: number;
  list: ElementNode[]; // array containing node
}
function findNode(
  elements: ElementNode[],
  id: string,
  parent: ElementNode | null = null,
): FoundCtx | null {
  for (let i = 0; i < elements.length; i++) {
    const n = elements[i];
    if (n.id === id) return { node: n, parent, index: i, list: elements };
    if (n.children?.length) {
      const f = findNode(n.children, id, n);
      if (f) return f;
    }
  }
  return null;
}
function mapTree(
  elements: ElementNode[],
  id: string,
  fn: (n: ElementNode) => ElementNode,
): ElementNode[] {
  return elements.map((e) => {
    if (e.id === id) return fn(e);
    if (e.children?.length) return { ...e, children: mapTree(e.children, id, fn) };
    return e;
  });
}
function removeFromTree(elements: ElementNode[], id: string): ElementNode[] {
  const out: ElementNode[] = [];
  for (const e of elements) {
    if (e.id === id) continue;
    if (e.children?.length) out.push({ ...e, children: removeFromTree(e.children, id) });
    else out.push(e);
  }
  return out;
}

const DEFAULT_CANVAS: CanvasDoc = {
  width: 390,
  height: 844,
  background: "#ffffff",
  borderColor: "rgba(201,165,90,0.35)",
  borderWidth: 1,
  borderRadius: 0,
  overflow: "hidden",
};

interface CanvasView {
  zoom: number; // 1 = 100%
  panX: number;
  panY: number;
  showGrid: boolean;
  snap: boolean;
  gridSize: number;
  freeMode: boolean; // kept for backward compatibility; editor is always free-canvas now
  canvasW: number; // fallback canvas width (design px)
  canvasH: number; // fallback canvas height
}

export interface TimelinePreview {
  /** Current playhead time in ms. */
  time: number;
  /** When true the canvas renders the frozen animation state at `time`. */
  scrubbing: boolean;
  playing: boolean;
  snap: boolean;
  snapMs: number;
}

interface BuilderState {
  pages: PageDoc[];
  hydrated: boolean;
  currentId: string | null;
  currentSectionId: string | null;
  selectedId: string | null;
  selectedIds: string[]; // multi-selection (includes selectedId)
  clipboard: ElementNode[] | null; // copy/paste buffer
  view: CanvasView;
  device: DeviceMode;
  preview: TimelinePreview;
  saveStatus: "idle" | "saving" | "saved";
  history: PageDoc[][];
  future: PageDoc[][];

  hydrate: () => Promise<void>;
  setDevice: (d: DeviceMode) => void;
  setCurrent: (id: string | null) => void;
  setSection: (sectionId: string) => void;
  addSection: (name?: string) => void;
  renameSection: (sectionId: string, name: string) => void;
  deleteSection: (sectionId: string) => void;
  moveElementToSection: (id: string, sectionId: string) => void;
  setPreview: (patch: Partial<TimelinePreview>) => void;
  toggleLock: (id: string) => void;
  select: (id: string | null, opts?: { additive?: boolean }) => void;
  /** Replace (or extend) the multi-selection with a list of ids — used by marquee selection. */
  selectMany: (ids: string[], additive?: boolean) => void;
  setView: (patch: Partial<CanvasView>) => void;
  zoomBy: (delta: number, focus?: { x: number; y: number }) => void;
  resetView: () => void;

  copySelection: () => void;
  paste: () => void;
  bringForward: (id: string) => void;
  sendBackward: (id: string) => void;
  setFreeMode: (on: boolean) => void;

  createPage: (title: string, templateElements?: ElementNode[], templateId?: string) => PageDoc;
  deletePage: (id: string) => void;
  updatePageMeta: (id: string, patch: Partial<PageDoc>) => void;
  updateCanvas: (patch: Partial<CanvasDoc>) => void;
  togglePublish: (id: string) => void;

  /** Add at top-level (parentId omitted) or as child of a frame. */
  addElement: (
    type: ElementNode["type"],
    index?: number,
    propsOverride?: Record<string, any>,
    parentId?: string | null,
    pos?: Partial<FreePos>,
  ) => string | undefined;

  updateElement: (id: string, patch: Partial<ElementNode>) => void;
  updateProps: (id: string, patch: Record<string, any>) => void;
  updateStyle: (id: string, patch: Partial<ElementNode["style"]>) => void;
  updateAdvanced: (id: string, patch: Partial<ElementNode["advanced"]>) => void;
  replayAnimation: (id?: string) => void;
  replayAll: () => void;
  autoSequence: (stepMs?: number) => void;
  updatePos: (id: string, patch: Partial<FreePos>) => void;
  /** Toggle current-device visibility for an element. */
  toggleDeviceVisibility: (id: string) => void;
  /** Auto-generate tablet + mobile layouts by proportionally scaling from desktop. */
  autoResponsive: () => void;
  /** Reset per-device overrides for the current device (revert to desktop base). */
  resetDeviceOverrides: () => void;
  /** Force an immediate save (bypass debounce) — used by the Save button. */
  saveNow: () => void;

  moveElement: (from: number, to: number) => void;
  duplicateElement: (id: string) => void;
  deleteElement: (id: string) => void;

  undo: () => void;
  redo: () => void;
  pushHistory: () => void;
  save: () => void;
}

function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 50) || nanoid(6)
  );
}

function defaultPosForType(type: ElementNode["type"]): FreePos {
  switch (type) {
    case "frame":
      return { x: 0, y: 0, w: 390, h: 844, z: 1 };
    case "template-pinvite":
    case "template-pinvite-diani":
    case "template-ayu-dimas":
    case "template-pinvite-islamic-modern":
    case "template-pinvite-minimal-modern":
    case "template-pinvite-jewel-tones":
    case "template-pinvite-joglo":
    case "template-pinvite-diani-putih":
    case "template-ivory-botanical":
    case "template-premium-romance":
    case "template-taman-cerita":
    case "template-garden":
    case "template-paspor-dua-hati":
    case "template-surat-kabar-v16":
    case "template-warta-dua-hati":
    case "template-sekar-pendopo":
    case "template-hening-antara":
    case "template-sela":
    case "template-satu-tim":
    case "template-pinvite-adrian-clara":
    case "template-pinvite-ultra-mewah":
    case "template-pinvite-lumen":
    case "template-pinvite-botanical":
    case "template-pinvite-cinematic":
    case "template-pinvite-heritage":
    case "template-heritage":
    case "template-pinvite-islamic-luxury":
    case "template-islamic-luxury":
    case "template-pinvite-minimalis":
    case "template-pinvite-diani-cinematic":
      return { x: 0, y: 0, w: 390, h: 844, z: 1 };
    case "decoration":
      return { x: 40, y: 40, w: 160, h: 0, rotate: 0, z: 5 };
    case "image":
      return { x: 30, y: 30, w: 240, h: 240, z: 1 };
    case "video":
      return { x: 20, y: 60, w: 320, h: 200, z: 1 };
    case "heading":
      return { x: 30, y: 60, w: 300, h: 0, z: 4 };
    case "paragraph":
      return { x: 30, y: 140, w: 300, h: 0, z: 4 };
    case "button":
      return { x: 60, y: 220, w: 200, h: 48, z: 4 };
    case "countdown":
      return { x: 20, y: 280, w: 340, h: 120, z: 4 };
    default:
      return { x: 30, y: 80, w: 320, h: 0, z: 2 };
  }
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;

const DEFAULT_VIEW: CanvasView = {
  zoom: 1,
  panX: 40,
  panY: 28,
  showGrid: true,
  snap: true,
  gridSize: 8,
  freeMode: true,
  canvasW: DEFAULT_CANVAS.width,
  canvasH: DEFAULT_CANVAS.height,
};

function canvasForPage(page?: PageDoc | null): CanvasDoc {
  return { ...DEFAULT_CANVAS, ...(page?.canvas || {}) };
}

function estimatedHeight(el: ElementNode) {
  if (el.pos?.h) return el.pos.h;
  if (el.type === "frame") return el.props.fullpage ? 844 : Number(el.props.height || 720);
  if (
    isPinviteTemplate(el.type)
  )
    return 844;
  if (el.type === "hero-couple") return 680;
  if (
    [
      "gallery",
      "profil-mempelai",
      "story-timeline",
      "wedding-gift",
      "rsvp",
      "guestbook",
      "maps",
    ].includes(el.type)
  )
    return 360;
  if (["event-akad", "event-resepsi", "countdown"].includes(el.type)) return 220;
  if (el.type === "image") return 280;
  return 110;
}

function posForElement(el: ElementNode, y: number, canvas: CanvasDoc): FreePos {
  const dp = defaultPosForType(el.type);
  if (el.type === "frame") {
    const w = el.props.fullpage ? canvas.width : Number(el.props.width || dp.w);
    const h = el.props.fullpage ? canvas.height : Number(el.props.height || dp.h || 720);
    return { x: Math.max(0, Math.round((canvas.width - w) / 2)), y, w, h, z: dp.z ?? 1, rotate: 0 };
  }
  if (
    isPinviteTemplate(el.type)
  )
    return { x: 0, y, w: canvas.width, h: canvas.height, z: 1, rotate: 0 };
  const w = Math.min(Math.max(dp.w, canvas.width - 56), canvas.width);
  return { ...dp, x: Math.max(0, Math.round((canvas.width - w) / 2)), y, w };
}

export const DEFAULT_SECTIONS = (): SectionDoc[] => [
  { id: "cover", name: "Cover", kind: "cover" },
  { id: "invitation", name: "Invitation", kind: "content" },
];

/** Guarantee every page has a Cover + Invitation page system and elements are assigned. */
/**
 * Migrate a legacy single-scroll page into the Cover / Invitation page system.
 * Split point = the first "buka undangan"-style button; everything from the
 * element after it onwards becomes the Invitation page, shifted to the top.
 */
export function ensureSections(page: PageDoc): PageDoc {
  page = withoutGeneratedPinviteOpener(page);
  const hadSections = !!page.sections?.length;
  const sections = hadSections ? page.sections! : DEFAULT_SECTIONS();
  const ids = new Set(sections.map((s) => s.id));
  const fallback = sections[0].id;

  if (hadSections) {
    let changed = false;
    const elements = page.elements.map((el) => {
      if (el.sectionId && ids.has(el.sectionId)) return el;
      changed = true;
      return { ...el, sectionId: fallback };
    });
    return changed ? { ...page, sections, elements } : page;
  }

  const coverId = sections[0].id;
  const contentId = sections[1]?.id || coverId;
  let splitIdx = page.elements.findIndex(
    (el) => el.type === "button" && /buka|undangan|open/i.test(String(el.props?.text || "")),
  );
  if (splitIdx < 0) {
    // No explicit "buka undangan" button: the hero block becomes the cover.
    const heroIdx = page.elements.findIndex((el) => el.type === "hero-couple");
    splitIdx = heroIdx >= 0 ? heroIdx : 0;
  }
  const elements: ElementNode[] = page.elements.map((el, i) => ({
    ...el,
    sectionId: splitIdx >= 0 && i > splitIdx ? contentId : coverId,
  }));

  // Re-anchor each page's elements to the top of the canvas.
  for (const sid of [coverId, contentId]) {
    const group = elements.filter((el) => el.sectionId === sid && el.pos);
    if (!group.length) continue;
    const minY = Math.min(...group.map((el) => el.pos!.y));
    const shift = minY - 40;
    if (Math.abs(shift) < 1) continue;
    for (const el of group) el.pos = { ...el.pos!, y: el.pos!.y - shift };
  }

  return { ...page, sections, elements };
}

function normalizePageForFreeCanvas(page: PageDoc): PageDoc {
  const canvas = canvasForPage(page);
  let y = 32;
  let changed = !page.canvas;
  const elements = page.elements.map((el) => {
    if (el.pos) return el;
    changed = true;
    const pos = posForElement(el, y, canvas);
    y += Math.max(estimatedHeight(el), pos.h || 0) + 28;
    return { ...el, pos };
  });
  const bottom = Math.max(
    canvas.height,
    ...elements.map((el) => (el.pos?.y || 0) + (el.pos?.h || estimatedHeight(el)) + 48),
  );
  const nextCanvas = bottom > canvas.height ? { ...canvas, height: Math.ceil(bottom) } : canvas;
  const out =
    changed || nextCanvas !== page.canvas ? { ...page, canvas: nextCanvas, elements } : page;
  return ensureSections(out);
}

export const useBuilder = create<BuilderState>((set, get) => ({
  pages: [],
  hydrated: false,
  currentId: null,
  currentSectionId: null,
  selectedId: null,
  selectedIds: [],
  clipboard: null,
  view: { ...DEFAULT_VIEW },
  device: "desktop",
  preview: { time: 0, scrubbing: false, playing: false, snap: false, snapMs: 50 },
  saveStatus: "idle",
  history: [],
  future: [],

  hydrate: async () => {
    let pages = (await loadPagesAsync()).map(normalizePageForFreeCanvas);
    if (typeof window !== "undefined" && window.location.pathname.startsWith("/admin")) {
      const remote = await loadServerWorkspace();
      if (remote) {
        await idbSet("kb_workspace_local_backup_v1", pages);
        pages = [
          ...remote.map(normalizePageForFreeCanvas),
          ...pages.filter((p) => !remote.some((r) => r.id === p.id)),
        ];
      }
    }
    const current = pages.find((p) => p.id === get().currentId);
    set({
      pages,
      hydrated: true,
      view: { ...get().view, freeMode: true },
      currentSectionId: get().currentSectionId || current?.sections?.[0]?.id || "cover",
    });
    // Keep local-only pages recoverable; they are uploaded only by explicit import.
    persist(pages);
  },
  setDevice: (device) => set({ device }),
  setCurrent: (currentId) => {
    const page = get().pages.find((p) => p.id === currentId);
    set({
      currentId,
      selectedId: null,
      selectedIds: [],
      currentSectionId: page?.sections?.[0]?.id || "cover",
    });
  },
  setSection: (currentSectionId) => set({ currentSectionId, selectedId: null, selectedIds: [] }),
  addSection: (name) => {
    const { currentId, pages } = get();
    if (!currentId) return;
    get().pushHistory();
    const id = nanoid(6);
    const newPages = pages.map((p) => {
      if (p.id !== currentId) return p;
      const sections = [...(p.sections || DEFAULT_SECTIONS())];
      sections.push({ id, name: name || `Page ${sections.length + 1}`, kind: "custom" });
      return { ...p, sections, updatedAt: Date.now() };
    });
    set({ pages: newPages, currentSectionId: id, selectedId: null, selectedIds: [] });
    get().save();
  },
  renameSection: (sectionId, name) => {
    const { currentId, pages } = get();
    const newPages = pages.map((p) =>
      p.id !== currentId
        ? p
        : {
            ...p,
            sections: (p.sections || DEFAULT_SECTIONS()).map((s) =>
              s.id === sectionId ? { ...s, name } : s,
            ),
            updatedAt: Date.now(),
          },
    );
    set({ pages: newPages });
    get().save();
  },
  deleteSection: (sectionId) => {
    const { currentId, pages } = get();
    const page = pages.find((p) => p.id === currentId);
    if (!page) return;
    const sections = page.sections || DEFAULT_SECTIONS();
    if (sections.length <= 1) return;
    get().pushHistory();
    const nextSections = sections.filter((s) => s.id !== sectionId);
    const newPages = pages.map((p) =>
      p.id !== currentId
        ? p
        : {
            ...p,
            sections: nextSections,
            elements: p.elements.filter((el) => el.sectionId !== sectionId),
            updatedAt: Date.now(),
          },
    );
    set({
      pages: newPages,
      currentSectionId: nextSections[0].id,
      selectedId: null,
      selectedIds: [],
    });
    get().save();
  },
  moveElementToSection: (id, sectionId) => {
    get().pushHistory();
    get().updateElement(id, { sectionId });
    set({ currentSectionId: sectionId });
  },
  setPreview: (patch) => set({ preview: { ...get().preview, ...patch } }),
  toggleLock: (id) => {
    const page = get().pages.find((p) => p.id === get().currentId);
    const f = page && findNode(page.elements, id);
    if (!f) return;
    get().updateElement(id, { locked: !f.node.locked });
  },

  select: (selectedId, opts) => {
    if (!selectedId) return set({ selectedId: null, selectedIds: [] });
    if (opts?.additive) {
      const cur = get().selectedIds;
      const has = cur.includes(selectedId);
      const next = has ? cur.filter((i) => i !== selectedId) : [...cur, selectedId];
      set({ selectedIds: next, selectedId: next[next.length - 1] || null });
    } else {
      set({ selectedId, selectedIds: [selectedId] });
    }
  },
  selectMany: (ids, additive) => {
    const base = additive ? get().selectedIds : [];
    const next = Array.from(new Set([...base, ...ids]));
    set({ selectedIds: next, selectedId: next[next.length - 1] || null });
  },
  setView: (patch) => set({ view: { ...get().view, ...patch } }),
  zoomBy: (delta, focus) => {
    const v = get().view;
    const next = Math.min(4, Math.max(0.2, +(v.zoom + delta).toFixed(2)));
    if (focus) {
      // keep focus point stable while zooming
      const scale = next / v.zoom;
      const panX = focus.x - (focus.x - v.panX) * scale;
      const panY = focus.y - (focus.y - v.panY) * scale;
      set({ view: { ...v, zoom: next, panX, panY } });
    } else {
      set({ view: { ...v, zoom: next } });
    }
  },
  resetView: () => set({ view: { ...DEFAULT_VIEW } }),

  copySelection: () => {
    const { pages, currentId, selectedIds } = get();
    const page = pages.find((p) => p.id === currentId);
    if (!page || !selectedIds.length) return;
    const nodes: ElementNode[] = [];
    for (const id of selectedIds) {
      const f = findNode(page.elements, id);
      if (f) nodes.push(JSON.parse(JSON.stringify(f.node)));
    }
    if (nodes.length) set({ clipboard: nodes });
  },
  paste: () => {
    const { clipboard } = get();
    if (!clipboard?.length) return;
    get().pushHistory();
    const newIds: string[] = [];
    for (const n of clipboard) {
      const copy: ElementNode = { ...JSON.parse(JSON.stringify(n)), id: nanoid(8) };
      if (copy.pos) copy.pos = { ...copy.pos, x: copy.pos.x + 24, y: copy.pos.y + 24 };
      const id = get().addElement(copy.type, undefined, copy.props);
      if (id) {
        // apply style/advanced/pos/children after add
        get().updateElement(id, {
          style: copy.style,
          advanced: copy.advanced,
          pos: copy.pos,
          children: copy.children,
        });
        newIds.push(id);
      }
    }
    if (newIds.length) set({ selectedIds: newIds, selectedId: newIds[newIds.length - 1] });
  },
  bringForward: (id) => {
    const page = get().pages.find((p) => p.id === get().currentId);
    const f = page && findNode(page.elements, id);
    if (!f) return;
    if (f.parent) {
      const cur = f.node.pos?.z ?? 1;
      get().updatePos(id, { z: cur + 1 });
    } else if (f.index < f.list.length - 1) {
      get().moveElement(f.index, f.index + 1);
    }
  },
  sendBackward: (id) => {
    const page = get().pages.find((p) => p.id === get().currentId);
    const f = page && findNode(page.elements, id);
    if (!f) return;
    if (f.parent) {
      const cur = f.node.pos?.z ?? 1;
      get().updatePos(id, { z: Math.max(0, cur - 1) });
    } else if (f.index > 0) {
      get().moveElement(f.index, f.index - 1);
    }
  },

  setFreeMode: (on) => {
    const { pages, currentId, view } = get();
    if (on && currentId) {
      // migrate: assign default pos to any top-level element missing one
      let y = 40;
      const newPages = pages.map((p) => {
        if (p.id !== currentId) return p;
        const els = p.elements.map((el) => {
          if (el.pos) return el;
          const dp = defaultPosForType(el.type);
          const withPos = { ...el, pos: { ...dp, x: 60, y, w: Math.max(dp.w, 480) } };
          y += 220;
          return withPos;
        });
        return { ...p, elements: els, updatedAt: Date.now() };
      });
      set({ pages: newPages, view: { ...view, freeMode: true } });
      get().save();
    } else set({ view: { ...view, freeMode: true } });
  },

  createPage: (title, templateElements, templateId) => {
    const normalized = normalizePageForFreeCanvas({
      id: nanoid(8),
      slug: slugify(title) + "-" + nanoid(4),
      title,
      templateId,
      canvas: { ...DEFAULT_CANVAS },
      elements: templateElements ?? [],
      published: false,
      updatedAt: Date.now(),
    });
    const page: PageDoc = {
      ...normalized,
    };
    const pages = [page, ...get().pages];
    set({ pages });
    registerWorkspacePage(page.id);
    persist(pages);
    return page;
  },
  deletePage: (id) => {
    const pages = get().pages.filter((p) => p.id !== id);
    set({ pages });
    persist(pages);
  },
  updatePageMeta: (id, patch) => {
    const pages = get().pages.map((p) =>
      p.id === id ? { ...p, ...patch, updatedAt: Date.now() } : p,
    );
    set({ pages });
    persist(pages);
  },
  updateCanvas: (patch) => {
    const { currentId, pages, device } = get();
    if (!currentId) return;
    const newPages = pages.map((p) => {
      if (p.id !== currentId) return p;
      if (device === "desktop") {
        const canvas = canvasForPage(p);
        return { ...p, canvas: { ...canvas, ...patch }, updatedAt: Date.now() };
      }
      const cbd = { ...(p.canvasByDevice || {}) };
      cbd[device] = { ...(cbd[device] || {}), ...patch };
      return { ...p, canvasByDevice: cbd, updatedAt: Date.now() };
    });
    set({ pages: newPages });
    get().save();
  },

  togglePublish: (id) => {
    const pages = get().pages.map((p) =>
      p.id === id ? { ...p, published: !p.published, updatedAt: Date.now() } : p,
    );
    set({ pages });
    persist(pages);
  },

  pushHistory: () => {
    const { pages, history } = get();
    set({ history: [...history.slice(-30), JSON.parse(JSON.stringify(pages))], future: [] });
  },

  addElement: (type, index, propsOverride, parentId, pos) => {
    const { currentId, pages } = get();
    if (!currentId) return;
    get().pushHistory();
    const def = ELEMENT_REGISTRY[type];
    const page = pages.find((p) => p.id === currentId);
    const canvas = canvasForPage(page);
    const node: ElementNode = {
      id: nanoid(8),
      type,
      props: { ...def.defaultProps(), ...(propsOverride || {}) },
      style: def.defaultStyle(),
      advanced: {
        animation: type === "frame" ? "none" : "fade-up",
        duration: "normal",
        delay: 0,
        durationMs: 700,
      },
      sectionId: get().currentSectionId || page?.sections?.[0]?.id || "cover",
      ...(type === "frame" ? { children: [] } : {}),
    };

    const newPages = pages.map((p) => {
      if (p.id !== currentId) return p;
      if (parentId) {
        // add as child of frame
        node.pos = { ...defaultPosForType(type), ...(pos || {}) };
        return {
          ...p,
          elements: mapTree(p.elements, parentId, (parent) => ({
            ...parent,
            children: [...(parent.children || []), node],
          })),
          updatedAt: Date.now(),
        };
      }
      const els = [...p.elements];
      node.pos = { ...posForElement(node, 40 + els.length * 24, canvas), ...(pos || {}) };
      const at = index ?? els.length;
      els.splice(at, 0, node);
      return { ...p, elements: els, updatedAt: Date.now() };
    });
    set({ pages: newPages, selectedId: node.id });
    get().save();
    return node.id;
  },

  updateElement: (id, patch) => {
    const { currentId, pages } = get();
    if (!currentId) return;
    const newPages = pages.map((p) =>
      p.id !== currentId
        ? p
        : {
            ...p,
            elements: mapTree(p.elements, id, (n) => ({ ...n, ...patch })),
            updatedAt: Date.now(),
          },
    );
    set({ pages: newPages });
    get().save();
  },
  updateProps: (id, patch) => {
    const page = get().pages.find((p) => p.id === get().currentId);
    const f = page && findNode(page.elements, id);
    if (!f) return;
    get().updateElement(id, { props: { ...f.node.props, ...patch } });
  },
  updateStyle: (id, patch) => {
    const { device } = get();
    const page = get().pages.find((p) => p.id === get().currentId);
    const f = page && findNode(page.elements, id);
    if (!f) return;
    if (device === "desktop") {
      get().updateElement(id, { style: { ...f.node.style, ...patch } });
      return;
    }
    const previous = f.node.styleByDevice?.[device] || {};
    get().updateElement(id, {
      styleByDevice: { ...(f.node.styleByDevice || {}), [device]: { ...previous, ...patch } },
    });
  },
  updateAdvanced: (id, patch) => {
    const page = get().pages.find((p) => p.id === get().currentId);
    const f = page && findNode(page.elements, id);
    if (!f) return;
    get().updateElement(id, { advanced: { ...f.node.advanced, ...patch } });
  },
  replayAnimation: (id) => {
    const targetId = id || get().selectedId;
    if (!targetId) return;
    const page = get().pages.find((p) => p.id === get().currentId);
    const f = page && findNode(page.elements, targetId);
    if (!f) return;
    get().updateElement(targetId, { advanced: { ...f.node.advanced, replayKey: Date.now() } });
  },
  replayAll: () => {
    const { currentId, pages } = get();
    if (!currentId) return;
    const stamp = Date.now();
    const bump = (els: ElementNode[]): ElementNode[] =>
      els.map((e) => ({
        ...e,
        advanced: { ...e.advanced, replayKey: stamp },
        children: e.children ? bump(e.children) : e.children,
      }));
    const newPages = pages.map((p) =>
      p.id !== currentId ? p : { ...p, elements: bump(p.elements), updatedAt: Date.now() },
    );
    set({ pages: newPages });
    get().save();
  },
  autoSequence: (stepMs = 300) => {
    const { currentId, pages } = get();
    if (!currentId) return;
    get().pushHistory();
    const stamp = Date.now();
    const newPages = pages.map((p) => {
      if (p.id !== currentId) return p;
      // sort by y position so timeline follows visual order
      const order = [...p.elements].sort((a, b) => (a.pos?.y ?? 0) - (b.pos?.y ?? 0));
      const delayMap = new Map(order.map((el, i) => [el.id, i * stepMs]));
      const walk = (els: ElementNode[]): ElementNode[] =>
        els.map((e) => ({
          ...e,
          advanced: {
            ...e.advanced,
            delay: delayMap.get(e.id) ?? e.advanced.delay ?? 0,
            replayKey: stamp,
          },
          children: e.children ? walk(e.children) : e.children,
        }));
      return { ...p, elements: walk(p.elements), updatedAt: Date.now() };
    });
    set({ pages: newPages });
    get().save();
  },
  updatePos: (id, patch) => {
    const { device } = get();
    const page = get().pages.find((p) => p.id === get().currentId);
    const f = page && findNode(page.elements, id);
    if (!f) return;
    const base = f.node.pos || defaultPosForType(f.node.type);
    if (device === "desktop") {
      get().updateElement(id, { pos: { ...base, ...patch } });
      return;
    }
    const prev = f.node.posByDevice?.[device] || {};
    const nextOverride = { ...prev, ...patch };
    get().updateElement(id, {
      posByDevice: { ...(f.node.posByDevice || {}), [device]: nextOverride },
    });
  },
  toggleDeviceVisibility: (id) => {
    const { device } = get();
    const page = get().pages.find((p) => p.id === get().currentId);
    const f = page && findNode(page.elements, id);
    if (!f) return;
    const cur = !!f.node.hiddenByDevice?.[device];
    get().updateElement(id, {
      hiddenByDevice: { ...(f.node.hiddenByDevice || {}), [device]: !cur },
    });
  },
  autoResponsive: () => {
    const { currentId, pages } = get();
    if (!currentId) return;
    get().pushHistory();
    const targets: { device: DeviceMode; width: number; minHeight: number }[] = [
      { device: "tablet", width: 768, minHeight: 1024 },
      { device: "mobile", width: 430, minHeight: 844 },
    ];
    const newPages = pages.map((p) => {
      if (p.id !== currentId) return p;
      const baseCanvas = canvasForPage(p);
      const canvasByDevice = { ...(p.canvasByDevice || {}) };

      const scaleStyle = (
        s: ElementStyle | undefined,
        sc: number,
        device: DeviceMode,
      ): Partial<ElementStyle> => {
        if (!s) return {};
        const out: Partial<ElementStyle> = {};
        const visualScale =
          device === "mobile" ? Math.max(0.67, Math.sqrt(sc)) : Math.max(0.82, Math.sqrt(sc));
        if (s.fontSize) out.fontSize = Math.max(12, Math.round(s.fontSize * visualScale));
        if (s.paddingX != null) out.paddingX = Math.max(0, Math.round(s.paddingX * visualScale));
        if (s.paddingY != null) out.paddingY = Math.max(0, Math.round(s.paddingY * visualScale));
        if (s.borderRadius != null)
          out.borderRadius = Math.max(0, Math.round(s.borderRadius * visualScale));
        if (s.borderWidth != null) out.borderWidth = Math.max(0, Math.round(s.borderWidth * sc));
        if (s.letterSpacing != null)
          out.letterSpacing = +(s.letterSpacing * visualScale).toFixed(2);
        if (s.marginTop != null) out.marginTop = Math.round(s.marginTop * visualScale);
        if (s.marginBottom != null) out.marginBottom = Math.round(s.marginBottom * visualScale);
        return out;
      };

      const walk = (
        els: ElementNode[],
        sc: number,
        targetW: number,
      ): { list: ElementNode[]; bottom: number } => {
        let bottom = 0;
        const list = els.map((el) => {
          const base = el.pos || defaultPosForType(el.type);
          const w = Math.max(30, Math.round(base.w * sc));
          let x = Math.round(base.x * sc);
          const y = Math.round(base.y * sc);
          const h = base.h ? Math.max(20, Math.round(base.h * sc)) : 0;
          // clamp so element stays inside canvas width
          if (x + w > targetW) x = Math.max(0, targetW - w);
          if (x < 0) x = 0;
          const posByDevice = { ...(el.posByDevice || {}) };
          const styleByDevice = { ...(el.styleByDevice || {}) };
          // Update overrides only for the device currently being processed.
          // (walk is called once per target; see loop below.)
          const dev = (walk as any)._dev as DeviceMode;
          posByDevice[dev] = { x, y, w, h, rotate: base.rotate, z: base.z };
          styleByDevice[dev] = scaleStyle(el.style, sc, dev);
          bottom = Math.max(bottom, y + (h || Math.round(60 * sc)));
          let children = el.children;
          if (children?.length) {
            (walk as any)._dev = dev;
            children = walk(children, sc, w).list;
          }
          return { ...el, posByDevice, styleByDevice, children };
        });
        return { list, bottom };
      };

      let elements = p.elements;
      for (const t of targets) {
        const sc = t.width / baseCanvas.width;
        (walk as any)._dev = t.device;
        const res = walk(elements, sc, t.width);
        elements = res.list;
        const height = Math.max(t.minHeight, res.bottom + Math.round(40 * sc));
        canvasByDevice[t.device] = {
          ...(canvasByDevice[t.device] || {}),
          width: t.width,
          height,
        };
      }
      return { ...p, canvasByDevice, elements, updatedAt: Date.now() };
    });
    set({ pages: newPages });
    persist(newPages);
    set({ saveStatus: "saved" });
    setTimeout(() => set({ saveStatus: "idle" }), 1200);
  },

  resetDeviceOverrides: () => {
    const { currentId, pages, device } = get();
    if (!currentId || device === "desktop") return;
    get().pushHistory();
    const strip = (els: ElementNode[]): ElementNode[] =>
      els.map((el) => {
        const pbd = { ...(el.posByDevice || {}) };
        delete pbd[device];
        const hbd = { ...(el.hiddenByDevice || {}) };
        delete hbd[device];
        const sbd = { ...(el.styleByDevice || {}) };
        delete sbd[device];
        return {
          ...el,
          posByDevice: pbd,
          hiddenByDevice: hbd,
          styleByDevice: sbd,
          children: el.children ? strip(el.children) : el.children,
        };
      });
    const newPages = pages.map((p) => {
      if (p.id !== currentId) return p;
      const cbd = { ...(p.canvasByDevice || {}) };
      delete cbd[device];
      return { ...p, canvasByDevice: cbd, elements: strip(p.elements), updatedAt: Date.now() };
    });
    set({ pages: newPages });
    get().save();
  },
  saveNow: () => {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    persist(get().pages);
    set({ saveStatus: "saved" });
    setTimeout(() => set({ saveStatus: "idle" }), 1200);
  },

  moveElement: (from, to) => {
    const { currentId, pages } = get();
    if (!currentId) return;
    get().pushHistory();
    const newPages = pages.map((p) => {
      if (p.id !== currentId) return p;
      const els = [...p.elements];
      const [m] = els.splice(from, 1);
      els.splice(to, 0, m);
      return { ...p, elements: els, updatedAt: Date.now() };
    });
    set({ pages: newPages });
    get().save();
  },
  duplicateElement: (id) => {
    const { currentId, pages } = get();
    if (!currentId) return;
    get().pushHistory();
    const newPages = pages.map((p) => {
      if (p.id !== currentId) return p;
      const f = findNode(p.elements, id);
      if (!f) return p;
      const copy: ElementNode = { ...JSON.parse(JSON.stringify(f.node)), id: nanoid(8) };
      if (copy.pos) copy.pos = { ...copy.pos, x: copy.pos.x + 20, y: copy.pos.y + 20 };
      // insert next to original within same list
      if (f.parent) {
        return {
          ...p,
          elements: mapTree(p.elements, f.parent.id, (par) => {
            const kids = [...(par.children || [])];
            kids.splice(f.index + 1, 0, copy);
            return { ...par, children: kids };
          }),
          updatedAt: Date.now(),
        };
      }
      const els = [...p.elements];
      els.splice(f.index + 1, 0, copy);
      return { ...p, elements: els, updatedAt: Date.now() };
    });
    set({ pages: newPages });
    get().save();
  },
  deleteElement: (id) => {
    const { currentId, pages } = get();
    if (!currentId) return;
    get().pushHistory();
    const newPages = pages.map((p) =>
      p.id !== currentId
        ? p
        : { ...p, elements: removeFromTree(p.elements, id), updatedAt: Date.now() },
    );
    set({ pages: newPages, selectedId: null });
    get().save();
  },

  undo: () => {
    const { history, pages, future } = get();
    if (!history.length) return;
    const prev = history[history.length - 1];
    set({
      pages: prev,
      history: history.slice(0, -1),
      future: [...future, JSON.parse(JSON.stringify(pages))],
    });
    persist(prev);
  },
  redo: () => {
    const { future, pages, history } = get();
    if (!future.length) return;
    const next = future[future.length - 1];
    set({
      pages: next,
      future: future.slice(0, -1),
      history: [...history, JSON.parse(JSON.stringify(pages))],
    });
    persist(next);
  },

  save: () => {
    set({ saveStatus: "saving" });
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      persist(get().pages);
      set({ saveStatus: "saved" });
      setTimeout(() => set({ saveStatus: "idle" }), 1200);
    }, 600);
  },
}));

// re-export helper for editor
export { findNode };
