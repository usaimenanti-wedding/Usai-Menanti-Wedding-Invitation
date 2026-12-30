import { Link } from "@tanstack/react-router";
import { Monitor, Tablet, Smartphone, Undo2, Redo2, Eye, Globe2, ChevronLeft, Sparkles, Save, RotateCcw } from "lucide-react";
import { useBuilder } from "../store";
import { BrandLogo } from "@/components/BrandLogo";

export function Toolbar() {
  const {
    device, setDevice, updateCanvas, undo, redo, saveStatus, pages, currentId,
    togglePublish, autoResponsive, saveNow, resetDeviceOverrides,
  } = useBuilder();
  const page = pages.find((p) => p.id === currentId);

  function setCanvasDevice(next: "desktop" | "tablet" | "mobile") {
    setDevice(next);
    // Only auto-init canvas dimensions for this device if no override exists yet.
    const hasOverride = !!page?.canvasByDevice?.[next];
    if (!hasOverride) {
      if (next === "desktop") updateCanvas({ width: 1440, height: 1024 });
      if (next === "tablet") updateCanvas({ width: 768, height: 1024 });
      if (next === "mobile") updateCanvas({ width: 430, height: 844 });
    }
  }

  return (
    <div className="grid h-16 shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-card px-3 lg:grid-cols-[minmax(220px,1fr)_auto_minmax(220px,1fr)] lg:px-4">
      <div className="flex items-center gap-3">
        <Link to="/admin" className="grid h-9 w-9 place-items-center rounded-full hover:bg-muted">
          <ChevronLeft size={16} />
        </Link>
        <BrandLogo compact />
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold leading-tight">{page?.title || "Editor"}</div>
          <div className="text-[10px] uppercase tracking-widest text-foreground/50">
            {saveStatus === "saving" ? "Menyimpan…" : saveStatus === "saved" ? "Tersimpan" : `Mode: ${device}`}
          </div>
        </div>
      </div>

      <div className="hidden items-center gap-2 lg:flex">
        <div className="flex items-center gap-1 rounded-full border border-border bg-background p-1">
          {[
            { v: "desktop", I: Monitor },
            { v: "tablet", I: Tablet },
            { v: "mobile", I: Smartphone },
          ].map((d) => (
            <button
              key={d.v}
              onClick={() => setCanvasDevice(d.v as "desktop" | "tablet" | "mobile")}
              className={`grid h-8 w-9 place-items-center rounded-full transition ${
                device === d.v ? "bg-foreground text-background" : "text-foreground/60 hover:text-foreground"
              }`}
              title={`Edit ${d.v}`}
            >
              <d.I size={15} />
            </button>
          ))}
        </div>
        <button
          onClick={() => {
            if (confirm("Otomatis Responsibilitas akan membuat layout Tablet & Mobile dari Desktop. Lanjut?")) {
              autoResponsive();
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-2 text-[11px] hover:bg-muted"
          title="Auto-generate layout Tablet & Mobile"
        >
          <Sparkles size={13} /> Auto Responsif
        </button>
        {device !== "desktop" && (
          <button
            onClick={() => confirm(`Reset override ${device} dan pakai layout Desktop?`) && resetDeviceOverrides()}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-2 text-[11px] hover:bg-muted"
            title={`Reset override ${device}`}
          >
            <RotateCcw size={13} /> Reset {device}
          </button>
        )}
      </div>

      <div className="flex items-center justify-end gap-1 lg:gap-2">
        <button onClick={undo} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/60" title="Undo">
          <Undo2 size={15} />
        </button>
        <button onClick={redo} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/60" title="Redo">
          <Redo2 size={15} />
        </button>
        <button
          onClick={saveNow}
          className="hidden items-center gap-1.5 rounded-full border border-border bg-background px-3 py-2 text-[11px] hover:bg-muted sm:inline-flex"
          title={`Simpan layout ${device}`}
        >
          <Save size={13} /> Simpan {device}
        </button>
        {page && (
          <Link
            to="/u/$slug"
            params={{ slug: page.slug }}
            target="_blank"
            className="hidden items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-xs hover:bg-muted sm:inline-flex"
          >
            <Eye size={14} /> Preview
          </Link>
        )}
        {page && (
          <button
            onClick={() => togglePublish(page.id)}
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background hover:bg-primary"
          >
            <Globe2 size={14} /> {page.published ? "Published" : "Publish"}
          </button>
        )}
      </div>
    </div>
  );
}
