import { useEffect } from "react";
import { DndContext, type DragEndEvent, PointerSensor, pointerWithin, useSensor, useSensors } from "@dnd-kit/core";

import { useBuilder } from "../store";
import { LeftPanel, Canvas } from "./CanvasPanels";
import { RightPanel } from "./RightPanel";
import { Toolbar } from "./Toolbar";
import { TimelinePanel } from "./TimelinePanel";
import { useKeyboardShortcuts } from "./useKeyboardShortcuts";
import type { ElementType } from "../types";

export function EditorShell({ pageId }: { pageId: string }) {
  const { hydrate, hydrated, setCurrent, pages, currentId, addElement } = useBuilder();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  useKeyboardShortcuts();

  useEffect(() => {
    if (!hydrated) void hydrate();
  }, [hydrate, hydrated]);

  useEffect(() => {
    if (pages.length && currentId !== pageId) setCurrent(pageId);
  }, [pageId, pages.length, currentId, setCurrent]);

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over) return;
    const paletteType = active.data.current?.paletteType as ElementType | undefined;
    const propsOverride = active.data.current?.propsOverride as Record<string, any> | undefined;
    const overFrameId = (over.data.current as any)?.frameId as string | undefined;
    const { view } = useBuilder.getState();

    if (paletteType) {
      // dropped on a frame → add as free child
      if (overFrameId) {
        const aRect: any = (active.rect as any).current?.translated;
        const oRect: any = over.rect;
        let x = 30, y = 30;
        if (aRect && oRect) {
          x = Math.max(0, Math.round((aRect.left - oRect.left) / (view.zoom || 1)));
          y = Math.max(0, Math.round((aRect.top - oRect.top) / (view.zoom || 1)));
        }
        addElement(paletteType, undefined, propsOverride, overFrameId, { x, y });
        return;
      }
      const aRect: any = (active.rect as any).current?.translated;
      const oRect: any = over.rect;
      let x = 40, y = 40;
      if (aRect && oRect) {
        x = Math.max(0, Math.round((aRect.left - oRect.left) / (view.zoom || 1)));
        y = Math.max(0, Math.round((aRect.top - oRect.top) / (view.zoom || 1)));
      }
      const id = addElement(paletteType, undefined, propsOverride);
      if (id) useBuilder.getState().updatePos(id, { x, y });
      return;
    }
  }


  if (!pages.find((p) => p.id === pageId)) {
    return (
      <div className="grid min-h-screen place-items-center text-foreground/60">
        {hydrated ? "Undangan tidak ditemukan. Buka dashboard admin untuk memilih undangan." : "Memuat editor…"}
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={pointerWithin} onDragEnd={onDragEnd}>
      <div className="editor-shell flex h-screen flex-col bg-muted">
        <Toolbar />
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex min-h-0 flex-1">
            <LeftPanel />
            <Canvas />
            <RightPanel />
          </div>
          <TimelinePanel />
        </div>
      </div>
    </DndContext>
  );
}
