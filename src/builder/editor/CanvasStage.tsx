import { useEffect, useRef, useState, type ReactNode } from "react";
import { useBuilder } from "../store";

/**
 * CanvasStage — wraps the design canvas with a professional editing surface:
 *  - Ctrl/Cmd + wheel  → zoom to cursor
 *  - Space + drag / middle-click drag → pan
 *  - Optional grid overlay + snap toggle (state lives in store.view)
 * The stage keeps its content anchored at (0,0) and applies translate/scale.
 */
export function CanvasStage({ children, onEmptyPointerDown }: { children: ReactNode; onEmptyPointerDown?: (e: React.PointerEvent) => void }) {
  const view = useBuilder((s) => s.view);
  const { setView, zoomBy, resetView } = useBuilder();

  const stageRef = useRef<HTMLDivElement>(null);
  const [space, setSpace] = useState(false);
  const [pan, setPan] = useState<{ x: number; y: number; sx: number; sy: number } | null>(null);

  // Space key toggle for pan
  useEffect(() => {
    const target = (e: KeyboardEvent) => (e.target as HTMLElement | null)?.tagName;
    const down = (e: KeyboardEvent) => {
      const t = target(e);
      if (e.code === "Space" && t !== "INPUT" && t !== "TEXTAREA") {
        e.preventDefault();
        setSpace(true);
      }
    };
    const up = (e: KeyboardEvent) => { if (e.code === "Space") setSpace(false); };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  // Ctrl/Cmd + wheel zooms to cursor; regular trackpad/mouse wheel pans the workspace.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let frame = 0;
    let nextPan = { x: view.panX, y: view.panY };
    const onWheel = (e: WheelEvent) => {
      // Let scrollable previews (e.g. full-page templates) handle their own wheel.
      const inScrollable = (e.target as HTMLElement | null)?.closest?.("[data-canvas-scroll]");
      if (inScrollable && !(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        const rect = el.getBoundingClientRect();
        const fx = e.clientX - rect.left;
        const fy = e.clientY - rect.top;
        const delta = -e.deltaY * 0.0015;
        zoomBy(delta, { x: fx, y: fy });
        return;
      }
      const current = useBuilder.getState().view;
      nextPan = { x: current.panX - e.deltaX, y: current.panY - e.deltaY };
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setView({ panX: nextPan.x, panY: nextPan.y });
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [setView, zoomBy]);

  function onPointerDown(e: React.PointerEvent) {
    if (!(space || e.button === 1)) {
      if (e.button === 0 && onEmptyPointerDown) onEmptyPointerDown(e);
      return;
    }
    e.preventDefault();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    setPan({ x: e.clientX, y: e.clientY, sx: view.panX, sy: view.panY });
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!pan) return;
    setView({ panX: pan.sx + (e.clientX - pan.x), panY: pan.sy + (e.clientY - pan.y) });
  }
  function onPointerUp() { setPan(null); }

  return (
    <div className="relative flex-1 overflow-hidden bg-muted">
      <div
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        style={{
          position: "absolute",
          inset: 0,
          cursor: pan ? "grabbing" : space ? "grab" : "default",
          backgroundImage: view.showGrid
            ? `linear-gradient(rgba(201,165,90,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(201,165,90,0.18) 1px, transparent 1px)`
            : undefined,
          backgroundSize: view.showGrid ? `${view.gridSize * view.zoom}px ${view.gridSize * view.zoom}px` : undefined,
          backgroundPosition: `${view.panX}px ${view.panY}px`,
        }}
      >
        <div
          style={{
            transform: `translate(${view.panX}px, ${view.panY}px) scale(${view.zoom})`,
            transformOrigin: "0 0",
            width: "max-content",
            padding: 32,
          }}
        >
          {children}
        </div>
      </div>

      <div className="pointer-events-auto absolute bottom-4 right-4 flex items-center gap-1 rounded-full border border-border bg-background px-2 py-1 text-xs shadow-soft">
        <button onClick={() => zoomBy(-0.1)} className="grid h-7 w-7 place-items-center rounded-full hover:bg-[var(--gold)]/10">−</button>
        <button onClick={resetView} className="min-w-[54px] rounded-full px-2 text-center font-medium hover:bg-[var(--gold)]/10">
          {Math.round(view.zoom * 100)}%
        </button>
        <button onClick={() => zoomBy(0.1)} className="grid h-7 w-7 place-items-center rounded-full hover:bg-[var(--gold)]/10">+</button>
        <span className="mx-1 h-4 w-px bg-foreground/10" />
        <button
          onClick={() => setView({ showGrid: !view.showGrid })}
          className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-widest ${view.showGrid ? "bg-foreground text-background" : "hover:bg-[var(--gold)]/10"}`}
        >Grid</button>
        <button
          onClick={() => setView({ snap: !view.snap })}
          className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-widest ${view.snap ? "bg-foreground text-background" : "hover:bg-[var(--gold)]/10"}`}
        >Snap</button>
      </div>

      {space && (
        <div className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-foreground/85 text-background px-3 py-1 text-[10px] uppercase tracking-[0.2em]">
          Pan mode — drag to move
        </div>
      )}
    </div>
  );
}
