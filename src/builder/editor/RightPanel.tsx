import { WeddingDateField } from "@/components/dashboard/WeddingDateField";
import { defaultUltraMewahNames } from "../templates/PinviteUltraMewah";
import { defaultSelaProps } from "../templates/Sela";
import { extractGroups, applyField } from "@/lib/kb/contentFields";
import type { PageDoc } from "../types";
import { defaultPinviteMinimalisProps, type PinviteMinimalisProps } from "../templates/PinviteMinimalis";
import { defaultPinviteDianiCinematicProps } from "../templates/PinviteDianiCinematic";
import { useBuilder, effectiveCanvas, effectivePos, effectiveStyle, findNode } from "../store";
import type { CanvasDoc, ElementNode, ElementStyle, AnimationType, FreePos } from "../types";
import { useState } from "react";
import { useAssets } from "../assets";
import { defaultPinviteProps, type PinviteProps } from "../templates/PinviteDelia";
import { defaultAyuDimasProps, AyuDimasProps } from "../templates/AyuDimas";
import { INVITATION_FONTS, type InvitationFont } from "../fonts";
import { ChevronDown, ChevronRight } from "lucide-react";


function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-foreground/60">{label}</span>
      {children}
    </label>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
    />
  );
}

function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={3}
      {...props}
      className="w-full border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
    />
  );
}

function Select({ value, onChange, options }: { value: any; onChange: (v: string) => void; options: { v: string; l: string }[] }) {
  return (
    <select
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      className="w-full border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
    >
      {options.map((o) => (
        <option key={o.v} value={o.v}>
          {o.l}
        </option>
      ))}
    </select>
  );
}

function Slider({ value, onChange, min = 0, max = 200, step = 1 }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number }) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value ?? 0}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1 accent-[var(--gold)]"
      />
      <input
        type="number"
        value={value ?? 0}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-16 border border-border bg-background px-2 py-1 text-xs"
      />
    </div>
  );
}

function Color({ value, onChange }: { value?: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={value || "#000000"}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-12 cursor-pointer rounded-md border border-[var(--gold)]/20 bg-white/80"
      />
      <Input value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder="#000000 / linear-gradient(...)" />
    </div>
  );
}

/** Button inspector — fully freeform (no preset sizes). */
function ButtonContent({ node }: { node: ElementNode }) {
  const { updateProps, updateStyle, pages, currentId, device } = useBuilder();
  const p = node.props;
  const s = effectiveStyle(node, device);
  const set = (patch: Record<string, any>) => updateProps(node.id, patch);
  const setS = (patch: Partial<ElementStyle>) => updateStyle(node.id, patch);
  const sections = pages.find((pg) => pg.id === currentId)?.sections || [];
  const action = p.action || (p.url && p.url !== "#" ? "url" : "open-invitation");
  return (
    <div className="space-y-4">
      <Field label="Text"><Input value={p.text || ""} onChange={(e) => set({ text: e.target.value })} /></Field>
      <Field label="Icon (emoji, opsional)"><Input value={p.icon || ""} onChange={(e) => set({ icon: e.target.value })} placeholder="✉" /></Field>
      <Field label="Aksi">
        <Select value={action} onChange={(v) => set({ action: v })} options={[
          { v: "open-invitation", l: "Buka Undangan (pindah halaman)" },
          { v: "url", l: "Buka URL" },
          { v: "scroll", l: "Scroll ke section" },
          { v: "none", l: "Tidak ada" },
        ]} />
      </Field>
      {action === "open-invitation" && (
        <Field label="Halaman tujuan">
          <Select value={p.targetSectionId || ""} onChange={(v) => set({ targetSectionId: v || null })} options={[
            { v: "", l: "Halaman berikutnya" },
            ...sections.map((x) => ({ v: x.id, l: x.name })),
          ]} />
        </Field>
      )}
      {action === "url" && (
        <>
          <Field label="URL"><Input value={p.url || ""} onChange={(e) => set({ url: e.target.value })} /></Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!p.newTab} onChange={(e) => set({ newTab: e.target.checked })} />
            Buka di tab baru
          </label>
        </>
      )}
      <div className="space-y-3 border-t border-[var(--gold)]/15 pt-3">
        <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--gold)]">Gaya Tombol</div>
        <Field label="Font Size (px)"><Slider value={s.fontSize ?? 14} onChange={(v) => setS({ fontSize: v })} min={6} max={200} /></Field>
        <Field label="Font Weight"><Slider value={s.fontWeight ?? 400} onChange={(v) => setS({ fontWeight: v })} min={100} max={900} step={100} /></Field>
        <Field label="Letter Spacing"><Slider value={s.letterSpacing ?? 0} onChange={(v) => setS({ letterSpacing: v })} min={-5} max={30} step={0.5} /></Field>
        <Field label="Huruf">
          <Select value={s.textTransform || "none"} onChange={(v) => setS({ textTransform: v as any })} options={[
            { v: "none", l: "Normal" }, { v: "uppercase", l: "UPPERCASE" }, { v: "lowercase", l: "lowercase" }, { v: "capitalize", l: "Capitalize" },
          ]} />
        </Field>
        <Field label="Padding X"><Slider value={p.padX ?? 20} onChange={(v) => set({ padX: v })} min={0} max={120} /></Field>
        <Field label="Padding Y"><Slider value={p.padY ?? 10} onChange={(v) => set({ padY: v })} min={0} max={120} /></Field>
        <Field label="Radius"><Slider value={s.borderRadius ?? 0} onChange={(v) => setS({ borderRadius: v, radiusCorners: undefined })} min={0} max={200} /></Field>
        <Field label="Border Width"><Slider value={s.borderWidth ?? 0} onChange={(v) => setS({ borderWidth: v })} min={0} max={20} /></Field>
        <Field label="Border Color"><Color value={s.borderColor} onChange={(v) => setS({ borderColor: v })} /></Field>
        <Field label="Background"><Color value={s.background} onChange={(v) => setS({ background: v })} /></Field>
        <Field label="Text Color"><Color value={s.color} onChange={(v) => setS({ color: v })} /></Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!p.wrap} onChange={(e) => set({ wrap: e.target.checked })} />
          Izinkan teks turun baris
        </label>
      </div>
    </div>
  );
}

/** Image inspector — crop, zoom, focal point, shape mask. */
function ImageContent({ node }: { node: ElementNode }) {
  const { updateProps, updateStyle, device } = useBuilder();
  const p = node.props;
  const s = effectiveStyle(node, device);
  const set = (patch: Record<string, any>) => updateProps(node.id, patch);
  const setS = (patch: Partial<ElementStyle>) => updateStyle(node.id, patch);
  return (
    <div className="space-y-4">
      <Field label="Image URL (atau drag dari Library)"><Input value={p.src || ""} onChange={(e) => set({ src: e.target.value })} /></Field>
      <Field label="Alt"><Input value={p.alt || ""} onChange={(e) => set({ alt: e.target.value })} /></Field>
      <Field label="Bentuk / Mask">
        <Select value={p.shape || "rect"} onChange={(v) => set({ shape: v })} options={[
          { v: "rect", l: "Kotak / Rounded" },
          { v: "circle", l: "Lingkaran" },
          { v: "oval", l: "Oval" },
          { v: "squircle", l: "Squircle" },
          { v: "arch", l: "Arch (lengkung atas)" },
          { v: "diamond", l: "Diamond" },
          { v: "hexagon", l: "Hexagon" },
        ]} />
      </Field>
      {(p.shape || "rect") === "rect" && (
        <Field label="Radius"><Slider value={s.borderRadius ?? 0} onChange={(v) => setS({ borderRadius: v })} min={0} max={300} /></Field>
      )}
      <Field label="Crop / Fit">
        <Select value={p.fit || "cover"} onChange={(v) => set({ fit: v })} options={[
          { v: "cover", l: "Cover (crop isi)" }, { v: "contain", l: "Contain" }, { v: "fill", l: "Fill (stretch)" },
        ]} />
      </Field>
      <Field label="Zoom"><Slider value={p.zoom ?? 1} onChange={(v) => set({ zoom: v })} min={0.5} max={4} step={0.01} /></Field>
      <Field label="Fokus X (%)"><Slider value={p.focalX ?? 50} onChange={(v) => set({ focalX: v })} min={0} max={100} /></Field>
      <Field label="Fokus Y (%)"><Slider value={p.focalY ?? 50} onChange={(v) => set({ focalY: v })} min={0} max={100} /></Field>
      <Field label="Geser X (px)"><Slider value={p.offsetX ?? 0} onChange={(v) => set({ offsetX: v })} min={-400} max={400} /></Field>
      <Field label="Geser Y (px)"><Slider value={p.offsetY ?? 0} onChange={(v) => set({ offsetY: v })} min={-400} max={400} /></Field>
      <Field label="Border Width"><Slider value={s.borderWidth ?? 0} onChange={(v) => setS({ borderWidth: v })} min={0} max={20} /></Field>
      <Field label="Border Color"><Color value={s.borderColor} onChange={(v) => setS({ borderColor: v })} /></Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={!!p.grayscale} onChange={(e) => set({ grayscale: e.target.checked })} />
        Grayscale
      </label>
      <p className="text-[10px] text-foreground/50">Ukuran foto mengikuti kotak elemen — resize bebas lewat handle di canvas atau tab Position.</p>
    </div>
  );
}

/** URL field + upload dari device (image / video / audio). */
function Media({
  value,
  onChange,
  accept = "image/*",
  placeholder = "https://… atau upload",
}: {
  value?: string;
  onChange: (v: string) => void;
  accept?: string;
  placeholder?: string;
}) {
  const upload = useAssets((s) => s.upload);
  const [busy, setBusy] = useState(false);
  return (
    <div className="space-y-1">
      <div className="flex gap-2">
        <Input value={value || ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
        <label className="shrink-0 cursor-pointer rounded-lg border border-[var(--gold)]/30 px-3 py-2 text-xs">
          {busy ? "…" : "Upload"}
          <input
            type="file"
            accept={accept}
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              setBusy(true);
              try {
                const meta = await upload(f);
                if (meta) onChange(meta.dataUrl);
              } catch (err: any) {
                alert(err?.message || "Upload gagal");
              } finally {
                setBusy(false);
              }
            }}
          />
        </label>
      </div>
      {value && accept.startsWith("image") && (
        <img src={value} alt="" className="h-20 w-full rounded-lg object-cover" />
      )}
    </div>
  );
}

/** Accordion group — didefinisikan di module scope supaya input tidak kehilangan fokus saat mengetik. */
function AccGroup({
  id, title, open, setOpen, children,
}: { id: string; title: string; open: string; setOpen: (v: string) => void; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-[var(--gold)]/20">
      <button
        onClick={() => setOpen(open === id ? "" : id)}
        className="flex w-full items-center justify-between px-3 py-2 text-left text-[11px] uppercase tracking-[0.18em]"
      >
        {title}
        {open === id ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </button>
      {open === id && <div className="space-y-3 border-t border-[var(--gold)]/15 p-3">{children}</div>}
    </div>
  );
}

/** Editor lengkap untuk template Pinvite (Banyu & Pramesti). */
function PinviteContent({ node }: { node: ElementNode }) {
  const { updateProps } = useBuilder();
  const data: Partial<PinviteProps> = node.props.data || {};
  const p = { ...defaultPinviteProps, ...data } as PinviteProps;
  const set = (patch: Partial<PinviteProps>) => updateProps(node.id, { data: { ...data, ...patch } });
  const [open, setOpen] = useState<string>("cover");
  const list = <T,>(items: T[], onChange: (v: T[]) => void, empty: T, render: (it: T, up: (patch: Partial<T>) => void) => React.ReactNode) => (
    <div className="space-y-3">
      {items.map((it, i) => (
        <div key={i} className="space-y-2 rounded-lg bg-[var(--gold)]/5 p-2">
          {render(it, (patch) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x))))}
          <button className="text-[10px] text-red-500" onClick={() => onChange(items.filter((_, j) => j !== i))}>Hapus</button>
        </div>
      ))}
      <button className="w-full rounded-lg border border-dashed border-[var(--gold)]/40 py-1.5 text-xs" onClick={() => onChange([...items, empty])}>+ Tambah</button>
    </div>
  );

  return (
    <div className="space-y-2">
      <AccGroup open={open} setOpen={setOpen} id="cover" title="Cover">
        <Field label="Nama Tamu"><Input value={p.guestName || ""} onChange={(e) => set({ guestName: e.target.value })} /></Field>
        <Field label="Foto Cover"><Media value={p.coverImage} onChange={(v) => set({ coverImage: v })} /></Field>
        <Field label="Video Cover (opsional)"><Media value={p.coverVideo} accept="video/*" onChange={(v) => set({ coverVideo: v })} /></Field>
      </AccGroup>

      <AccGroup open={open} setOpen={setOpen} id="couple" title="Mempelai">
        <Field label="Nama Pria"><Input value={p.groom} onChange={(e) => set({ groom: e.target.value })} /></Field>
        <Field label="Nama Lengkap Pria"><Input value={p.groomFull} onChange={(e) => set({ groomFull: e.target.value })} /></Field>
        <Field label="Orang Tua Pria"><Textarea value={p.groomParents} onChange={(e) => set({ groomParents: e.target.value })} /></Field>
        <Field label="Instagram Pria"><Input value={p.groomIg || ""} onChange={(e) => set({ groomIg: e.target.value })} /></Field>
        <Field label="Foto Pria"><Media value={p.groomPhoto} onChange={(v) => set({ groomPhoto: v })} /></Field>
        <Field label="Nama Wanita"><Input value={p.bride} onChange={(e) => set({ bride: e.target.value })} /></Field>
        <Field label="Nama Lengkap Wanita"><Input value={p.brideFull} onChange={(e) => set({ brideFull: e.target.value })} /></Field>
        <Field label="Orang Tua Wanita"><Textarea value={p.brideParents} onChange={(e) => set({ brideParents: e.target.value })} /></Field>
        <Field label="Instagram Wanita"><Input value={p.brideIg || ""} onChange={(e) => set({ brideIg: e.target.value })} /></Field>
        <Field label="Foto Wanita"><Media value={p.bridePhoto} onChange={(v) => set({ bridePhoto: v })} /></Field>
      </AccGroup>

      <AccGroup open={open} setOpen={setOpen} id="date" title="Tanggal & Ayat">
        <Field label="Tanggal Panjang"><Input value={p.dateLong} onChange={(e) => set({ dateLong: e.target.value })} /></Field>
        <Field label="Tanggal Pendek"><Input value={p.dateShort} onChange={(e) => set({ dateShort: e.target.value })} /></Field>
        <Field label="Tahun"><Input value={p.year} onChange={(e) => set({ year: e.target.value })} /></Field>
        <Field label="Target Countdown">
          <Input type="datetime-local" value={(p.targetDate || "").slice(0, 16)} onChange={(e) => set({ targetDate: e.target.value })} />
        </Field>
        <Field label="Ayat / Doa"><Textarea rows={5} value={p.ayat || ""} onChange={(e) => set({ ayat: e.target.value })} /></Field>
        <Field label="Quote"><Textarea value={p.quote || ""} onChange={(e) => set({ quote: e.target.value })} /></Field>
      </AccGroup>

      {(["akad", "resepsi"] as const).map((k) => (
        <AccGroup open={open} setOpen={setOpen} key={k} id={k} title={k === "akad" ? "Akad Nikah" : "Resepsi"}>
          {(["date", "time", "venue", "address", "mapsUrl"] as const).map((f) => (
            <Field key={f} label={f}>
              <Input value={(p as any)[k][f] || ""} onChange={(e) => set({ [k]: { ...(p as any)[k], [f]: e.target.value } } as any)} />
            </Field>
          ))}
        </AccGroup>
      ))}

      <AccGroup open={open} setOpen={setOpen} id="story" title="Love Story">
        {list(p.stories, (v) => set({ stories: v }), { title: "Judul", text: "Cerita" }, (it, up) => (
          <>
            <Input value={it.title} onChange={(e) => up({ title: e.target.value })} />
            <Textarea value={it.text} onChange={(e) => up({ text: e.target.value })} />
          </>
        ))}
      </AccGroup>

      <AccGroup open={open} setOpen={setOpen} id="gallery" title="Galeri & Dresscode">
        <Field label="Foto Galeri (1 URL per baris)">
          <Textarea rows={6} value={(p.gallery || []).join("\n")} onChange={(e) => set({ gallery: e.target.value.split("\n").filter(Boolean) })} />
        </Field>
        <Field label="Tambah Foto dari Device"><Media value="" onChange={(v) => set({ gallery: [...(p.gallery || []), v] })} /></Field>
        <Field label="Warna Dresscode">
          <div className="flex flex-wrap gap-2">
            {(p.dresscodeColors || []).map((c, i) => (
              <input
                key={i}
                type="color"
                value={c}
                onChange={(e) => set({ dresscodeColors: (p.dresscodeColors || []).map((x, j) => (j === i ? e.target.value : x)) })}
                className="h-8 w-8 rounded"
              />
            ))}
            <button className="rounded border border-dashed border-[var(--gold)]/40 px-2 text-xs" onClick={() => set({ dresscodeColors: [...(p.dresscodeColors || []), "#c9a55a"] })}>+</button>
            <button className="rounded border border-dashed border-red-300 px-2 text-xs text-red-500" onClick={() => set({ dresscodeColors: (p.dresscodeColors || []).slice(0, -1) })}>−</button>
          </div>
        </Field>
      </AccGroup>

      <AccGroup open={open} setOpen={setOpen} id="gift" title="Wedding Gift">
        {list(p.accounts, (v) => set({ accounts: v }), { bank: "BCA", number: "", name: "" }, (it, up) => (
          <>
            <Input value={it.bank} placeholder="Bank" onChange={(e) => up({ bank: e.target.value })} />
            <Input value={it.number} placeholder="No. Rekening" onChange={(e) => up({ number: e.target.value })} />
            <Input value={it.name} placeholder="Atas Nama" onChange={(e) => up({ name: e.target.value })} />
          </>
        ))}
        <Field label="Alamat Kirim Kado"><Textarea value={p.giftAddress || ""} onChange={(e) => set({ giftAddress: e.target.value })} /></Field>
        {list(p.giftRegistry || [], (v) => set({ giftRegistry: v }), { image: "", title: "", price: "" }, (it, up) => (
          <>
            <Input value={it.title} placeholder="Nama Barang" onChange={(e) => up({ title: e.target.value })} />
            <Input value={it.price} placeholder="Harga" onChange={(e) => up({ price: e.target.value })} />
            <Media value={it.image} onChange={(v) => up({ image: v })} />
          </>
        ))}
      </AccGroup>

      <AccGroup open={open} setOpen={setOpen} id="wishes" title="Ucapan">
        {list(p.wishes, (v) => set({ wishes: v }), { name: "", time: "baru saja", text: "" }, (it, up) => (
          <>
            <Input value={it.name} placeholder="Nama" onChange={(e) => up({ name: e.target.value })} />
            <Input value={it.time} placeholder="Waktu" onChange={(e) => up({ time: e.target.value })} />
            <Textarea value={it.text} onChange={(e) => up({ text: e.target.value })} />
          </>
        ))}
      </AccGroup>

      <AccGroup open={open} setOpen={setOpen} id="music" title="Musik & Footer">
        <Field label="Musik"><Media value={p.musicSrc} accept="audio/*" onChange={(v) => set({ musicSrc: v })} /></Field>
        <Field label="Judul Musik"><Input value={p.musicTitle || ""} onChange={(e) => set({ musicTitle: e.target.value })} /></Field>
        <Field label="Brand Footer"><Input value={p.brand || ""} onChange={(e) => set({ brand: e.target.value })} /></Field>
      </AccGroup>
    </div>
  );
}

function PinviteVariantContent({ node }: { node: ElementNode }) {
  const updateProps = useBuilder((state) => state.updateProps);
  const page: PageDoc = { id: node.id, slug: node.id, title: "", elements: [node], published: false, updatedAt: 0 };
  const [open, setOpen] = useState("Cover");

  return extractGroups(page).map(({ id, title, fields }) => (
    <AccGroup key={id} open={open} setOpen={setOpen} id={title} title={title}>
      {fields.map((field) => {
        const change = (value: string, options?:{timeZone?:string}) =>
          updateProps(node.id, applyField(page, node.id, field.path, value, options).elements[0].props);
        if(field.kind === "datetime") return <WeddingDateField key={field.key} value={field.value} displayValue={field.displayValue} timeZone={field.timeZone} onChange={(value,timeZone)=>change(value,{timeZone})}/>;
        return (
          <Field key={field.key} label={field.label}>
            {field.kind === "select" ? (
              <select value={field.value} onChange={event=>change(event.target.value)} className="w-full rounded border p-2 text-sm">
                {field.options?.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            ) : field.kind === "image" || field.kind === "audio" || field.kind === "video" ? (
              <Media value={field.value} accept={field.kind + "/*"} onChange={change} />
            ) : field.kind === "textarea" ? (
              <Textarea value={field.value} onChange={(event) => change(event.target.value)} />
            ) : (
              <Input value={field.value} onChange={(event) => change(event.target.value)} />
            )}
          </Field>
        );
      })}
    </AccGroup>
  ));
}

/** Editor konten Ayu & Dimas dan varian undangan yang memakai struktur data serupa. */
export function AyuDimasContent({ node }: { node: ElementNode }) {
  const { updateProps } = useBuilder();
  const data: Partial<AyuDimasProps> = node.props.data || {};
  const p = { ...(node.type === "template-pinvite-ultra-mewah" ? defaultUltraMewahNames : node.type === "template-sela" ? defaultSelaProps : node.type === "template-pinvite-minimalis" ? defaultPinviteMinimalisProps : node.type === "template-pinvite-diani-cinematic" ? defaultPinviteDianiCinematicProps : defaultAyuDimasProps), ...data } as AyuDimasProps & Partial<PinviteMinimalisProps>;

  const set = (patch: Partial<AyuDimasProps> | Partial<PinviteMinimalisProps>) =>
    updateProps(node.id, { data: { ...data, ...patch } });

  const [open, setOpen] = useState<string>("cover");

  // Helper renderer untuk list / array items
  const list = <T,>(
    items: T[] = [],
    onChange: (v: T[]) => void,
    empty: T,
    render: (it: T, up: (patch: Partial<T>) => void) => React.ReactNode
  ) => (
    <div className="space-y-3">
      {items.map((it, i) => (
        <div key={i} className="space-y-2 rounded-lg bg-[var(--gold)]/5 p-2 ring-1 ring-white/10">
          {render(it, (patch) =>
            onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)))
          )}
          <button
            type="button"
            className="text-[10px] text-red-500 hover:underline"
            onClick={() => onChange(items.filter((_, j) => j !== i))}
          >
            Hapus Item
          </button>
        </div>
      ))}
      <button
        type="button"
        className="w-full rounded-lg border border-dashed border-[var(--gold)]/40 py-1.5 text-xs text-[var(--gold)] hover:bg-[var(--gold)]/10"
        onClick={() => onChange([...items, empty])}
      >
        + Tambah Item
      </button>
    </div>
  );

  return (
    <div className="space-y-2 text-xs">
      {/* ── COVER & HERO BACKGROUND ── */}
      {node.type === "template-pinvite-minimalis" && (
        <AccGroup open={open} setOpen={setOpen} id="minimalis-extra" title="Detail Minimalis">
          <Field label="Referensi ayat"><Input value={p.ayatRef || ""} onChange={e => set({ ayatRef: e.target.value })} /></Field>
          <Field label="Foto kutipan"><Media value={p.quoteImage || ""} accept="image/*" onChange={v => set({ quoteImage: v })} /></Field>
          <Field label="Kutipan Save the Date"><Textarea value={p.saveTheDateQuote || ""} onChange={e => set({ saveTheDateQuote: e.target.value })} /></Field>
          <Field label="Tautan kalender"><Input value={p.calendarUrl || ""} onChange={e => set({ calendarUrl: e.target.value })} /></Field>
          <Field label="Tautan photobooth"><Input value={p.photoboothUrl || ""} onChange={e => set({ photoboothUrl: e.target.value })} /></Field>
          <Field label="Video galeri"><Media value={p.galleryVideoUrl || ""} accept="video/*" onChange={v => set({ galleryVideoUrl: v })} /></Field>
          <Field label="Kutipan galeri"><Textarea value={p.galleryQuote || ""} onChange={e => set({ galleryQuote: e.target.value })} /></Field>
        </AccGroup>
      )}
      <AccGroup open={open} setOpen={setOpen} id="cover" title="Cover & Hero Background">
        <Field label="Nama Tamu">
          <Input value={p.guestName || ""} onChange={(e) => set({ guestName: e.target.value })} />
        </Field>
        <Field label="Foto Cover (Pop-up)">
          <Media value={p.coverImage} onChange={(v) => set({ coverImage: v })} />
        </Field>
        <Field label="Hero Background Image (Di balik Cover)">
          <Media value={p.heroBgImage || ""} onChange={(v) => set({ heroBgImage: v })} />
        </Field>
        <Field label="Side Image (Foto Samping Fixed Desktop)">
          <Media value={p.sideImage || ""} onChange={(v) => set({ sideImage: v })} />
        </Field>
      </AccGroup>

      {/* ── MEMPELAI ── */}
      <AccGroup open={open} setOpen={setOpen} id="couple" title="Mempelai (Bride & Groom)">
        <div className="font-semibold text-white/80">Pengantin Wanita (Bride)</div>
        <Field label="Nama Panggilan Wanita">
          <Input value={p.bride} onChange={(e) => set({ bride: e.target.value })} />
        </Field>
        <Field label="Nama Lengkap Wanita">
          <Input value={p.brideFull} onChange={(e) => set({ brideFull: e.target.value })} />
        </Field>
        <Field label="Orang Tua Wanita">
          <Textarea rows={3} value={p.brideParents} onChange={(e) => set({ brideParents: e.target.value })} />
        </Field>
        <Field label="Instagram Wanita">
          <Input value={p.brideIg || ""} onChange={(e) => set({ brideIg: e.target.value })} />
        </Field>
        <Field label="Foto Wanita">
          <Media value={p.bridePhoto} onChange={(v) => set({ bridePhoto: v })} />
        </Field>

        <hr className="my-3 border-white/10" />

        <div className="font-semibold text-white/80">Pengantin Pria (Groom)</div>
        <Field label="Nama Panggilan Pria">
          <Input value={p.groom} onChange={(e) => set({ groom: e.target.value })} />
        </Field>
        <Field label="Nama Lengkap Pria">
          <Input value={p.groomFull} onChange={(e) => set({ groomFull: e.target.value })} />
        </Field>
        <Field label="Orang Tua Pria">
          <Textarea rows={3} value={p.groomParents} onChange={(e) => set({ groomParents: e.target.value })} />
        </Field>
        <Field label="Instagram Pria">
          <Input value={p.groomIg || ""} onChange={(e) => set({ groomIg: e.target.value })} />
        </Field>
        <Field label="Foto Pria">
          <Media value={p.groomPhoto} onChange={(v) => set({ groomPhoto: v })} />
        </Field>
      </AccGroup>

      {/* ── TANGGAL, AYAT & QUOTE ── */}
      <AccGroup open={open} setOpen={setOpen} id="date" title="Tanggal, Ayat & Quote">
        <Field label="Tanggal Panjang (mis. 28 February 2027)">
          <Input value={p.dateLong} onChange={(e) => set({ dateLong: e.target.value })} />
        </Field>
        <Field label="Target Countdown">
          <Input
            type="datetime-local"
            value={(p.targetDate || "").slice(0, 16)}
            onChange={(e) => set({ targetDate: e.target.value })}
          />
        </Field>
        <Field label="Link Google Calendar">
          <Input value={p.calendarUrl || ""} onChange={(e) => set({ calendarUrl: e.target.value })} />
        </Field>
        <Field label="Teks Ayat / Kutipan Suci">
          <Textarea rows={4} value={p.ayat || ""} onChange={(e) => set({ ayat: e.target.value })} />
        </Field>
        <Field label="Referensi Ayat (mis. QS. Ar-Rum: 21)">
          <Input value={p.ayatRef || ""} onChange={(e) => set({ ayatRef: e.target.value })} />
        </Field>
        <Field label="Quote Cinta / Romantis">
          <Textarea rows={3} value={p.quote || ""} onChange={(e) => set({ quote: e.target.value })} />
        </Field>
        <Field label="Quote 'Save The Date'">
          <Textarea rows={3} value={p.saveTheDateQuote || ""} onChange={(e) => set({ saveTheDateQuote: e.target.value })} />
        </Field>
      </AccGroup>

      {/* ── AKAD & RESEPSI ── */}
      {(["akad", "resepsi"] as const).map((k) => (
        <AccGroup open={open} setOpen={setOpen} key={k} id={k} title={k === "akad" ? "Akad Nikah" : "Resepsi"}>
          {[
            { key: "date", label: "Tanggal Event" },
            { key: "time", label: "Waktu Event" },
            { key: "venue", label: "Nama Tempat / Gedung" },
            { key: "address", label: "Alamat Lengkap" },
            { key: "mapsUrl", label: "Link Google Maps" },
          ].map(({ key, label }) => (
            <Field key={key} label={label}>
              <Input
                value={(p[k] as any)?.[key] || ""}
                onChange={(e) =>
                  set({
                    [k]: { ...(p[k] || {}), [key]: e.target.value },
                  } as any)
                }
              />
            </Field>
          ))}
        </AccGroup>
      ))}

      {/* ── LOVE STORY ── */}
      <AccGroup open={open} setOpen={setOpen} id="story" title="Love Story (Journey of Love)">
        {list(
          p.stories || [],
          (v) => set({ stories: v }),
          { chapter: "Chapter 1", title: "Judul Story", text: "Cerita singkat..." },
          (it, up) => (
            <div className="space-y-1.5">
              <Input placeholder="Chapter (mis. Chapter 1)" value={it.chapter} onChange={(e) => up({ chapter: e.target.value })} />
              <Input placeholder="Judul Story" value={it.title} onChange={(e) => up({ title: e.target.value })} />
              <Textarea rows={3} placeholder="Isi Cerita" value={it.text} onChange={(e) => up({ text: e.target.value })} />
            </div>
          )
        )}
      </AccGroup>

      {/* ── GALERI & DRESSCODE ── */}
      <AccGroup open={open} setOpen={setOpen} id="gallery" title="Galeri & Dresscode">
        <Field label="Quote Galeri">
          <Textarea rows={2} value={p.galleryQuote || ""} onChange={(e) => set({ galleryQuote: e.target.value })} />
        </Field>
        
        <Field label="Daftar Foto Galeri (1 URL per Baris)">
          <Textarea
            rows={5}
            value={(p.gallery || []).join("\n")}
            onChange={(e) => set({ gallery: e.target.value.split("\n").filter(Boolean) })}
          />
        </Field>
        
        <Field label="Upload Foto Galeri Baru">
          <Media value="" onChange={(v) => v && set({ gallery: [...(p.gallery || []), v] })} />
        </Field>

        <Field label="Warna Dresscode">
          <div className="flex flex-wrap gap-2">
            {(p.dresscodeColors || []).map((c, i) => (
              <div key={i} className="flex items-center gap-1">
                <input
                  type="color"
                  value={c}
                  onChange={(e) =>
                    set({
                      dresscodeColors: (p.dresscodeColors || []).map((x, j) => (j === i ? e.target.value : x)),
                    })
                  }
                  className="h-8 w-8 cursor-pointer rounded border-0 bg-transparent"
                />
              </div>
            ))}
            <button
              type="button"
              className="rounded border border-dashed border-[var(--gold)]/40 px-2 text-xs hover:bg-[var(--gold)]/10"
              onClick={() => set({ dresscodeColors: [...(p.dresscodeColors || []), "#c9a55a"] })}
            >
              +
            </button>
            <button
              type="button"
              className="rounded border border-dashed border-red-300 px-2 text-xs text-red-500 hover:bg-red-500/10"
              onClick={() => set({ dresscodeColors: (p.dresscodeColors || []).slice(0, -1) })}
            >
              −
            </button>
          </div>
        </Field>
      </AccGroup>

      {/* ── WEDDING GIFT & REGISTRY ── */}
      <AccGroup open={open} setOpen={setOpen} id="gift" title="Wedding Gift & Registry">
        <div className="font-semibold text-white/80">Transfer Rekening</div>
        {list(
          p.accounts || [],
          (v) => set({ accounts: v }),
          { bank: "BCA", number: "", name: "" },
          (it, up) => (
            <div className="space-y-1.5">
              <Input value={it.bank} placeholder="Nama Bank / E-Wallet" onChange={(e) => up({ bank: e.target.value })} />
              <Input value={it.number} placeholder="No. Rekening" onChange={(e) => up({ number: e.target.value })} />
              <Input value={it.name} placeholder="Atas Nama" onChange={(e) => up({ name: e.target.value })} />
            </div>
          )
        )}

        <hr className="my-3 border-white/10" />

        <Field label="Nama Penerima Kado Fisik">
          <Input value={p.giftName || ""} onChange={(e) => set({ giftName: e.target.value })} />
        </Field>
        <Field label="Alamat Kirim Kado">
          <Textarea rows={3} value={p.giftAddress || ""} onChange={(e) => set({ giftAddress: e.target.value })} />
        </Field>

        <div className="mt-4 font-semibold text-white/80">Kado / Gift Registry (Kado Fisik)</div>
        {list(
          p.giftRegistry || [],
          (v) => set({ giftRegistry: v }),
          { image: "", title: "", price: "" },
          (it, up) => (
            <div className="space-y-1.5">
              <Input value={it.title} placeholder="Nama Barang" onChange={(e) => up({ title: e.target.value })} />
              <Input value={it.price} placeholder="Perkiraan Harga (mis. Rp500.000)" onChange={(e) => up({ price: e.target.value })} />
              <Field label="Foto Barang">
                <Media value={it.image} onChange={(v) => up({ image: v })} />
              </Field>
            </div>
          )
        )}
      </AccGroup>

      {/* ── STREAMING & PHOTOBOOTH ── */}
      <AccGroup open={open} setOpen={setOpen} id="stream" title="Live Streaming & Photobooth">
        <Field label="Link Photobooth Online (opsional)">
          <Input value={p.photoboothUrl || ""} onChange={(e) => set({ photoboothUrl: e.target.value })} />
        </Field>
        <div className="mt-2 font-semibold text-white/80">Live Streaming</div>
        <Field label="Tanggal Stream">
          <Input
            value={p.liveStream?.date || ""}
            onChange={(e) => set({ liveStream: { ...(p.liveStream || {}), date: e.target.value } as any })}
          />
        </Field>
        <Field label="Waktu Stream">
          <Input
            value={p.liveStream?.time || ""}
            onChange={(e) => set({ liveStream: { ...(p.liveStream || {}), time: e.target.value } as any })}
          />
        </Field>
        <Field label="URL Live Streaming (YouTube/Zoom/dll)">
          <Input
            value={p.liveStream?.url || ""}
            onChange={(e) => set({ liveStream: { ...(p.liveStream || {}), url: e.target.value } as any })}
          />
        </Field>
      </AccGroup>

      {/* ── UCAPAN DEFAULT ── */}
      <AccGroup open={open} setOpen={setOpen} id="wishes" title="Daftar Ucapan Initial">
        {list(
          p.wishes || [],
          (v) => set({ wishes: v }),
          { name: "", time: "Baru saja", text: "" },
          (it, up) => (
            <div className="space-y-1.5">
              <Input value={it.name} placeholder="Nama Pengirim" onChange={(e) => up({ name: e.target.value })} />
              <Input value={it.time} placeholder="Waktu (mis. 2 jam yang lalu)" onChange={(e) => up({ time: e.target.value })} />
              <Textarea rows={2} value={it.text} placeholder="Pesan ucapan" onChange={(e) => up({ text: e.target.value })} />
            </div>
          )
        )}
      </AccGroup>

      {/* ── MUSIK & FOOTER ── */}
     {/* ── MUSIK & FOOTER ── */}
    <AccGroup open={open} setOpen={setOpen} id="music" title="Musik & Footer">
      <Field label="Audio Musik">
        <Media 
          value={p.musicSrc || ""} 
          accept="audio/*" 
          onChange={(v: any) => {
            if (!v) {
              set({ musicSrc: "" });
              return;
            }

            // Jika v adalah File objek hasil upload dari browser/komputer
            if (v instanceof File) {
              const objectUrl = URL.createObjectURL(v);
              set({ musicSrc: objectUrl });
            } 
            // Jika v adalah string (path file / URL)
            else if (typeof v === "string") {
              // Jika berupa URL (http/https/blob/data) atau sudah berawalan '/', langsung gunakan
              if (
                v.startsWith("http://") || 
                v.startsWith("https://") || 
                v.startsWith("blob:") || 
                v.startsWith("data:") || 
                v.startsWith("/")
              ) {
                set({ musicSrc: v });
              } else {
                // Jika path relatif biasa (misal: "music/song.mp3"), tambahkan '/' di awal
                set({ musicSrc: `/${v}` });
              }
            }
          }} 
        />
      </Field>
      <Field label="Judul Musik / Penyanyi">
        <Input value={p.musicTitle || ""} onChange={(e) => set({ musicTitle: e.target.value })} />
      </Field>
      <Field label="Brand / Copyright Footer">
        <Input value={p.brand || ""} onChange={(e) => set({ brand: e.target.value })} />
      </Field>
    </AccGroup>
    </div>
  );
}


function ContentTab({ node }: { node: ElementNode }) {


  const { updateProps } = useBuilder();
  const p = node.props;
  const set = (patch: Record<string, any>) => updateProps(node.id, patch);

  switch (node.type) {
    case "guest-name":
      return <div className="space-y-4">
        <Field label="Sapaan"><Input value={p.label ?? ""} onChange={(e) => set({ label: e.target.value })} /></Field>
        <Field label="Nama pengganti"><Input value={p.placeholder ?? "Tamu Undangan"} onChange={(e) => set({ placeholder: e.target.value })} /></Field>
      </div>;
    case "heading":
      return (
        <div className="space-y-4">
          <Field label="Text"><Input value={p.text} onChange={(e) => set({ text: e.target.value })} /></Field>
          <Field label="Tag">
            <Select value={p.tag} onChange={(v) => set({ tag: v })} options={["h1","h2","h3","h4","h5","h6"].map((t)=>({v:t,l:t.toUpperCase()}))} />
          </Field>
        </div>
      );
    case "paragraph":
    case "love-story":
    case "doa":
      return <Field label="Text"><Textarea value={p.text} onChange={(e) => set({ text: e.target.value })} rows={5} /></Field>;
    case "button":
      return <ButtonContent node={node} />;
    case "image":
      return <ImageContent node={node} />;

    case "decoration":
      return (
        <div className="space-y-3">
          <Field label="Source PNG URL"><Input value={p.src} onChange={(e) => set({ src: e.target.value })} placeholder="drag dari Library →" /></Field>
          <Field label="Width (px)"><Slider value={p.width ?? 220} onChange={(v) => set({ width: v })} min={40} max={1000} /></Field>
          <Field label="Align">
            <Select value={p.align || "center"} onChange={(v) => set({ align: v })} options={[{v:"left",l:"Left"},{v:"center",l:"Center"},{v:"right",l:"Right"}]} />
          </Field>
          <Field label="Offset X"><Slider value={p.offsetX ?? 0} onChange={(v) => set({ offsetX: v })} min={-400} max={400} /></Field>
          <Field label="Offset Y"><Slider value={p.offsetY ?? 0} onChange={(v) => set({ offsetY: v })} min={-400} max={400} /></Field>
          <Field label="Rotate (deg)"><Slider value={p.rotate ?? 0} onChange={(v) => set({ rotate: v })} min={-180} max={180} /></Field>
          <Field label="Opacity"><Slider value={(p.opacity ?? 1) * 100} onChange={(v) => set({ opacity: v / 100 })} min={0} max={100} /></Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!p.flip} onChange={(e) => set({ flip: e.target.checked })} /> Flip horizontal
          </label>
        </div>
      );
    case "video":
      return (
        <div className="space-y-3">
          <Field label="Video URL"><Input value={p.src} onChange={(e) => set({ src: e.target.value })} placeholder="drag dari Library →" /></Field>
          <Field label="Poster URL"><Input value={p.poster || ""} onChange={(e) => set({ poster: e.target.value })} /></Field>
          {[["autoplay","Autoplay"],["loop","Loop"],["muted","Muted"],["controls","Show controls"]].map(([k,l])=>(
            <label key={k} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={!!p[k]} onChange={(e)=>set({[k]: e.target.checked})} /> {l}
            </label>
          ))}
        </div>
      );
    case "audio-bg":
      return (
        <div className="space-y-3">
          <Field label="Audio URL"><Input value={p.src} onChange={(e) => set({ src: e.target.value })} placeholder="drag musik dari Library →" /></Field>
          <Field label="Title"><Input value={p.title || ""} onChange={(e) => set({ title: e.target.value })} /></Field>
          {[["autoplay","Autoplay saat dibuka"],["loop","Loop"]].map(([k,l])=>(
            <label key={k} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={!!p[k]} onChange={(e)=>set({[k]: e.target.checked})} /> {l}
            </label>
          ))}
          {p.src && <audio src={p.src} controls className="w-full mt-2" />}
        </div>
      );
    case "gallery":
      return (
        <div className="space-y-4">
          <Field label="Columns"><Slider value={p.columns} onChange={(v) => set({ columns: v })} min={1} max={4} /></Field>
          <Field label="Images (1 URL per line)">
            <Textarea
              value={(p.images || []).join("\n")}
              onChange={(e) => set({ images: e.target.value.split("\n").filter(Boolean) })}
              rows={6}
            />
          </Field>
        </div>
      );
    case "spacer":
      return <Field label="Height (px)"><Slider value={p.height} onChange={(v) => set({ height: v })} min={0} max={300} /></Field>;
    case "hero-couple":
      return (
        <div className="space-y-3">
          <Field label="Tagline"><Input value={p.tagline} onChange={(e) => set({ tagline: e.target.value })} /></Field>
          <Field label="Mempelai Pria"><Input value={p.groom} onChange={(e) => set({ groom: e.target.value })} /></Field>
          <Field label="Mempelai Wanita"><Input value={p.bride} onChange={(e) => set({ bride: e.target.value })} /></Field>
          <Field label="Tanggal"><Input value={p.date} onChange={(e) => set({ date: e.target.value })} /></Field>
          <Field label="Background Image URL"><Input value={p.image} onChange={(e) => set({ image: e.target.value })} /></Field>
        </div>
      );
    case "profil-mempelai":
      return (
        <div className="space-y-3">
          <Field label="Nama Pria"><Input value={p.groomName} onChange={(e) => set({ groomName: e.target.value })} /></Field>
          <Field label="Orang Tua Pria"><Input value={p.groomParents} onChange={(e) => set({ groomParents: e.target.value })} /></Field>
          <Field label="Foto Pria"><Input value={p.groomPhoto} onChange={(e) => set({ groomPhoto: e.target.value })} /></Field>
          <Field label="Nama Wanita"><Input value={p.brideName} onChange={(e) => set({ brideName: e.target.value })} /></Field>
          <Field label="Orang Tua Wanita"><Input value={p.brideParents} onChange={(e) => set({ brideParents: e.target.value })} /></Field>
          <Field label="Foto Wanita"><Input value={p.bridePhoto} onChange={(e) => set({ bridePhoto: e.target.value })} /></Field>

          <div className="space-y-3 border-t border-[var(--gold)]/15 pt-3">
            <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--gold)]">Foto</div>
            <Field label="Bentuk Foto">
              <Select value={p.photoShape || "circle"} onChange={(v) => set({ photoShape: v })} options={[
                { v: "circle", l: "Lingkaran" },
                { v: "oval", l: "Oval" },
                { v: "squircle", l: "Squircle" },
                { v: "rect", l: "Kotak / Rounded" },
                { v: "arch", l: "Arch" },
                { v: "diamond", l: "Diamond" },
                { v: "hexagon", l: "Hexagon" },
              ]} />
            </Field>
            {(p.photoShape || "circle") === "rect" && (
              <Field label="Radius Foto"><Slider value={p.photoRadius ?? 0} onChange={(v) => set({ photoRadius: v })} min={0} max={200} /></Field>
            )}
            <Field label="Ukuran Foto (px)"><Slider value={p.photoSize ?? 176} onChange={(v) => set({ photoSize: v })} min={48} max={520} /></Field>
            <Field label="Tebal Outline"><Slider value={p.ringWidth ?? 4} onChange={(v) => set({ ringWidth: v })} min={0} max={24} /></Field>
            <Field label="Warna Outline"><Color value={p.ringColor || "#c9a55a"} onChange={(v) => set({ ringColor: v })} /></Field>
            <Field label="Background Foto"><Color value={p.photoBg || "#00000000"} onChange={(v) => set({ photoBg: v })} /></Field>
            <Field label="Fit">
              <Select value={p.photoFit || "cover"} onChange={(v) => set({ photoFit: v })} options={[
                { v: "cover", l: "Cover" }, { v: "contain", l: "Contain" }, { v: "fill", l: "Fill" },
              ]} />
            </Field>
            <Field label="Fokus X (%)"><Slider value={p.focalX ?? 50} onChange={(v) => set({ focalX: v })} min={0} max={100} /></Field>
            <Field label="Fokus Y (%)"><Slider value={p.focalY ?? 50} onChange={(v) => set({ focalY: v })} min={0} max={100} /></Field>
          </div>

          <div className="space-y-3 border-t border-[var(--gold)]/15 pt-3">
            <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--gold)]">Teks & Layout</div>
            <Field label="Layout">
              <Select value={p.layout || "side"} onChange={(v) => set({ layout: v })} options={[
                { v: "side", l: "Berdampingan" }, { v: "stack", l: "Bertumpuk" },
              ]} />
            </Field>
            <Field label="Jarak Antar Mempelai"><Slider value={p.gap ?? 32} onChange={(v) => set({ gap: v })} min={0} max={160} /></Field>
            <Field label="Lebar Maksimum"><Slider value={p.maxWidth ?? 768} onChange={(v) => set({ maxWidth: v })} min={240} max={1400} /></Field>
            <Field label="Ukuran Nama"><Slider value={p.nameSize ?? 30} onChange={(v) => set({ nameSize: v })} min={10} max={120} /></Field>
            <Field label="Warna Nama"><Color value={p.nameColor || "#3a2814"} onChange={(v) => set({ nameColor: v })} /></Field>
            <Field label="Jarak Nama ke Foto"><Slider value={p.nameGap ?? 20} onChange={(v) => set({ nameGap: v })} min={0} max={80} /></Field>
            <Field label="Ukuran Teks Orang Tua"><Slider value={p.parentsSize ?? 14} onChange={(v) => set({ parentsSize: v })} min={8} max={48} /></Field>
            <Field label="Warna Teks Orang Tua"><Color value={p.parentsColor || "#6b5a45"} onChange={(v) => set({ parentsColor: v })} /></Field>
          </div>
        </div>
      );

    case "countdown":
      return (
        <div className="space-y-3">
          <Field label="Target Date (ISO)">
            <Input
              type="datetime-local"
              value={p.targetDate ? new Date(p.targetDate).toISOString().slice(0,16) : ""}
              onChange={(e) => set({ targetDate: new Date(e.target.value).toISOString() })}
            />
          </Field>
          <div className="space-y-3 border-t border-[var(--gold)]/15 pt-3">
            <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--gold)]">Gaya Kotak</div>
            <Field label="Kolom"><Slider value={p.columns ?? 4} onChange={(v) => set({ columns: v })} min={1} max={4} /></Field>
            <Field label="Jarak"><Slider value={p.gap ?? 16} onChange={(v) => set({ gap: v })} min={0} max={80} /></Field>
            <Field label="Lebar Maksimum"><Slider value={p.maxWidth ?? 576} onChange={(v) => set({ maxWidth: v })} min={200} max={1400} /></Field>
            <Field label="Radius"><Slider value={p.boxRadius ?? 16} onChange={(v) => set({ boxRadius: v })} min={0} max={100} /></Field>
            <Field label="Background Kotak"><Color value={p.boxBg || "#ffffff"} onChange={(v) => set({ boxBg: v })} /></Field>
            <Field label="Tebal Outline"><Slider value={p.boxBorderWidth ?? 1} onChange={(v) => set({ boxBorderWidth: v })} min={0} max={12} /></Field>
            <Field label="Warna Outline"><Color value={p.boxBorderColor || "#c9a55a"} onChange={(v) => set({ boxBorderColor: v })} /></Field>
            <Field label="Ukuran Angka"><Slider value={p.numberSize ?? 32} onChange={(v) => set({ numberSize: v })} min={10} max={120} /></Field>
            <Field label="Warna Angka"><Color value={p.numberColor || "#3a2814"} onChange={(v) => set({ numberColor: v })} /></Field>
            <Field label="Ukuran Label"><Slider value={p.labelSize ?? 10} onChange={(v) => set({ labelSize: v })} min={6} max={40} /></Field>
            <Field label="Warna Label"><Color value={p.labelColor || "#6b5a45"} onChange={(v) => set({ labelColor: v })} /></Field>
          </div>
        </div>
      );
    case "event-akad":
    case "event-resepsi":
      return (
        <div className="space-y-3">
          <Field label="Title"><Input value={p.title} onChange={(e) => set({ title: e.target.value })} /></Field>
          <Field label="Tanggal"><Input value={p.date} onChange={(e) => set({ date: e.target.value })} /></Field>
          <Field label="Jam"><Input value={p.time} onChange={(e) => set({ time: e.target.value })} /></Field>
          <Field label="Lokasi"><Input value={p.venue} onChange={(e) => set({ venue: e.target.value })} /></Field>
          <Field label="Google Maps URL"><Input value={p.mapsUrl} onChange={(e) => set({ mapsUrl: e.target.value })} /></Field>
          <div className="space-y-3 border-t border-[var(--gold)]/15 pt-3">
            <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--gold)]">Gaya Kartu</div>
            <Field label="Warna Aksen"><Color value={p.accent || "#c9a55a"} onChange={(v) => set({ accent: v })} /></Field>
            <Field label="Background Kartu"><Color value={p.cardBg || "#ffffff"} onChange={(v) => set({ cardBg: v })} /></Field>
            <Field label="Radius Kartu"><Slider value={p.cardRadius ?? 24} onChange={(v) => set({ cardRadius: v })} min={0} max={120} /></Field>
            <Field label="Tebal Outline"><Slider value={p.cardBorderWidth ?? 1} onChange={(v) => set({ cardBorderWidth: v })} min={0} max={12} /></Field>
            <Field label="Warna Outline"><Color value={p.cardBorderColor || "#c9a55a"} onChange={(v) => set({ cardBorderColor: v })} /></Field>
            <Field label="Padding"><Slider value={p.cardPadding ?? 32} onChange={(v) => set({ cardPadding: v })} min={0} max={120} /></Field>
            <Field label="Lebar Maksimum"><Slider value={p.maxWidth ?? 448} onChange={(v) => set({ maxWidth: v })} min={200} max={1200} /></Field>
            <Field label="Warna Teks"><Color value={p.textColor || "#3a2814"} onChange={(v) => set({ textColor: v })} /></Field>
            <Field label="Ukuran Judul"><Slider value={p.titleSize ?? 10} onChange={(v) => set({ titleSize: v })} min={6} max={48} /></Field>
            <Field label="Ukuran Tanggal"><Slider value={p.dateSize ?? 30} onChange={(v) => set({ dateSize: v })} min={10} max={100} /></Field>
            <Field label="Ukuran Teks Isi"><Slider value={p.bodySize ?? 14} onChange={(v) => set({ bodySize: v })} min={8} max={48} /></Field>
            <Field label="Label Tombol Maps"><Input value={p.mapsLabel || ""} onChange={(e) => set({ mapsLabel: e.target.value })} placeholder="Lihat Lokasi" /></Field>
            <Field label="Background Tombol"><Color value={p.mapsBg || "#3a2814"} onChange={(v) => set({ mapsBg: v })} /></Field>
            <Field label="Warna Teks Tombol"><Color value={p.mapsColor || "#ffffff"} onChange={(v) => set({ mapsColor: v })} /></Field>
          </div>
        </div>
      );

    case "story-timeline":
      return (
        <div className="space-y-3">
          {(p.items || []).map((it: any, i: number) => (
            <div key={i} className="rounded-lg border border-[var(--gold)]/20 p-3 space-y-2">
              <Input value={it.date} placeholder="Tanggal" onChange={(e) => {
                const items=[...p.items]; items[i]={...it,date:e.target.value}; set({items});
              }} />
              <Input value={it.title} placeholder="Judul" onChange={(e) => {
                const items=[...p.items]; items[i]={...it,title:e.target.value}; set({items});
              }} />
              <Textarea value={it.text} placeholder="Cerita" onChange={(e) => {
                const items=[...p.items]; items[i]={...it,text:e.target.value}; set({items});
              }} />
              <button className="text-xs text-red-500" onClick={()=>set({items: p.items.filter((_:any,j:number)=>j!==i)})}>Hapus</button>
            </div>
          ))}
          <button className="w-full rounded-lg border border-dashed border-[var(--gold)]/40 py-2 text-sm" onClick={()=>set({items:[...(p.items||[]),{date:"",title:"",text:""}]})}>+ Tambah</button>
        </div>
      );
    case "wedding-gift":
      return (
        <div className="space-y-3">
          {(p.accounts || []).map((a: any, i: number) => (
            <div key={i} className="rounded-lg border border-[var(--gold)]/20 p-3 space-y-2">
              <Input value={a.bank} placeholder="Bank" onChange={(e)=>{const acc=[...p.accounts];acc[i]={...a,bank:e.target.value};set({accounts:acc});}} />
              <Input value={a.number} placeholder="No. Rekening" onChange={(e)=>{const acc=[...p.accounts];acc[i]={...a,number:e.target.value};set({accounts:acc});}} />
              <Input value={a.name} placeholder="Atas Nama" onChange={(e)=>{const acc=[...p.accounts];acc[i]={...a,name:e.target.value};set({accounts:acc});}} />
              <button className="text-xs text-red-500" onClick={()=>set({accounts:p.accounts.filter((_:any,j:number)=>j!==i)})}>Hapus</button>
            </div>
          ))}
          <button className="w-full rounded-lg border border-dashed border-[var(--gold)]/40 py-2 text-sm" onClick={()=>set({accounts:[...(p.accounts||[]),{bank:"",number:"",name:""}]})}>+ Tambah Rekening</button>
        </div>
      );
    case "maps":
      return <Field label="Google Maps Embed URL"><Textarea value={p.embedUrl} onChange={(e)=>set({embedUrl:e.target.value})} /></Field>;
    case "rsvp":
    case "guestbook":
      return <Field label="Title"><Input value={p.title} onChange={(e)=>set({title:e.target.value})} /></Field>;
    case "template-pinvite":
      return <PinviteContent node={node} />;
    case "template-pinvite-islamic-modern":
    case "template-pinvite-minimal-modern":
    case "template-pinvite-jewel-tones":
    case "template-pinvite-joglo":
    case "template-pinvite-diani-putih":
    case "template-ivory-botanical":
    case "template-premium-romance":
    case "template-taman-cerita":
    case "template-garden":
    case "template-paspor-dua-hati":
    case "template-surat-kabar-v16":
    case "template-warta-dua-hati":
    case "template-sekar-pendopo":
    case "template-hening-antara":
    case "template-sela":
    case "template-satu-tim":
    case "template-pinvite-adrian-clara":
    case "template-pinvite-ultra-mewah":
    case "template-pinvite-lumen":
    case "template-pinvite-botanical":
    case "template-pinvite-cinematic":
    case "template-pinvite-heritage":
    case "template-heritage":
    case "template-pinvite-islamic-luxury":
    case "template-islamic-luxury":
      return <PinviteVariantContent node={node} />;
    case "template-pinvite-minimalis":
    case "template-pinvite-diani-cinematic":
    case "template-pinvite-diani":
    case "template-ayu-dimas":
      return <AyuDimasContent node={node} />;
    case "frame":
      return (
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!p.fullpage} onChange={(e)=>set({ fullpage: e.target.checked })} />
            Full page (100vw × 100vh)
          </label>
          {!p.fullpage && (
            <>
              <Field label="Width (px)"><Slider value={p.width ?? 390} onChange={(v)=>set({ width: v })} min={200} max={1200} /></Field>
              <Field label="Height (px)"><Slider value={p.height ?? 720} onChange={(v)=>set({ height: v })} min={200} max={2000} /></Field>
            </>
          )}
          <Field label="Background Color"><Color value={p.bgColor} onChange={(v)=>set({ bgColor: v })} /></Field>
          <Field label="Background Image URL"><Input value={p.bgImage || ""} onChange={(e)=>set({ bgImage: e.target.value })} placeholder="drag dari Library / paste URL" /></Field>
          <Field label="Background Fit">
            <Select value={p.bgFit || "cover"} onChange={(v)=>set({ bgFit: v })} options={[{v:"cover",l:"Cover"},{v:"contain",l:"Contain"},{v:"100% 100%",l:"Stretch"}]} />
          </Field>
          <Field label="Border Width (px)"><Slider value={p.borderWidth ?? 0} onChange={(v)=>set({ borderWidth: v })} min={0} max={20} /></Field>
          <Field label="Border Color"><Color value={p.borderColor} onChange={(v)=>set({ borderColor: v })} /></Field>
          <Field label="Overflow">
            <Select value={p.overflow || "hidden"} onChange={(v)=>set({ overflow: v })} options={[{v:"hidden",l:"Hidden (clip)"},{v:"visible",l:"Visible (boleh keluar)"}]} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!p.shadow} onChange={(e)=>set({ shadow: e.target.checked })} /> Soft shadow
          </label>
        </div>
      );
    default:
      return <div className="text-sm text-foreground/60">Tidak ada konten untuk diatur.</div>;
  }
}

function PositionTab({ node }: { node: ElementNode }) {
  const { updatePos, updateStyle, toggleLock, moveElementToSection, pages, currentId, device } = useBuilder();
  const pos: FreePos = effectivePos(node, device);
  const s = effectiveStyle(node, device);
  const set = (patch: Partial<FreePos>) => updatePos(node.id, patch);
  const page = pages.find((p) => p.id === currentId);
  const sections = page?.sections || [];
  return (
    <div className="space-y-3">
      <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--gold)]">Position & Layer</div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="X"><Input type="number" value={pos.x} onChange={(e)=>set({ x: Number(e.target.value) })} /></Field>
        <Field label="Y"><Input type="number" value={pos.y} onChange={(e)=>set({ y: Number(e.target.value) })} /></Field>
        <Field label="Width"><Input type="number" value={pos.w} onChange={(e)=>set({ w: Number(e.target.value) })} /></Field>
        <Field label="Height"><Input type="number" value={pos.h} onChange={(e)=>set({ h: Number(e.target.value) })} placeholder="0 = auto" /></Field>
      </div>
      <Field label="Rotate (deg)"><Slider value={pos.rotate ?? 0} onChange={(v)=>set({ rotate: v })} min={-180} max={180} /></Field>
      <Field label="Scale"><Slider value={pos.scale ?? 1} onChange={(v)=>set({ scale: v })} min={0.1} max={4} step={0.01} /></Field>
      <Field label="Opacity (%)"><Slider value={Math.round((s.opacity ?? 1) * 100)} onChange={(v)=>updateStyle(node.id, { opacity: v / 100 })} min={0} max={100} /></Field>
      <Field label="Z-Index"><Slider value={pos.z ?? 1} onChange={(v)=>set({ z: v })} min={0} max={50} /></Field>
      {sections.length > 0  && (
        <Field label="Halaman">
          <Select
            value={node.sectionId || sections[0].id}
            onChange={(v) => moveElementToSection(node.id, v)}
            options={sections.map((x) => ({ v: x.id, l: x.name }))}
          />
        </Field>
      )}
      <button
        onClick={() => toggleLock(node.id)}
        className="w-full rounded-xl border border-[var(--gold)]/30 bg-white/70 px-4 py-2 text-xs uppercase tracking-widest"
      >
        {node.locked ? "🔒 Terkunci — buka" : "🔓 Kunci posisi"}
      </button>
      <p className="text-[10px] text-foreground/50">Tip: drag di canvas untuk memindah, handle sudut/sisi untuk resize, handle bulat atas untuk rotate. Tahan Alt = bebas tanpa snap, Shift = proporsional.</p>
    </div>
  );
}


function CanvasSettings() {
  const { pages, currentId, updateCanvas, device } = useBuilder();
  const page = pages.find((p) => p.id === currentId);
  const canvas: CanvasDoc = effectiveCanvas(page, device);
  const preset = (width: number, height: number) => updateCanvas({ width, height });

  return (
    <div className="space-y-4 p-4">
      <div>
        <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--gold)]">Canvas</div>
        <div className="mt-1 text-sm text-foreground/60">Atur ukuran halaman kerja, background, border, dan clipping.</div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <button onClick={() => preset(1440, 1024)} className="rounded-lg bg-white/70 px-2 py-2 text-[10px] ring-1 ring-[var(--gold)]/20 hover:bg-white">Desktop</button>
        <button onClick={() => preset(768, 1024)} className="rounded-lg bg-white/70 px-2 py-2 text-[10px] ring-1 ring-[var(--gold)]/20 hover:bg-white">Tablet</button>
        <button onClick={() => preset(430, 844)} className="rounded-lg bg-white/70 px-2 py-2 text-[10px] ring-1 ring-[var(--gold)]/20 hover:bg-white">Mobile</button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Width"><Input type="number" value={canvas.width} onChange={(e)=>updateCanvas({ width: Number(e.target.value) })} /></Field>
        <Field label="Height"><Input type="number" value={canvas.height} onChange={(e)=>updateCanvas({ height: Number(e.target.value) })} /></Field>
      </div>
      <Field label="Background"><Color value={canvas.background} onChange={(v)=>updateCanvas({ background: v })} /></Field>
      <Field label="Border Width"><Slider value={canvas.borderWidth ?? 0} onChange={(v)=>updateCanvas({ borderWidth: v })} min={0} max={40} /></Field>
      <Field label="Border Color"><Color value={canvas.borderColor} onChange={(v)=>updateCanvas({ borderColor: v })} /></Field>
      <Field label="Border Radius"><Slider value={canvas.borderRadius ?? 0} onChange={(v)=>updateCanvas({ borderRadius: v })} min={0} max={120} /></Field>
      <Field label="Overflow">
        <Select value={canvas.overflow || "hidden"} onChange={(v)=>updateCanvas({ overflow: v as CanvasDoc["overflow"] })} options={[{v:"hidden",l:"Hidden (clip)"},{v:"visible",l:"Visible"}]} />
      </Field>
    </div>
  );
}


function TypographyTab({ node }: { node: ElementNode }) {
  const { updateStyle, device } = useBuilder();
  const s = effectiveStyle(node, device);
  const set = (patch: Partial<ElementStyle>) => updateStyle(node.id, patch);
  return (
    <div className="space-y-3">
      <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--gold)]">Typography Only</div>
      <Field label="Font Family">
        <Select
          value={s.fontFamily}
          onChange={(v)=>set({ fontFamily: (v || undefined) as InvitationFont | undefined })}
          options={INVITATION_FONTS.map((font) => ({ v: font.value, l: font.label }))}
        />
      </Field>
      <Field label="Font Size"><Slider value={s.fontSize ?? 16} onChange={(v)=>set({fontSize:v})} min={8} max={180} /></Field>
      <Field label="Font Weight"><Slider value={s.fontWeight ?? 400} onChange={(v)=>set({fontWeight:v})} min={100} max={900} step={100} /></Field>
      <Field label="Color"><Color value={s.color} onChange={(v)=>set({color:v})} /></Field>
      <Field label="Text Align">
        <Select value={s.textAlign} onChange={(v)=>set({textAlign:v as any})} options={[{v:"left",l:"Left"},{v:"center",l:"Center"},{v:"right",l:"Right"}]} />
      </Field>
      <Field label="Line Height"><Slider value={s.lineHeight ?? 1.5} onChange={(v)=>set({lineHeight:v})} min={0.8} max={3} step={0.1} /></Field>
      <Field label="Letter Spacing (px)"><Slider value={s.letterSpacing ?? 0} onChange={(v)=>set({letterSpacing:v})} min={0} max={24} /></Field>
    </div>
  );
}

function ShapeTab({ node }: { node: ElementNode }) {
  const { updateStyle, device } = useBuilder();
  const s = effectiveStyle(node, device);
  const set = (patch: Partial<ElementStyle>) => updateStyle(node.id, patch);
  return (
    <div className="space-y-3">
      <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--gold)]">Shape & Spacing</div>
      <Field label="Border Radius"><Slider value={s.borderRadius ?? 0} onChange={(v)=>set({borderRadius:v})} min={0} max={120} /></Field>
      <Field label="Border Width"><Slider value={s.borderWidth ?? 0} onChange={(v)=>set({borderWidth:v})} min={0} max={24} /></Field>
      <Field label="Border Color"><Color value={s.borderColor} onChange={(v)=>set({borderColor:v})} /></Field>
      <Field label="Opacity"><Slider value={Math.round((s.opacity ?? 1) * 100)} onChange={(v)=>set({opacity:v / 100})} min={0} max={100} /></Field>
      <Field label="Shadow">
        <Select value={s.shadow || "none"} onChange={(v)=>set({shadow:v as any})} options={[{v:"none",l:"None"},{v:"soft",l:"Soft"},{v:"luxe",l:"Luxe"},{v:"deep",l:"Deep"}]} />
      </Field>
      <Field label="Padding Vertikal"><Slider value={s.paddingY ?? 0} onChange={(v)=>set({paddingY:v})} min={0} max={240} /></Field>
      <Field label="Padding Horizontal"><Slider value={s.paddingX ?? 0} onChange={(v)=>set({paddingX:v})} min={0} max={240} /></Field>
      <Field label="Margin Top"><Slider value={s.marginTop ?? 0} onChange={(v)=>set({marginTop:v})} min={0} max={240} /></Field>
      <Field label="Margin Bottom"><Slider value={s.marginBottom ?? 0} onChange={(v)=>set({marginBottom:v})} min={0} max={240} /></Field>
    </div>
  );
}

function BackgroundTab({ node }: { node: ElementNode }) {
  const { updateStyle, device } = useBuilder();
  const s = effectiveStyle(node, device);
  const set = (patch: Partial<ElementStyle>) => updateStyle(node.id, patch);
  return (
    <div className="space-y-3">
      <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--gold)]">Background Layer</div>
      <Field label="Background"><Color value={s.background} onChange={(v)=>set({background:v})} /></Field>
      <Field label="Background Image URL"><Input value={s.bgImage || ""} onChange={(e)=>set({bgImage:e.target.value})} placeholder="drag asset dari Library / paste URL" /></Field>
      <Field label="Background Size">
        <Select value={s.bgSize || "cover"} onChange={(v)=>set({bgSize:v as any})} options={[{v:"cover",l:"Cover"},{v:"contain",l:"Contain"},{v:"100% 100%",l:"Stretch"},{v:"auto",l:"Auto"}]} />
      </Field>
      <Field label="Background Position"><Input value={s.bgPosition || "center"} onChange={(e)=>set({bgPosition:e.target.value})} placeholder="center / top / 50% 20%" /></Field>
    </div>
  );
}

function AdvancedTab({ node }: { node: ElementNode }) {
  const { updateAdvanced, replayAnimation } = useBuilder();
  const a = node.advanced;
  const set = (patch: Partial<typeof a>) => updateAdvanced(node.id, patch);
  return (
    <div className="space-y-4">
      <button onClick={() => replayAnimation(node.id)} className="w-full rounded-xl bg-foreground px-4 py-2 text-xs uppercase tracking-widest text-background">Replay animasi</button>
      <Field label="Entrance Animation">
        <Select value={a.animation || "none"} onChange={(v)=>set({animation: v as AnimationType})} options={[
          {v:"none",l:"None"},
          {v:"fade-up",l:"Fade Up"},{v:"fade-down",l:"Fade Down"},{v:"fade-left",l:"Fade Left"},{v:"fade-right",l:"Fade Right"},
          {v:"slide-up",l:"Slide Up"},{v:"slide-down",l:"Slide Down"},{v:"slide-left",l:"Slide Left"},{v:"slide-right",l:"Slide Right"},
          {v:"zoom-in",l:"Zoom In"},{v:"zoom-out",l:"Zoom Out"},
          {v:"blur-in",l:"Blur In"},{v:"rotate-in",l:"Rotate In"},
          {v:"flip-x",l:"Flip X"},{v:"flip-y",l:"Flip Y"},
          {v:"reveal-left",l:"Reveal Left"},{v:"reveal-right",l:"Reveal Right"},
          {v:"typewriter",l:"Typewriter"},
          {v:"bounce-in",l:"Bounce In"},{v:"elastic-in",l:"Elastic In"},
          {v:"float",l:"Float (loop)"},{v:"sway",l:"Sway (loop)"},
          {v:"pulse",l:"Pulse (loop)"},{v:"shake",l:"Shake (loop)"},
          {v:"wobble",l:"Wobble (loop)"},{v:"glow",l:"Glow (loop)"},
        ]} />
      </Field>
      <Field label="Duration">
        <Select value={a.duration || "normal"} onChange={(v)=>set({duration:v as any})} options={[{v:"fast",l:"Fast"},{v:"normal",l:"Normal"},{v:"slow",l:"Slow"}]} />
      </Field>
      <Field label="Custom Duration (ms)"><Slider value={a.durationMs ?? 0} onChange={(v)=>set({durationMs:v || undefined})} min={0} max={5000} step={50} /></Field>
      <Field label="Easing">
        <Select value={a.easing || "ease-out"} onChange={(v)=>set({easing: v as any})} options={[
          {v:"linear",l:"Linear"},{v:"ease",l:"Ease"},{v:"ease-in",l:"Ease In"},
          {v:"ease-out",l:"Ease Out"},{v:"ease-in-out",l:"Ease In Out"},{v:"spring",l:"Spring"},
        ]} />
      </Field>
      <Field label="Delay / Timeline Start (ms)"><Slider value={a.delay ?? 0} onChange={(v)=>set({delay:v})} min={0} max={10000} step={50} /></Field>
      <div className="space-y-2 pt-2">
        <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--gold)]">Responsive</div>
        {[
          { k: "hideDesktop", l: "Hide on Desktop" },
          { k: "hideTablet", l: "Hide on Tablet" },
          { k: "hideMobile", l: "Hide on Mobile" },
        ].map((it) => (
          <label key={it.k} className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!(a as any)[it.k]} onChange={(e)=>set({[it.k]: e.target.checked} as any)} />
            {it.l}
          </label>
        ))}
      </div>
      <Field label="Custom CSS Class"><Input value={a.customClass || ""} onChange={(e)=>set({customClass:e.target.value})} /></Field>
    </div>
  );
}

export function RightPanel() {
  const { pages, currentId, selectedId } = useBuilder();
  const page = pages.find((p) => p.id === currentId);
  const found = page && selectedId ? findNode(page.elements, selectedId) : null;
  const node = found?.node;
  const isFree = !!node?.pos;
  type Tab = "content" | "type" | "shape" | "bg" | "motion" | "position";
  const [tab, setTab] = useState<Tab>("content");
  const tabs: Tab[] = isFree ? ["content", "type", "shape", "bg", "position", "motion"] : ["content", "type", "shape", "bg", "motion"];

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-l border-border bg-card">
      <div className="border-b border-border px-4 py-3">
        <div className="text-[9px] font-semibold uppercase tracking-[0.18em] text-primary">Properties</div>
        <div className="truncate text-sm font-semibold capitalize">{node ? node.type.replace("-"," ") : "Tidak ada pilihan"}</div>
      </div>
      {node ? (
        <>
          <div className="flex overflow-x-auto border-b border-border px-3 pt-2">
            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 border-b-2 py-2 text-xs uppercase tracking-widest transition ${
                  tab === t ? "border-[var(--gold)] text-foreground" : "border-transparent text-foreground/50 hover:text-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {tab === "content" && <ContentTab node={node} />}
            {tab === "type" && <TypographyTab node={node} />}
            {tab === "shape" && <ShapeTab node={node} />}
            {tab === "bg" && <BackgroundTab node={node} />}
            {tab === "position" && isFree && <PositionTab node={node} />}
            {tab === "motion" && <AdvancedTab node={node} />}
          </div>
        </>
      ) : (
        <div className="flex-1 overflow-y-auto">
          <CanvasSettings />
        </div>
      )}
    </aside>
  );
}

