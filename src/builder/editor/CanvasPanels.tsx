import { useEffect, useRef, useState } from "react";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import { BookOpen, FileText, Layers, X } from "lucide-react";
import { effectiveCanvas, useBuilder } from "../store";
import { elementsByCategory } from "../registry";
import { LibraryPanel } from "./LibraryPanel";
import { CanvasStage } from "./CanvasStage";
import { FreeItem } from "./FreeItem";
import { DeviceContext } from "../DeviceContext";
import { ElementIcon } from "../icons";


import type { CanvasDoc, ElementType } from "../types";


export function PaletteItem({ type, label }: { type: ElementType; label: string; icon?: string }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${type}`,
    data: { paletteType: type },
  });
  return (
    <button
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={`group flex w-full items-center gap-3 rounded-xl border border-[var(--gold)]/15 bg-white/60 px-3 py-2.5 text-left text-sm transition hover:bg-white hover:shadow-soft ${
        isDragging ? "opacity-40" : ""
      }`}
    >
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-[var(--champagne)] to-[var(--blush)] text-[var(--ink,#3b2a20)]">
        <ElementIcon type={type} size={16} />
      </span>
      <span className="truncate">{label}</span>
    </button>
  );
}


export function LeftPanel() {
  const groups = elementsByCategory();
  const [tab, setTab] = useState<"elements" | "library">("elements");
  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-[var(--gold)]/15 bg-[var(--cream)]/80 backdrop-blur">
      <div className="grid grid-cols-2 gap-1 border-b border-[var(--gold)]/15 px-3 pt-3 pb-2">
        {(["elements", "library"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-lg py-2 text-xs uppercase tracking-widest transition ${
              tab === t ? "bg-foreground text-background" : "text-foreground/60 hover:text-foreground"
            }`}
          >
            {t === "elements" ? "Elements" : "Library"}
          </button>
        ))}
      </div>
      {tab === "elements" ? (
        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          {Object.entries(groups).map(([cat, items]) => (
            <div key={cat}>
              <div className="mb-2 text-[10px] uppercase tracking-[0.2em] text-foreground/50">{cat}</div>
              <div className="grid gap-2">
                {items.map((e) => (
                  <PaletteItem key={e.type} type={e.type} label={e.label} icon={e.icon} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <LibraryPanel />
      )}
    </aside>
  );
}


function CanvasResizeHandle({ canvas }: { canvas: CanvasDoc }) {
  const { updateCanvas, view } = useBuilder();
  const [drag, setDrag] = useState<null | { x: number; y: number; w: number; h: number }>(null);
  const frame = useRef(0);

  useEffect(() => {
    if (!drag) return;
    const start = drag;
    const zoom = view.zoom || 1;
    function move(ev: PointerEvent) {
      const next = {
        width: Math.max(240, Math.round(start.w + (ev.clientX - start.x) / zoom)),
        height: Math.max(320, Math.round(start.h + (ev.clientY - start.y) / zoom)),
      };
      if (view.snap) {
        next.width = Math.round(next.width / view.gridSize) * view.gridSize;
        next.height = Math.round(next.height / view.gridSize) * view.gridSize;
      }
      if (frame.current) cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => updateCanvas(next));
    }
    function up() { setDrag(null); }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [drag, updateCanvas, view.gridSize, view.snap, view.zoom]);

  return (
    <button
      type="button"
      aria-label="Resize canvas"
      title="Drag untuk mengubah ukuran canvas"
      onPointerDown={(e) => {
        e.stopPropagation();
        (e.currentTarget as Element).setPointerCapture(e.pointerId);
        setDrag({ x: e.clientX, y: e.clientY, w: canvas.width, h: canvas.height });
      }}
      className="absolute -bottom-4 -right-4 z-40 grid h-8 w-8 cursor-nwse-resize place-items-center rounded-full bg-[var(--gold)] text-background shadow-luxe ring-2 ring-white"
    >
      ↘
    </button>
  );
}

function SectionTabs() {
  const { pages, currentId, currentSectionId, setSection, addSection, renameSection, deleteSection } = useBuilder();
  const page = pages.find((p) => p.id === currentId);
  const sections = page?.sections || [];
  if (!page) return null;
  return (
    <div className="mb-3 flex flex-wrap items-center justify-center gap-1.5">
      {sections.map((s) => {
        const active = s.id === currentSectionId;
        return (
          <button
            key={s.id}
            onClick={() => setSection(s.id)}
            onDoubleClick={() => {
              const name = window.prompt("Nama halaman", s.name);
              if (name) renameSection(s.id, name);
            }}
            className={`group flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] uppercase tracking-widest transition ${
              active
                ? "border-[var(--gold)] bg-[var(--gold)]/15 text-foreground"
                : "border-border bg-background/60 text-foreground/60 hover:text-foreground"
            }`}
            title="Klik ganda untuk rename"
          >
            {s.kind === "cover" ? <BookOpen size={13} /> : s.kind === "content" ? <FileText size={13} /> : <Layers size={13} />} {s.name}
            {sections.length > 1 && s.kind === "custom" && (
              <span
                role="button"
                onClick={(e) => { e.stopPropagation(); deleteSection(s.id); }}
                className="opacity-0 transition group-hover:opacity-60 hover:!opacity-100"
              >
                <X size={12} />
              </span>
            )}

          </button>
        );
      })}
      <button
        onClick={() => addSection("custom")}
        className="rounded-full border border-dashed border-border px-3 py-1.5 text-[11px] uppercase tracking-widest text-foreground/50 hover:text-foreground"
      >
        + Halaman
      </button>
    </div>
  );
}

export function Canvas() {
  const { pages, currentId, currentSectionId, select, selectMany, device, view } = useBuilder();
  const page = pages.find((p) => p.id === currentId);
  const { setNodeRef, isOver } = useDroppable({ id: "canvas-root" });
  const boardRef = useRef<HTMLDivElement>(null);
  const [band, setBand] = useState<null | { x0: number; y0: number; x1: number; y1: number; additive: boolean }>(null);
  const bandRef = useRef(band);
  bandRef.current = band;

  // Marquee (rubber-band) selection — drag on empty canvas area, like Canva.
  useEffect(() => {
    if (!band) return;
    const zoom = view.zoom || 1;
    function move(ev: PointerEvent) {
      const rect = boardRef.current?.getBoundingClientRect();
      if (!rect) return;
      setBand((b) => (b ? { ...b, x1: (ev.clientX - rect.left) / zoom, y1: (ev.clientY - rect.top) / zoom } : b));
    }

    function up() {
      const b = bandRef.current;
      setBand(null);
      if (!b) return;
      const rect = boardRef.current?.getBoundingClientRect();
      const left = Math.min(b.x0, b.x1), right = Math.max(b.x0, b.x1);
      const top = Math.min(b.y0, b.y1), bottom = Math.max(b.y0, b.y1);
      if (rect && (right - left > 3 || bottom - top > 3)) {
        const hits: string[] = [];
        boardRef.current?.querySelectorAll<HTMLElement>("[data-el-id]").forEach((el) => {
          const r = el.getBoundingClientRect();
          const ex0 = (r.left - rect.left) / zoom, ey0 = (r.top - rect.top) / zoom;
          const ex1 = ex0 + r.width / zoom, ey1 = ey0 + r.height / zoom;
          if (ex1 >= left && ex0 <= right && ey1 >= top && ey0 <= bottom) hits.push(el.dataset.elId!);
        });
        if (hits.length) selectMany(hits, b.additive);
        else if (!b.additive) select(null);
      } else if (!b.additive) select(null);
    }

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [band, select, selectMany, view.zoom]);

  if (!page) return <div className="flex-1 grid place-items-center text-foreground/60">Page tidak ditemukan</div>;
  const canvas: CanvasDoc = effectiveCanvas(page, device);
  const sections = page.sections || [];
  const activeSection = currentSectionId || sections[0]?.id;
  const visible = sections.length
    ? page.elements.filter((el) => (el.sectionId || sections[0]?.id) === activeSection)
    : page.elements;

  const bandBox = band
    ? {
        left: Math.min(band.x0, band.x1),
        top: Math.min(band.y0, band.y1),
        width: Math.abs(band.x1 - band.x0),
        height: Math.abs(band.y1 - band.y0),
      }
    : null;

  function startBand(e: React.PointerEvent) {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const t = e.target as HTMLElement | null;
    // never start a marquee on top of an element, a handle, or a control
    if (t?.closest("[data-el-id]") || t?.closest("button") || t?.closest("input") || t?.closest("select")) return;
    const zoom = useBuilder.getState().view.zoom || 1;
    const x = (e.clientX - rect.left) / zoom;
    const y = (e.clientY - rect.top) / zoom;
    setBand({ x0: x, y0: y, x1: x, y1: y, additive: e.shiftKey || e.metaKey || e.ctrlKey });
  }

  return (
    <CanvasStage onEmptyPointerDown={startBand}>

      <DeviceContext.Provider value={device}>
      <div
        className="relative"
        style={{ userSelect: band ? "none" : undefined }}
        onPointerDown={(e) => {
          if (e.button !== 0 || e.target !== e.currentTarget) return;
          startBand(e);
        }}
      >
        <SectionTabs />
        <div
          ref={(n) => { setNodeRef(n); boardRef.current = n; }}
          onPointerDown={(e) => {
            if (e.button !== 0 || e.target !== e.currentTarget) return;
            startBand(e);
          }}
          style={{
            width: canvas.width,
            height: canvas.height,
            position: "relative",
            background: canvas.background,
            border: canvas.borderWidth ? `${canvas.borderWidth}px solid ${canvas.borderColor}` : undefined,
            borderRadius: canvas.borderRadius,
            overflow: canvas.overflow || "hidden",
          }}
          className={`invitation-theme mx-auto shadow-luxe ring-1 ring-[var(--gold)]/20 transition ${
            isOver ? "ring-2 ring-[var(--gold)]" : ""
          }`}
        >
          {visible.length === 0 ? (
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center text-foreground/50">
              <div>
                <div className="font-display text-3xl">Free Canvas</div>
                <p className="mt-2 text-sm">Drag elemen ke posisi apapun · resize · rotate</p>
              </div>
            </div>
          ) : (
            visible.map((el) => <FreeItem key={el.id} node={el} />)
          )}
        </div>
        {bandBox && (
          <div
            className="pointer-events-none absolute z-[80] border border-[var(--gold)] bg-[var(--gold)]/10"
            style={{
              left: bandBox.left + (boardRef.current?.offsetLeft || 0),
              top: bandBox.top + (boardRef.current?.offsetTop || 0),
              width: bandBox.width,
              height: bandBox.height,
            }}
          />
        )}

        <CanvasResizeHandle canvas={canvas} />
        <div className="pointer-events-none absolute -top-7 left-0 rounded-full bg-foreground/80 px-3 py-1 text-[10px] uppercase tracking-widest text-background">
          {device} · {canvas.width} × {canvas.height}px
        </div>
      </div>
      </DeviceContext.Provider>
    </CanvasStage>
  );
}




