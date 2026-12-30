import { useEffect } from "react";
import { useBuilder } from "../store";

/** Global editor shortcuts. Ignores events while typing in inputs. */
export function useKeyboardShortcuts() {
  useEffect(() => {
    const isTyping = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t) return false;
      const tag = t.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || t.isContentEditable;
    };
    function onKey(e: KeyboardEvent) {
      if (isTyping(e)) return;
      const s = useBuilder.getState();
      const mod = e.metaKey || e.ctrlKey;

      if (mod && e.key.toLowerCase() === "z" && !e.shiftKey) { e.preventDefault(); s.undo(); return; }
      if (mod && (e.key.toLowerCase() === "y" || (e.shiftKey && e.key.toLowerCase() === "z"))) { e.preventDefault(); s.redo(); return; }
      if (mod && e.key.toLowerCase() === "c") { e.preventDefault(); s.copySelection(); return; }
      if (mod && e.key.toLowerCase() === "v") { e.preventDefault(); s.paste(); return; }
      if (mod && e.key.toLowerCase() === "d") { e.preventDefault(); if (s.selectedId) s.duplicateElement(s.selectedId); return; }
      if (mod && e.key === "]") { e.preventDefault(); if (s.selectedId) s.bringForward(s.selectedId); return; }
      if (mod && e.key === "[") { e.preventDefault(); if (s.selectedId) s.sendBackward(s.selectedId); return; }
      if (mod && (e.key === "=" || e.key === "+")) { e.preventDefault(); s.zoomBy(0.1); return; }
      if (mod && e.key === "-") { e.preventDefault(); s.zoomBy(-0.1); return; }
      if (mod && e.key === "0") { e.preventDefault(); s.resetView(); return; }

      if (mod && e.key.toLowerCase() === "a") {
        e.preventDefault();
        const page = s.pages.find((p) => p.id === s.currentId);
        if (!page) return;
        const sec = s.currentSectionId || page.sections?.[0]?.id;
        const ids = page.elements
          .filter((el) => !sec || (el.sectionId || page.sections?.[0]?.id) === sec)
          .map((el) => el.id);
        if (ids.length) s.selectMany(ids, false);
        return;
      }

      if ((e.key === "Delete" || e.key === "Backspace") && (s.selectedIds.length || s.selectedId)) {
        e.preventDefault();
        const ids = s.selectedIds.length ? s.selectedIds : [s.selectedId!];
        ids.forEach((id) => s.deleteElement(id));
        return;
      }
      if (e.key === "Escape") { s.select(null); return; }


      // Nudge every selected free-positioned element
      const ids = s.selectedIds.length ? s.selectedIds : s.selectedId ? [s.selectedId] : [];
      if (ids.length && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        const page = s.pages.find((p) => p.id === s.currentId);
        if (!page) return;
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        for (const id of ids) {
          const stack: any[] = [...page.elements];
          let target: any = null;
          while (stack.length) {
            const n = stack.pop();
            if (n.id === id) { target = n; break; }
            if (n.children) stack.push(...n.children);
          }
          if (!target?.pos || target.locked) continue;
          const patch: any = {};
          if (e.key === "ArrowUp") patch.y = target.pos.y - step;
          if (e.key === "ArrowDown") patch.y = target.pos.y + step;
          if (e.key === "ArrowLeft") patch.x = target.pos.x - step;
          if (e.key === "ArrowRight") patch.x = target.pos.x + step;
          s.updatePos(id, patch);
        }
      }

    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
