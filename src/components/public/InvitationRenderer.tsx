import { isPinviteTemplate } from "@/builder/types";
import { withoutGeneratedPinviteOpener } from "@/lib/kb/guestCover";
import { usePreviewView, usePreviewViewChange } from "./PreviewView";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { effectiveCanvas, effectivePos, effectiveStyle } from "@/builder/store";
import { RenderElement } from "@/builder/RenderElement";
import { DeviceContext } from "@/builder/DeviceContext";
import type { CanvasDoc, DeviceMode, PageDoc } from "@/builder/types";
import { withGuestCover } from "@/lib/kb/guestCover";

function pickDevice(w: number): DeviceMode {
  if (w < 768) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

function useDevice(): DeviceMode {
  const [d, setD] = useState<DeviceMode>(() =>
    typeof window === "undefined" ? "mobile" : pickDevice(window.innerWidth),
  );
  useEffect(() => {
    const on = () => setD(pickDevice(window.innerWidth));
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return d;
}

function FrameElement({
  node,
  device,
  viewportRatio,
}: {
  node: PageDoc["elements"][number];
  device: DeviceMode;
  viewportRatio: number;
}) {
  if (node.hiddenByDevice?.[device]) return null;
  if (node.type !== "frame") return <RenderElement node={node} />;
  const p = node.props;
  const estyle = effectiveStyle(node, device);
  const bg = p.bgImage
    ? `url(${p.bgImage}) center/${p.bgFit || "cover"} no-repeat, ${p.bgColor || "#fff"}`
    : p.bgColor || "#fff";
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background: bg,
        border: p.borderWidth ? `${p.borderWidth}px solid ${p.borderColor || "#c9a55a"}` : undefined,
        borderRadius: estyle.borderRadius,
        overflow: p.overflow || "hidden",
        boxShadow: p.shadow ? "0 30px 60px -20px rgba(58,40,20,0.25)" : undefined,
      }}
    >
      {(node.children || []).map((child) => {
        if (child.hiddenByDevice?.[device]) return null;
        const cp = effectivePos(child, device);
        return (
          <div
            key={child.id}
            style={{
              position: "absolute",
              left: cp.x * viewportRatio,
              top: cp.y * viewportRatio,
              width: cp.w * viewportRatio,
              maxWidth: `calc(100% - ${Math.max(0, cp.x * viewportRatio)}px)`,
              height: cp.h ? cp.h * viewportRatio : undefined,
              transform: cp.rotate ? `rotate(${cp.rotate}deg)` : undefined,
              zIndex: cp.z ?? 1,
            }}
          >
            <FrameElement node={child} device={device} viewportRatio={viewportRatio} />
          </div>
        );
      })}
    </div>
  );
}

/** Renders a saved invitation document exactly like the editor preview. */
export function InvitationRenderer({ page: savedPage }: { page: PageDoc }) {
  const page = withGuestCover(withoutGeneratedPinviteOpener(savedPage));
  if (!page.elements?.length) return null;
  if (page.canvas || page.elements.some((el) => el.pos)) return <FreeCanvas page={page} />;
  return (
    <div className="w-full">
      {page.elements.map((el) => (
        <RenderElement key={el.id} node={el} />
      ))}
    </div>
  );
}

function FreeCanvas({ page }: { page: PageDoc }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [viewportWidth, setViewportWidth] = useState(0);
  const device = useDevice();
  const canvas: CanvasDoc = effectiveCanvas(page, device);
  const fullPageTemplate =
    page.elements.length === 1 && isPinviteTemplate(page.elements[0]?.type)
      ? page.elements[0]
      : undefined;

  const sections = page.sections || [];
  const [activeSectionId, setActiveSectionId] = useState<string | null>(sections[0]?.id ?? null);
  const previewView = usePreviewView();
  const changePreviewView = usePreviewViewChange();
  useEffect(() => {
    if (!previewView || !sections.length) return;
    const target = previewView === "cover"
      ? sections.find((s) => s.kind === "cover") ?? sections[0]
      : sections.find((s) => s.kind !== "cover") ?? sections[sections.length - 1];
    setActiveSectionId(target.id);
  }, [previewView, sections]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setViewportWidth(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!sections.length) return;
    setActiveSectionId((cur) => (cur && sections.some((s) => s.id === cur) ? cur : sections[0].id));
  }, [page.id, sections.length]);

  useEffect(() => {
    if (!sections.length) return;
    const onOpen = (e: Event) => {
      if (previewView && changePreviewView) {
        changePreviewView("content");
        return;
      }
      const target = (e as CustomEvent).detail?.target as string | undefined;
      setActiveSectionId((cur) => {
        if (target && sections.some((s) => s.id === target)) return target;
        const idx = sections.findIndex((s) => s.id === cur);
        return sections[Math.min(sections.length - 1, idx + 1)]?.id ?? cur;
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    window.addEventListener("kb:open-invitation", onOpen as EventListener);
    return () => window.removeEventListener("kb:open-invitation", onOpen as EventListener);
  }, [sections, previewView, changePreviewView]);

  const actualWidth = viewportWidth || canvas.width;
  const viewportRatio = actualWidth / Math.max(1, canvas.width);
  const renderedHeight = Math.max(1, canvas.height * viewportRatio);

  const visibleElements = sections.length
    ? page.elements.filter((el) => (el.sectionId || sections[0].id) === activeSectionId)
    : page.elements;

  if (fullPageTemplate) {
    return (
      <DeviceContext.Provider value={device}>
        <div className="w-full max-w-full overflow-x-clip">
          <RenderElement node={fullPageTemplate} />
        </div>
      </DeviceContext.Provider>
    );
  }

  return (
    <DeviceContext.Provider value={device}>
      <div ref={wrapRef} className="relative mx-auto w-full max-w-full overflow-x-clip">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeSectionId || "single"}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            style={{
              width: "100%",
              minHeight: renderedHeight,
              position: "relative",
              background: canvas.background,
              border: canvas.borderWidth ? `${canvas.borderWidth}px solid ${canvas.borderColor}` : undefined,
              borderRadius: canvas.borderRadius,
              overflow: canvas.overflow || "hidden",
            }}
          >
            {visibleElements.map((el) => {
              if (el.hiddenByDevice?.[device]) return null;
              const pos = effectivePos(el, device);
              const left = pos.x * viewportRatio;
              const width = Math.min(pos.w * viewportRatio, Math.max(0, actualWidth - left));
              return (
                <div
                  key={el.id}
                  style={{
                    position: "absolute",
                    left,
                    top: pos.y * viewportRatio,
                    width,
                    maxWidth: `calc(100% - ${Math.max(0, left)}px)`,
                    height: pos.h ? pos.h * viewportRatio : undefined,
                    transform:
                      `${pos.rotate ? `rotate(${pos.rotate}deg)` : ""} ${
                        pos.scale && pos.scale !== 1 ? `scale(${pos.scale})` : ""
                      }`.trim() || undefined,
                    zIndex: pos.z ?? 1,
                  }}
                >
                  <FrameElement node={el} device={device} viewportRatio={viewportRatio} />
                </div>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </DeviceContext.Provider>
  );
}
