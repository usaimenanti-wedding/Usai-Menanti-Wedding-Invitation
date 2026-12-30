import { useEffect, useRef, useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import { Upload, Trash2, Image as ImgIcon, Film, Music, Sparkles } from "lucide-react";
import { useAssets, type AssetMeta } from "../assets";
import { DECOR_LIBRARY, type DecorItem } from "../decor";
import type { ElementType } from "../types";

type Tab = "decor" | "image" | "video" | "audio";

function DraggableThumb({
  id, paletteType, propsOverride, children, onClick,
}: {
  id: string;
  paletteType: ElementType;
  propsOverride: Record<string, any>;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id,
    data: { paletteType, propsOverride },
  });
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={`group relative cursor-grab overflow-hidden rounded-xl bg-white/70 ring-1 ring-[var(--gold)]/15 transition hover:ring-[var(--gold)]/50 ${
        isDragging ? "opacity-40" : ""
      }`}
    >
      {children}
    </div>
  );
}

function DecorGrid() {
  return (
    <div className="grid grid-cols-2 gap-2">
      {DECOR_LIBRARY.map((d: DecorItem) => (
        <DraggableThumb
          key={d.id}
          id={`decor-${d.id}`}
          paletteType="decoration"
          propsOverride={{ src: d.src, width: 220 }}
        >
          <div className="aspect-square grid place-items-center p-2">
            <img src={d.src} alt={d.name} className="max-h-full max-w-full object-contain" draggable={false} />
          </div>
          <div className="px-2 py-1 text-[10px] uppercase tracking-widest text-foreground/60 truncate">{d.name}</div>
        </DraggableThumb>
      ))}
    </div>
  );
}

function AssetTab({ kind }: { kind: "image" | "video" | "audio" }) {
  const { assets, hydrate, upload, remove } = useAssets();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { hydrate(); }, [hydrate]);
  const filtered = assets.filter((a) => a.kind === kind);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files; if (!files?.length) return;
    setBusy(true); setErr(null);
    try { for (const f of Array.from(files)) await upload(f); }
    catch (e: any) { setErr(e.message || "Gagal upload"); }
    finally { setBusy(false); if (inputRef.current) inputRef.current.value = ""; }
  }

  const accept = kind === "image" ? "image/*" : kind === "video" ? "video/*" : "audio/*";
  const elementType: ElementType =
    kind === "image" ? "image" : kind === "video" ? "video" : "audio-bg";

  return (
    <div className="space-y-3">
      <button
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--gold)]/40 bg-white/40 py-3 text-sm hover:bg-white/70"
      >
        <Upload size={14} /> {busy ? "Uploading…" : `Upload ${kind === "audio" ? "musik" : kind}`}
      </button>
      <input ref={inputRef} type="file" accept={accept} multiple={kind !== "audio"} onChange={onFile} className="hidden" />
      {err && <div className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{err}</div>}
      {filtered.length === 0 && (
        <div className="rounded-xl border border-dashed border-[var(--gold)]/20 px-4 py-8 text-center text-xs text-foreground/50">
          Belum ada {kind === "audio" ? "musik" : kind}. Upload untuk mulai.
        </div>
      )}
      <div className={kind === "audio" ? "space-y-2" : "grid grid-cols-2 gap-2"}>
        {filtered.map((a) => (
          <AssetCard key={a.id} asset={a} elementType={elementType} onDelete={() => remove(a.id)} />
        ))}
      </div>
    </div>
  );
}

function AssetCard({
  asset, elementType, onDelete,
}: { asset: AssetMeta; elementType: ElementType; onDelete: () => void }) {
  if (asset.kind === "audio") {
    return (
      <DraggableThumb
        id={`asset-${asset.id}`}
        paletteType={elementType}
        propsOverride={{ src: asset.dataUrl, title: asset.name }}
      >
        <div className="flex items-center gap-3 p-3">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[var(--champagne)] to-[var(--blush)]">
            <Music size={16} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs">{asset.name}</div>
            <div className="text-[10px] text-foreground/50">{(asset.size / 1024 / 1024).toFixed(2)} MB</div>
          </div>
          <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="text-foreground/40 hover:text-red-500">
            <Trash2 size={13} />
          </button>
        </div>
      </DraggableThumb>
    );
  }
  return (
    <DraggableThumb
      id={`asset-${asset.id}`}
      paletteType={elementType}
      propsOverride={
        elementType === "image"
          ? { src: asset.dataUrl, alt: asset.name, width: 100 }
          : { src: asset.dataUrl, autoplay: false, controls: true, loop: true, muted: true }
      }
    >
      <div className="relative aspect-square bg-black/5">
        {asset.kind === "image" ? (
          <img src={asset.dataUrl} alt={asset.name} className="h-full w-full object-cover" draggable={false} />
        ) : (
          <video src={asset.dataUrl} className="h-full w-full object-cover" muted />
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100"
        >
          <Trash2 size={11} />
        </button>
      </div>
      <div className="truncate px-2 py-1 text-[10px] text-foreground/60">{asset.name}</div>
    </DraggableThumb>
  );
}

export function LibraryPanel() {
  const [tab, setTab] = useState<Tab>("decor");
  const tabs: { v: Tab; l: string; I: any }[] = [
    { v: "decor", l: "Dekorasi", I: Sparkles },
    { v: "image", l: "Gambar", I: ImgIcon },
    { v: "video", l: "Video", I: Film },
    { v: "audio", l: "Musik", I: Music },
  ];
  return (
    <div className="flex h-full flex-col">
      <div className="grid grid-cols-4 gap-1 px-3 pt-2">
        {tabs.map((t) => (
          <button
            key={t.v}
            onClick={() => setTab(t.v)}
            className={`flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-[10px] uppercase tracking-wider transition ${
              tab === t.v ? "bg-white text-foreground shadow-soft" : "text-foreground/50 hover:text-foreground"
            }`}
          >
            <t.I size={14} />
            {t.l}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        {tab === "decor" ? <DecorGrid /> : <AssetTab kind={tab} />}
      </div>
      <div className="border-t border-[var(--gold)]/15 px-3 py-2 text-[10px] text-foreground/50">
        Tip: drag thumbnail ke canvas untuk menambahkan elemen.
      </div>
    </div>
  );
}
