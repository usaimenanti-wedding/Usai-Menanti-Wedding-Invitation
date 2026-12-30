import { DEFAULT_LANDING, useLandingContent } from "@/lib/kb/siteContent";
import { usePublishedCatalog } from "@/lib/kb/landingCatalog";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
const DemoContext = createContext<() => void>(() => {});
export const useLandingDemo = () => useContext(DemoContext);

export function LandingDemoProvider({ children }: { children: ReactNode }) {
  const c = useLandingContent().data ?? DEFAULT_LANDING;
  const catalog = usePublishedCatalog();
  const demo = catalog.find((t) => t.slug === c.demoSlug) ?? catalog[0];
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
  }, [open]);
  return (
    <DemoContext.Provider value={() => setOpen(true)}>
      {children}
      <dialog
        ref={ref}
        className="kb-demo-dialog"
        aria-labelledby="kb-demo-title"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close();
        }}
      >
        <div className="kb-demo-heading">
          <div>
            <h2 id="kb-demo-title">{demo?.name ?? "Preview undangan"}</h2>
            <p>Pratinjau desain · pengiriman formulir dinonaktifkan</p>
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Tutup demo"
            autoFocus
          >
            <X size={20} />
          </button>
        </div>
        <div className="kb-demo-canvas">
          {open && (
            <iframe
              key={demo?.slug}
              src={`/template-preview/${encodeURIComponent(demo?.slug ?? c.demoSlug)}`}
              title={`Demo ${demo?.name ?? "undangan"}`}
              allow="autoplay"
              className="h-full w-full border-0"
            />
          )}
        </div>
      </dialog>
    </DemoContext.Provider>
  );
}
