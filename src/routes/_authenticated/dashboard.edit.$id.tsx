import { WeddingDateField } from "@/components/dashboard/WeddingDateField";
import { ResponsiveInvitationPreview } from "@/components/dashboard/ResponsiveInvitationPreview";
import { uploadMedia } from "@/lib/data/media";
import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Check,
  ExternalLink,
  ImageIcon,
  Loader2,
  Lock,
  Music,
  Upload,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import * as api from "@/lib/kb/api";
import { buildTemplateElements } from "@/lib/kb/catalog";
import { applyField, extractGroups, type ContentField } from "@/lib/kb/contentFields";
import type { PageDoc } from "@/builder/types";
import type { Invitation } from "@/lib/kb/types";
import { EmptyState, PageHeader, Panel } from "@/components/dashboard/primitives";
import type { PreviewView } from "@/components/public/PreviewView";
import { useGuests } from "@/lib/kb/hooks";

export const Route = createFileRoute("/_authenticated/dashboard/edit/$id")({
  head: () => ({
    meta: [
      { title: "Edit Isi Undangan — Usai Menanti" },
      {
        name: "description",
        content:
          "Ubah informasi dan media undangan, serta lihat pratinjau Cover dan Isi di Usai Menanti.",
      },
      { property: "og:title", content: "Edit Isi Undangan — Usai Menanti" },
      {
        property: "og:description",
        content: "Kelola isi undangan dan pratinjau pribadi di Usai Menanti.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SimpleEditor,
});

function toPage(inv: Invitation): PageDoc {
  let saved = inv.content as unknown;
  if (typeof saved === "string") {
    try {
      saved = JSON.parse(saved);
    } catch {
      saved = null;
    }
  }
  const s = saved as Partial<PageDoc> | null;
  if (s && Array.isArray(s.elements))
    return { ...(s as PageDoc), id: inv.id, slug: inv.slug, title: inv.title };
  return {
    id: inv.id,
    slug: inv.slug,
    title: inv.title,
    templateId: inv.template_slug,
    elements: buildTemplateElements(inv.template_slug),
    published: inv.status === "published",
    updatedAt: Date.now(),
  } as PageDoc;
}

function SimpleEditor() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const { data: invitation, isLoading } = useQuery({
    queryKey: ["invitation", id],
    queryFn: () => api.getInvitation(id),
  });
  const [page, setPage] = useState<PageDoc | null>(null);
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const [view, setView] = useState<PreviewView>("cover");
  const [previewGuestId, setPreviewGuestId] = useState("");
  const { data: guests = [] } = useGuests(id);
  const previewGuest = guests.find((guest) => guest.id === previewGuestId);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pending = useRef<{ id: string; page: PageDoc } | null>(null);
  const saveQueue = useRef<Promise<unknown>>(Promise.resolve());
  const persist = (saveId: string, content: PageDoc) => {
    const task=saveQueue.current.catch(()=>{}).then(()=>api.updateInvitation(saveId,{content:content as unknown as never}));
    saveQueue.current=task;
    return task;
  };
  useEffect(() => {
    setPage(null);
    setView("cover");
    setPreviewGuestId("");
  }, [id]);
  useEffect(() => {
    if (invitation && (!page || page.id !== invitation.id)) setPage(toPage(invitation));
  }, [invitation, page]);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      const last = pending.current;
      pending.current = null;
      if (last)
        void persist(last.id, last.page)
          .catch(() => toast.error("Perubahan terakhir belum tersimpan."));
    },
    [id],
  );
  const groups = useMemo(() => (page ? extractGroups(page) : []), [page]);

  const update = (f: ContentField, value: string, options?:{timeZone?:string}) => {
    if (!page) return;
    const next = applyField(page, f.elementId, f.path, value, options);
    setPage(next);
    pending.current = { id, page: next };
    setStatus("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      try {
        await persist(id, next);
        if (pending.current?.page === next) pending.current = null;
        if (!pending.current) setStatus("saved");
        qc.invalidateQueries({ queryKey: ["invitations"] });
      } catch {
        if (pending.current?.page === next) setStatus("error");
        toast.error("Gagal menyimpan perubahan. Coba lagi.");
      }
    }, 900);
  };

  if (isLoading || (invitation && !page)) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (!invitation || !page) {
    return (
      <EmptyState
        title="Undangan tidak ditemukan"
        description="Undangan ini tidak ada atau bukan milikmu."
      />
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/dashboard/invitations"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft size={14} /> Kembali ke undangan
      </Link>
      <PageHeader
        title="Edit Isi Undangan"
        description="Ganti foto, video, dan informasi undanganmu. Desain template tetap terjaga."
      />
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1">
          <Lock size={12} /> Desain dikunci oleh template
        </span>
        <span className="inline-flex items-center gap-1.5">
          {status === "saving" ? (
            <>
              <Loader2 size={12} className="animate-spin" /> Menyimpan…
            </>
          ) : status === "saved" ? (
            <>
              <Check size={12} /> Tersimpan
            </>
          ) : status === "error" ? (
            <button className="underline text-destructive" onClick={async()=>{
              const last=pending.current;if(!last)return;setStatus("saving");
              try{await persist(last.id,last.page);if(pending.current?.page===last.page){pending.current=null;setStatus("saved");}qc.invalidateQueries({queryKey:["invitations"]});}
              catch{setStatus("error");toast.error("Perubahan belum tersimpan. Coba lagi.");}
            }}>Gagal menyimpan · Coba lagi</button>
          ) : (
            "Perubahan tersimpan otomatis"
          )}
        </span>
        <button onClick={()=>setPreviewExpanded(true)} className="ml-auto rounded-full border border-border px-3 py-2 hover:bg-secondary">Lihat Preview</button>
        <a
          href={`/${invitation.slug}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 hover:text-foreground"
        >
          <ExternalLink size={12} /> Lihat undangan
        </a>
      </div>

      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-4">
          {groups.length === 0 && (
            <EmptyState
              title="Belum ada isian"
              description="Template ini belum memiliki bagian yang bisa diubah."
            />
          )}
          {groups.map((g) => (
            <Panel key={g.id}>
              <h3 className="mb-4 text-sm font-semibold">{g.title}</h3>
              {g.description && <p className="mb-4 text-sm text-muted-foreground">{g.description}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                {g.fields.map((f) => (
                  <FieldInput
                    key={f.key}
                    field={f}
                    invitationId={id}
                    onChange={(v, options) => update(f, v, options)}
                  />
                ))}
              </div>
            </Panel>
          ))}
        </div>
        <div className="min-w-0">
          <ResponsiveInvitationPreview page={page} view={view} onViewChange={setView} guest={previewGuest?.name ?? ""} guests={guests} guestId={previewGuestId} onGuestChange={setPreviewGuestId} expanded={previewExpanded} onExpandedChange={setPreviewExpanded}/>
        </div>
      </div>
    </div>
  );
}

function FieldInput({
  field,
  invitationId,
  onChange,
}: {
  field: ContentField;
  invitationId: string;
  onChange: (v: string, options?:{timeZone?:string}) => void;
}) {
  const [value, setValue] = useState(field.value);
  const [uploading, setUploading] = useState(false);
  useEffect(() => setValue(field.value), [field.value]);
  const isMedia = field.kind === "image" || field.kind === "video" || field.kind === "audio";
  const wide = field.kind === "textarea" || isMedia;
  const set = (v: string, options?:{timeZone?:string}) => {
    setValue(v);
    onChange(v, options);
  };

  const upload = async (file: File) => {
    setUploading(true);
    try {
      const media = await uploadMedia(file, invitationId);
      set(media.url);
      toast.success("Berkas berhasil diunggah.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mengunggah berkas.");
    } finally {
      setUploading(false);
    }
  };

  const accept =
    field.kind === "video" ? "video/*" : field.kind === "audio" ? "audio/*" : "image/*";
  const Icon = field.kind === "video" ? Video : field.kind === "audio" ? Music : ImageIcon;

  if(field.kind === "datetime") return <WeddingDateField value={value} displayValue={field.displayValue} timeZone={field.timeZone} onChange={(value,timeZone)=>set(value,{timeZone})}/>;
  return (
    <label className={`block space-y-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <span className="text-xs font-medium text-muted-foreground">{field.label}</span>
      {field.kind === "select" ? (
        <select value={value} onChange={e=>set(e.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm">
          {field.options?.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : isMedia ? (
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-background p-3">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted">
            {value && field.kind === "image" ? (
              <img src={value} alt="" className="h-full w-full object-cover" />
            ) : value && field.kind === "video" ? (
              <video src={value} className="h-full w-full object-cover" muted />
            ) : (
              <Icon size={20} className="text-muted-foreground" />
            )}
          </div>
          <div className="min-w-0 flex-1 text-xs text-muted-foreground">
            <p className="truncate">{value ? "Berkas terpasang" : "Belum ada berkas"}</p>
          </div>
          <span className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background transition hover:bg-primary">
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}{" "}
            Ganti
            <input
              aria-label={`Ganti ${field.label}`}
              type="file"
              accept={accept}
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) upload(f);
                e.target.value = "";
              }}
            />
          </span>
        </div>
      ) : field.kind === "textarea" ? (
        <textarea
          value={value}
          onChange={(e) => set(e.target.value)}
          rows={3}
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
        />
      ) : (
        <input
          value={value}
          onChange={(e) => set(e.target.value)}
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
        />
      )}
      {field.path.at(-1) === "mapsUrl" && <p className="text-xs text-muted-foreground">Buka Google Maps, pilih Bagikan → Salin link, lalu tempelkan tautannya di sini.</p>}
    </label>
  );
}
