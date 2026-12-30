import { isPinviteTemplate } from "@/builder/types";
import { applicationApi } from "@/lib/data/application-api";
import { demoStore } from "@/lib/data/client";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useBuilder, effectivePos, effectiveCanvas, effectiveStyle } from "@/builder/store";
import { RenderElement } from "@/builder/RenderElement";
import { DeviceContext } from "@/builder/DeviceContext";
import type { CanvasDoc, DeviceMode, PageDoc } from "@/builder/types";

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

function PublicFrameElement({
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
        border: p.borderWidth
          ? `${p.borderWidth}px solid ${p.borderColor || "#c9a55a"}`
          : undefined,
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
            <PublicFrameElement node={child} device={device} viewportRatio={viewportRatio} />
          </div>
        );
      })}
    </div>
  );
}

export const Route = createFileRoute("/u/$slug")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Undangan Pernikahan — Usai Menanti" },
      { name: "description", content: "Undangan pernikahan digital dari Usai Menanti." },
      { property: "og:title", content: "Undangan Pernikahan" },
      {
        property: "og:description",
        content: "Dengan penuh syukur, kami mengundangmu di hari bahagia kami.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PublicPage,
});

function PublicPage() {
  const { slug } = Route.useParams();
  const { pages, hydrate, hydrated } = useBuilder();
  const [remote, setRemote] = useState<PageDoc | null | undefined>(undefined);
  useEffect(() => {
    let active = true;
    setRemote(undefined);
    applicationApi
      .publicWorkspace(slug)
      .then((page) => {
        if (active) setRemote(page);
      })
      .catch(async () => {
        let page: PageDoc | null = null;
        const actor = demoStore.identity();
        if (actor?.role === "admin" && !actor.id.startsWith("demo-")) {
          try {
            const rows = await applicationApi.workspace();
            page = rows.find((r) => r.page.slug === slug)?.page ?? null;
          } catch {
            /* Private previews still require a server admin session. */
          }
        }
        if (active) setRemote(page);
      });
    hydrate().catch(() => {});
    return () => {
      active = false;
    };
  }, [slug, hydrate]);
  const page =
    remote ??
    (demoStore.identity()?.id.startsWith("demo-") ? pages.find((p) => p.slug === slug) : undefined);

  if (!hydrated || remote === undefined) {
    return (
      <div className="grid min-h-screen place-items-center bg-[var(--cream)] p-6 text-center text-foreground/60">
        Memuat undangan…
      </div>
    );
  }

  if (!page || (!page.published && demoStore.identity()?.role !== "admin")) {
    return (
      <div className="grid min-h-screen place-items-center bg-[var(--cream)] p-6 text-center">
        <div>
          <div className="font-display text-4xl">Undangan tidak ditemukan</div>
          <p className="mt-2 text-foreground/60">Periksa kembali tautan yang kamu buka.</p>
          <Link
            to="/"
            className="mt-6 inline-flex rounded-full bg-foreground text-background px-5 py-2 text-sm"
          >
            Kembali
          </Link>
        </div>
      </div>
    );
  }

  if (page.elements.length === 0) {
    return (
      <div className="grid min-h-screen place-items-center bg-[var(--cream)] p-6 text-center">
        <div>
          <div className="font-display text-4xl">Undangan masih kosong</div>
          <p className="mt-2 text-foreground/60">Tambahkan frame atau elemen dari editor admin.</p>
          <Link
            to="/admin"
            className="mt-6 inline-flex rounded-full bg-foreground text-background px-5 py-2 text-sm"
          >
            Buka Admin
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="invitation-theme min-h-screen overflow-x-hidden bg-[var(--cream)]">
      {page.canvas || page.elements.some((el) => el.pos) ? (
        <PublicFreeCanvas page={page} />
      ) : (
        <div className="w-full">
          {page.elements.map((el) => (
            <RenderElement key={el.id} node={el} />
          ))}
        </div>
      )}
      {!page.elements.some((element) => element.type === "template-pinvite-lumen") && (
        <footer className="py-10 text-center text-[10px] uppercase tracking-[0.3em] text-foreground/40">
          Made with ♥ on{" "}
          <Link to="/" className="underline">
            Usai Menanti
          </Link>
        </footer>
      )}
    </main>
  );
}

function PublicFreeCanvas({ page }: { page: PageDoc }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [viewportWidth, setViewportWidth] = useState(0);
  const device = useDevice();
  const canvas: CanvasDoc = effectiveCanvas(page, device);
  const fullPageTemplate =
    page.elements.length === 1 &&
    isPinviteTemplate(page.elements[0]?.type)
      ? page.elements[0]
      : undefined;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setViewportWidth(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const actualWidth = viewportWidth || canvas.width;
  const viewportRatio = actualWidth / Math.max(1, canvas.width);
  const renderedHeight = Math.max(1, canvas.height * viewportRatio);

  const sections = page.sections || [];
  const [activeSectionId, setActiveSectionId] = useState<string | null>(sections[0]?.id ?? null);

  useEffect(() => {
    if (!sections.length) return;
    setActiveSectionId((cur) => (cur && sections.some((s) => s.id === cur) ? cur : sections[0].id));
  }, [page.id, sections.length]);

  // "Buka Undangan" — real page transition between cover and content.
  useEffect(() => {
    if (!sections.length) return;
    const onOpen = (e: Event) => {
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
  }, [sections]);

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
              border: canvas.borderWidth
                ? `${canvas.borderWidth}px solid ${canvas.borderColor}`
                : undefined,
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
                      `${pos.rotate ? `rotate(${pos.rotate}deg)` : ""} ${pos.scale && pos.scale !== 1 ? `scale(${pos.scale})` : ""}`.trim() ||
                      undefined,
                    zIndex: pos.z ?? 1,
                  }}
                >
                  <PublicFrameElement node={el} device={device} viewportRatio={viewportRatio} />
                </div>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </DeviceContext.Provider>
  );
}
