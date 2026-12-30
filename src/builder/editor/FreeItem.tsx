import { isPinviteTemplate } from "@/builder/types";
import { Lock, LockOpen, Copy, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { useBuilder, effectivePos, effectiveStyle } from "../store";
import { RenderElement } from "../RenderElement";
import type { ElementNode, FreePos } from "../types";

type Mode = "move" | "tl" | "tr" | "bl" | "br" | "t" | "b" | "l" | "r" | "rot";

const CORNERS = ["tl", "tr", "bl", "br"] as const;
const SIDES = ["t", "b", "l", "r"] as const;

/**
 * FreeItem — Canva-style free-move + resize wrapper for a single element.
 * Corner + side handles, rotation handle, live size badge, lock support.
 * Hold Alt while dragging to bypass snapping for pixel-precise placement.
 */
export function FreeItem({ node }: { node: ElementNode }) {
  const { selectedId, selectedIds, select, deleteElement, duplicateElement, updatePos, pushHistory, view, device, toggleLock } =
    useBuilder();
  const selected = selectedId === node.id || selectedIds.includes(node.id);
  const pos = effectivePos(node, device);
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const { setNodeRef, isOver } = useDroppable({ id: `frame-${node.id}`, data: { frameId: node.id }, disabled: node.type !== "frame" });
  const [drag, setDrag] = useState<
    | null
    | {
        x: number; y: number; w: number; h: number;
        mode: Mode;
        startX: number; startY: number; cx?: number; cy?: number; startAng?: number; startRot?: number;
        noSnap?: boolean;
        others?: { id: string; x: number; y: number }[];
      }
  >(null);

  function begin(e: React.PointerEvent, mode: Mode) {
    e.stopPropagation();
    const additive = e.shiftKey || e.metaKey || e.ctrlKey;
    const alreadySelected = useBuilder.getState().selectedIds.includes(node.id);
    // Inside a scrollable preview (full-page template) let the user scroll/interact
    // freely — moving is done with the handles or the element edges instead.
    if (mode === "move" && (e.target as HTMLElement | null)?.closest?.("[data-canvas-scroll]")) {
      if (additive || !alreadySelected) select(node.id, { additive });
      return;
    }
    e.preventDefault();
    // Keep an existing multi-selection intact when starting a group drag.
    if (additive || !alreadySelected) select(node.id, { additive });
    if (node.locked) return;
    pushHistory();
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    const rect = ref.current?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width / 2 : e.clientX;
    const cy = rect ? rect.top + rect.height / 2 : e.clientY;
    const startAng = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI);
    // Snapshot sibling positions so a group drag moves everything together.
    const st = useBuilder.getState();
    const others: { id: string; x: number; y: number }[] = [];
    if (mode === "move") {
      const page = st.pages.find((p) => p.id === st.currentId);
      const walk = (list: ElementNode[]) => {
        for (const n of list) {
          if (n.id !== node.id && st.selectedIds.includes(n.id) && !n.locked) {
            const op = effectivePos(n, st.device);
            others.push({ id: n.id, x: op.x, y: op.y });
          }
          if (n.children) walk(n.children);
        }
      };
      if (page) walk(page.elements);
    }
    setDrag({
      x: pos.x, y: pos.y, w: pos.w, h: pos.h || ref.current?.offsetHeight || 100,
      mode, startX: e.clientX, startY: e.clientY, cx, cy, startAng, startRot: pos.rotate || 0,
      noSnap: e.altKey,
      others,
    });
  }


  useEffect(() => {
    if (!drag) return;
    const start = drag;
    const zoom = view.zoom || 1;
    function move(ev: PointerEvent) {
      // Alt held at any moment = free (unsnapped) movement.
      const snapOn = view.snap && !start.noSnap && !ev.altKey;
      const snap = (n: number) => (snapOn ? Math.round(n / view.gridSize) * view.gridSize : Math.round(n));
      const dx = (ev.clientX - start.startX) / zoom;
      const dy = (ev.clientY - start.startY) / zoom;
      const patch: Partial<FreePos> = {};
      if (start.mode === "move") {
        patch.x = snap(start.x + dx);
        patch.y = snap(start.y + dy);
      } else if (start.mode === "rot") {
        const ang = Math.atan2(ev.clientY - (start.cy || 0), ev.clientX - (start.cx || 0)) * (180 / Math.PI);
        let next = (start.startRot || 0) + (ang - (start.startAng || 0));
        if (ev.shiftKey) next = Math.round(next / 15) * 15;
        patch.rotate = Math.round(next);
      } else {
        let { x, y, w, h } = start;
        const m = start.mode;
        if (m.includes("r")) w += dx;
        if (m.includes("l")) { w -= dx; x += dx; }
        if (m.includes("b")) h += dy;
        if (m.includes("t")) { h -= dy; y += dy; }
        // proportional resize with Shift on corners
        if (ev.shiftKey && m.length === 2 && start.h) {
          const ratio = start.w / start.h;
          h = w / ratio;
          if (m.includes("t")) y = start.y + (start.h - h);
        }
        if (m !== "t" && m !== "b") { patch.w = Math.max(4, snap(w)); patch.x = snap(x); }
        if (m !== "l" && m !== "r") { patch.h = Math.max(4, snap(h)); patch.y = snap(y); }
      }
      if (frame.current) cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        updatePos(node.id, patch);
        if (start.mode === "move" && start.others?.length) {
          const ddx = (patch.x ?? start.x) - start.x;
          const ddy = (patch.y ?? start.y) - start.y;
          for (const o of start.others) updatePos(o.id, { x: o.x + ddx, y: o.y + ddy });
        }
      });
    }

    function up() { setDrag(null); }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [drag, updatePos, node.id, view.gridSize, view.snap, view.zoom]);

  if (node.hiddenByDevice?.[device]) return null;

  const renderNode = () => {
    if (node.type !== "frame") return <RenderElement node={node} editing />;
    const p = node.props;
    const bg = p.bgImage
      ? `url(${p.bgImage}) center/${p.bgFit || "cover"} no-repeat, ${p.bgColor || "#fff"}`
      : (p.bgColor || "#fff");
    return (
      <div
        ref={setNodeRef}
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          background: bg,
          border: p.borderWidth ? `${p.borderWidth}px solid ${p.borderColor || "#c9a55a"}` : undefined,
          borderRadius: effectiveStyle(node, device).borderRadius,
          overflow: p.overflow || "hidden",
          boxShadow: p.shadow ? "0 30px 60px -20px rgba(58,40,20,0.25)" : undefined,
          outline: isOver ? "2px dashed var(--gold)" : undefined,
          outlineOffset: -4,
        }}
      >
        {(node.children || []).length === 0 && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center text-center text-xs uppercase tracking-widest text-foreground/40">
            drag elemen ke dalam frame
          </div>
        )}
        {(node.children || []).map((c) => <FreeItem key={c.id} node={c} />)}
      </div>
    );
  };

  const handleStyle = (extra: React.CSSProperties): React.CSSProperties => ({
    position: "absolute",
    background: "#fff",
    border: "1.5px solid var(--gold)",
    borderRadius: 2,
    boxShadow: "0 1px 4px rgba(0,0,0,0.18)",
    zIndex: 60,
    ...extra,
  });

  const scale = pos.scale ?? 1;

  return (
    <div
      ref={ref}
      data-el-id={node.id}
      onPointerDown={(e) => begin(e, "move")}
      onClick={(e) => {
        e.stopPropagation();
        const additive = e.shiftKey || e.metaKey || e.ctrlKey;
        if (additive || !useBuilder.getState().selectedIds.includes(node.id)) select(node.id, { additive });
      }}
      style={{
        position: "absolute",
        left: pos.x,
        top: pos.y,
        width: pos.w,
        height: pos.h ? pos.h : undefined,
        transform: `${pos.rotate ? `rotate(${pos.rotate}deg)` : ""} ${scale !== 1 ? `scale(${scale})` : ""}`.trim() || undefined,
        transformOrigin: "center center",
        zIndex: pos.z ?? 1,
        cursor: node.locked ? "default" : drag?.mode === "move" ? "grabbing" : "grab",
         outline: selected ? "1.5px solid var(--ink)" : "1px dashed transparent",
        outlineOffset: 0,
        borderRadius: 2,
        touchAction: "none",
        userSelect: "none",
      }}
    >
      <div style={{ pointerEvents: node.type === "frame" || isPinviteTemplate(node.type) ? "auto" : "none", width: "100%", height: "100%" }}>
        {renderNode()}
      </div>

      {selected && !node.locked && (
        <>
          {CORNERS.map((m) => (
            <div
              key={m}
              onPointerDown={(e) => begin(e, m)}
              style={handleStyle({
                width: 10, height: 10,
                top: m.startsWith("t") ? -5 : undefined,
                bottom: m.startsWith("b") ? -5 : undefined,
                left: m.endsWith("l") ? -5 : undefined,
                right: m.endsWith("r") ? -5 : undefined,
                cursor: m === "tl" || m === "br" ? "nwse-resize" : "nesw-resize",
              })}
            />
          ))}
          {SIDES.map((m) => {
            const horizontal = m === "t" || m === "b";
            return (
              <div
                key={m}
                onPointerDown={(e) => begin(e, m)}
                style={handleStyle({
                  width: horizontal ? 22 : 8,
                  height: horizontal ? 8 : 22,
                  top: m === "t" ? -4 : horizontal ? undefined : "50%",
                  bottom: m === "b" ? -4 : undefined,
                  left: m === "l" ? -4 : horizontal ? "50%" : undefined,
                  right: m === "r" ? -4 : undefined,
                  transform: horizontal ? "translateX(-50%)" : "translateY(-50%)",
                  cursor: horizontal ? "ns-resize" : "ew-resize",
                  borderRadius: 4,
                })}
              />
            );
          })}
          {/* rotate handle */}
          <div
            onPointerDown={(e) => begin(e, "rot")}
            title="Rotate (Shift = 15°)"
            style={handleStyle({
              top: -26, left: "50%", transform: "translateX(-50%)",
              width: 12, height: 12, borderRadius: "50%", cursor: "grab",
            })}
          />
          {/* size badge */}
          <div
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-foreground/85 px-2 py-0.5 text-[10px] text-background"
            style={{ bottom: -22, zIndex: 60 }}
          >
            {Math.round(pos.w)} × {Math.round(pos.h) || "auto"}
            {pos.rotate ? ` · ${Math.round(pos.rotate)}°` : ""}
          </div>
        </>
      )}

      {selected && (
        <div className="absolute -top-9 left-0 z-[60] flex items-center gap-0.5 rounded-md bg-foreground px-1 py-1 text-[10px] text-background shadow-soft">
          <button onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); toggleLock(node.id); }} className="grid h-6 w-6 place-items-center" title="Lock / unlock">
            {node.locked ? <Lock size={13} /> : <LockOpen size={13} />}
          </button>
          <button onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); duplicateElement(node.id); }} className="grid h-6 w-6 place-items-center" title="Duplicate"><Copy size={13} /></button>
          <button onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); deleteElement(node.id); }} className="grid h-6 w-6 place-items-center text-red-300" title="Delete"><Trash2 size={13} /></button>

        </div>
      )}
    </div>
  );
}
