import { useDroppable } from "@dnd-kit/core";
import { useBuilder } from "../store";
import type { ElementNode } from "../types";
import { FreeItem } from "./FreeItem";

/**
 * EditorFrame — renders a `frame` element in the editor with:
 *  - droppable area (palette/library drops become children)
 *  - draggable + resizable children via FreeItem
 */
export function EditorFrame({ node }: { node: ElementNode }) {
  const { selectedId, select } = useBuilder();
  const p = node.props;
  const w = p.fullpage ? "100%" : `${p.width || 390}px`;
  const h = p.fullpage ? "80vh" : `${p.height || 720}px`;
  const bg = p.bgImage
    ? `url(${p.bgImage}) center/${p.bgFit || "cover"} no-repeat, ${p.bgColor || "#fff"}`
    : (p.bgColor || "#fff");

  const { setNodeRef, isOver } = useDroppable({ id: `frame-${node.id}`, data: { frameId: node.id } });
  const isSelected = selectedId === node.id;

  return (
    <div
      ref={setNodeRef}
      onClick={(e) => { e.stopPropagation(); select(node.id); }}
      style={{
        position: "relative",
        width: w,
        height: h,
        margin: "0 auto",
        background: bg,
        border: p.borderWidth ? `${p.borderWidth}px solid ${p.borderColor || "#c9a55a"}` : undefined,
        borderRadius: node.style.borderRadius,
        overflow: p.overflow || "hidden",
        boxShadow: p.shadow ? "0 30px 60px -20px rgba(58,40,20,0.25)" : undefined,
        outline: isSelected
          ? "2px solid var(--gold)"
          : isOver
          ? "2px dashed var(--gold)"
          : "1px dashed rgba(201,165,90,0.4)",
        outlineOffset: 2,
      }}
    >
      {(node.children || []).length === 0 && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center text-xs uppercase tracking-widest text-foreground/40">
          drag elemen ke dalam frame
        </div>
      )}
      {(node.children || []).map((c) => (
        <FreeItem key={c.id} node={c} />
      ))}
    </div>
  );
}
