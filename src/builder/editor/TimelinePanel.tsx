import { useEffect, useMemo, useRef, useState } from "react";
import { Play, ListOrdered, PlayCircle, Pause, Magnet, SkipBack } from "lucide-react";
import { findNode, useBuilder } from "../store";
import type { ElementNode } from "../types";

function flatten(nodes: ElementNode[], depth = 0): { node: ElementNode; depth: number }[] {
  return nodes.flatMap((node) => [
    { node, depth },
    ...flatten(node.children || [], depth + 1),
  ]);
}

function labelOf(node: ElementNode) {
  const text = node.props.text || node.props.title || [node.props.groom, node.props.bride].filter(Boolean).join(" & ");
  return text ? `${node.type} · ${String(text).slice(0, 24)}` : node.type;
}

function getDuration(node: ElementNode) {
  return node.advanced.durationMs
    ?? (node.advanced.duration === "fast" ? 400 : node.advanced.duration === "slow" ? 1200 : 700);
}

type DragState = {
  id: string;
  mode: "move" | "resize-r" | "resize-l";
  startX: number;
  origDelay: number;
  origDuration: number;
};

export function TimelinePanel() {
  const {
    pages, currentId, currentSectionId, selectedId, select, updateAdvanced,
    replayAnimation, replayAll, autoSequence, pushHistory, preview, setPreview,
  } = useBuilder();
  const page = pages.find((p) => p.id === currentId);

  const sections = page?.sections || [];
  const activeSection = currentSectionId || sections[0]?.id;
  const sectionElements = useMemo(() => {
    if (!page) return [];
    if (!sections.length) return page.elements;
    return page.elements.filter((el) => (el.sectionId || sections[0]?.id) === activeSection);
  }, [page, sections, activeSection]);

  const items = flatten(sectionElements);

  const totalMs = Math.max(2000, ...items.map(({ node }) => (node.advanced.delay || 0) + getDuration(node)));
  const timelineMs = Math.ceil((totalMs + 400) / 500) * 500;

  const [pxPerMs, setPxPerMs] = useState(0.18);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef(0);
  const playhead = preview.time;
  const playing = preview.playing;

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setPreview({ playing: false, scrubbing: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopPlayback = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    setPreview({ playing: false, scrubbing: false });
  };

  const playAll = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setPreview({ playing: true, scrubbing: true, time: 0 });
    startRef.current = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      if (elapsed >= timelineMs) {
        setPreview({ time: timelineMs, playing: false, scrubbing: false });
        rafRef.current = null;
        replayAll();
        return;
      }
      setPreview({ time: elapsed });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  // Bar dragging ---------------------------------------------------------
  const dragState = useRef<DragState | null>(null);

  const snapMs = (ms: number) => (preview.snap ? Math.round(ms / preview.snapMs) * preview.snapMs : Math.round(ms));

  const onBarPointerDown = (e: React.PointerEvent, node: ElementNode, mode: DragState["mode"]) => {
    e.stopPropagation();
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pushHistory();
    dragState.current = {
      id: node.id,
      mode,
      startX: e.clientX,
      origDelay: node.advanced.delay || 0,
      origDuration: getDuration(node),
    };
    select(node.id);
  };

  const onBarPointerMove = (e: React.PointerEvent) => {
    const st = dragState.current;
    if (!st) return;
    const dMs = (e.clientX - st.startX) / pxPerMs;
    if (st.mode === "move") {
      updateAdvanced(st.id, { delay: Math.max(0, snapMs(st.origDelay + dMs)) });
    } else if (st.mode === "resize-r") {
      updateAdvanced(st.id, { durationMs: Math.max(100, snapMs(st.origDuration + dMs)) });
    } else {
      const delay = Math.max(0, snapMs(st.origDelay + dMs));
      const end = st.origDelay + st.origDuration;
      updateAdvanced(st.id, { delay, durationMs: Math.max(100, end - delay) });
    }
  };

  const onBarPointerUp = (e: React.PointerEvent) => {
    if (dragState.current) {
      (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
      dragState.current = null;
    }
  };

  // Playhead scrubbing ---------------------------------------------------
  const scrubRef = useRef(false);
  const seekFromEvent = (clientX: number, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left + el.scrollLeft;
    setPreview({ time: Math.max(0, Math.min(timelineMs, x / pxPerMs)) });
  };

  const startScrub = (e: React.PointerEvent<HTMLDivElement>) => {
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    scrubRef.current = true;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    setPreview({ scrubbing: true, playing: false });
    seekFromEvent(e.clientX, el);
  };
  const moveScrub = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!scrubRef.current) return;
    seekFromEvent(e.clientX, e.currentTarget);
  };
  const endScrub = () => { scrubRef.current = false; };

  const trackWidth = timelineMs * pxPerMs;
  const ticks: number[] = [];
  for (let t = 0; t <= timelineMs; t += 500) ticks.push(t);

  return (
    <section className="h-64 shrink-0 border-t border-border bg-card">
      <div className="flex h-full flex-col">
        {/* Toolbar */}
        <div className="flex items-center justify-between border-b border-border px-4 py-2">
          <div>
            <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-primary">
              Timeline · {sections.find((s) => s.id === activeSection)?.name || "Halaman"}
            </div>
            <div className="text-xs text-foreground/55">
              {(timelineMs / 1000).toFixed(1)}s · Geser bar untuk waktu mulai, tarik ujungnya untuk durasi, seret ruler untuk preview frame.
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPreview({ snap: !preview.snap })}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs ring-1 transition ${
                 preview.snap ? "bg-muted ring-primary" : "bg-background ring-border"
              }`}
              title={`Snap ${preview.snapMs}ms`}
            >
              <Magnet size={13} /> {preview.snapMs}ms
            </button>
            <div className="flex items-center gap-1 rounded-full bg-white/70 px-2 py-1 text-[10px] ring-1 ring-[var(--gold)]/25">
              <span className="text-foreground/50">Zoom</span>
              <input
                type="range" min={0.05} max={0.6} step={0.01}
                value={pxPerMs}
                onChange={(e) => setPxPerMs(Number(e.target.value))}
                className="w-24 accent-[var(--gold)]"
              />
            </div>
            <button onClick={() => autoSequence(300)} className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-xs hover:bg-muted" title="Susun ulang delay otomatis">
              <ListOrdered size={13} /> Auto
            </button>
            <button onClick={() => replayAnimation(selectedId || undefined)} className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-xs hover:bg-muted">
              <Play size={13} /> Replay
            </button>
            <button
              onClick={() => { stopPlayback(); setPreview({ time: 0 }); replayAll(); }}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-xs hover:bg-muted"
              title="Reset playhead"
            >
              <SkipBack size={13} />
            </button>
            {playing ? (
              <button onClick={stopPlayback} className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-xs text-white">
                <Pause size={14} /> Stop
              </button>
            ) : (
              <button onClick={playAll} className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-xs text-background">
                <PlayCircle size={14} /> Play
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-[220px_1fr] overflow-hidden text-xs">
          {/* Track labels */}
          <div className="overflow-y-auto border-r border-[var(--gold)]/15">
            <div className="sticky top-0 z-10 flex h-7 items-center justify-between border-b border-[var(--gold)]/15 bg-[var(--cream)]/95 px-3 text-[10px] uppercase tracking-widest text-foreground/45">
              <span>Tracks</span>
              <span className="tabular-nums normal-case tracking-normal text-[var(--gold)]">{(playhead / 1000).toFixed(2)}s</span>
            </div>
            {items.length === 0 ? (
              <div className="px-4 py-8 text-foreground/45">Belum ada elemen di halaman ini.</div>
            ) : items.map(({ node, depth }) => {
              const active = selectedId === node.id;
              return (
                <button
                  key={node.id}
                  onClick={() => select(node.id)}
                  className={`block h-9 w-full truncate border-b border-[var(--gold)]/10 px-3 text-left text-[11px] transition ${active ? "bg-[var(--gold)]/15 text-foreground" : "text-foreground/65 hover:bg-white/60"}`}
                  style={{ paddingLeft: 12 + depth * 14 }}
                  title={labelOf(node)}
                >
                  {labelOf(node)}
                </button>
              );
            })}
          </div>

          {/* Timeline area */}
          <div className="relative overflow-auto">
            <div style={{ width: Math.max(trackWidth + 40, 400), position: "relative" }}>
              {/* Ruler (scrub surface) */}
              <div
                onPointerDown={startScrub}
                onPointerMove={moveScrub}
                onPointerUp={endScrub}
                onPointerCancel={endScrub}
                className="sticky top-0 z-10 h-7 cursor-ew-resize touch-none border-b border-[var(--gold)]/15 bg-[var(--cream)]/95"
              >
                <div className="relative h-full" style={{ width: trackWidth }}>
                  {ticks.map((t) => (
                    <div key={t} className="absolute top-0 h-full text-[9px] text-foreground/50" style={{ left: t * pxPerMs }}>
                      <div className="h-2 w-px bg-[var(--gold)]/40" />
                      <div className="mt-0.5 -translate-x-1/2 whitespace-nowrap">
                        {(t / 1000).toFixed(t % 1000 === 0 ? 0 : 1)}s
                      </div>
                    </div>
                  ))}
                  <div className="absolute top-0 h-full w-0.5 bg-[var(--gold)]" style={{ left: playhead * pxPerMs }}>
                    <div className="absolute -left-[5px] top-0 h-3 w-3 rounded-sm bg-[var(--gold)]" />
                  </div>
                </div>
              </div>

              {/* Rows */}
              <div className="relative">
                {items.map(({ node }) => {
                  const f = page && findNode(page.elements, node.id);
                  const latest = f?.node || node;
                  const start = latest.advanced.delay || 0;
                  const duration = getDuration(latest);
                  const left = start * pxPerMs;
                  const width = Math.max(20, duration * pxPerMs);
                  const active = selectedId === node.id;
                  const done = playhead >= start + duration;
                  return (
                    <div key={node.id} className="relative h-9 border-b border-[var(--gold)]/10" style={{ width: trackWidth }}>
                      {ticks.map((t) => (
                        <div key={t} className="absolute top-0 h-full w-px bg-[var(--gold)]/10" style={{ left: t * pxPerMs }} />
                      ))}
                      <div
                        onPointerDown={(e) => onBarPointerDown(e, latest, "move")}
                        onPointerMove={onBarPointerMove}
                        onPointerUp={onBarPointerUp}
                        onDoubleClick={() => replayAnimation(node.id)}
                        className={`group absolute top-1/2 flex h-6 -translate-y-1/2 cursor-grab touch-none items-center overflow-hidden rounded-md text-[10px] text-white shadow-sm active:cursor-grabbing ${active ? "ring-2 ring-[var(--gold)]" : ""}`}
                        style={{
                          left, width,
                          opacity: done ? 0.65 : 1,
                          background: active
                            ? "linear-gradient(135deg,var(--gold),var(--rose))"
                            : "linear-gradient(135deg,rgba(201,165,90,0.85),rgba(217,152,140,0.85))",
                        }}
                        title={`${latest.advanced.animation || "none"} · start ${Math.round(start)}ms · durasi ${Math.round(duration)}ms`}
                      >
                        <div
                          onPointerDown={(e) => onBarPointerDown(e, latest, "resize-l")}
                          onPointerMove={onBarPointerMove}
                          onPointerUp={onBarPointerUp}
                          className="absolute left-0 top-0 h-full w-2 cursor-ew-resize bg-white/30 group-hover:bg-white/60"
                        />
                        <span className="truncate px-3">{Math.round(start)} · {Math.round(duration)}ms</span>
                        <div
                          onPointerDown={(e) => onBarPointerDown(e, latest, "resize-r")}
                          onPointerMove={onBarPointerMove}
                          onPointerUp={onBarPointerUp}
                          className="absolute right-0 top-0 h-full w-2 cursor-ew-resize bg-white/30 group-hover:bg-white/60"
                        />
                      </div>
                    </div>
                  );
                })}

                {/* Playhead line */}
                <div className="pointer-events-none absolute top-0 z-20 h-full w-0.5 bg-[var(--gold)]" style={{ left: playhead * pxPerMs }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
