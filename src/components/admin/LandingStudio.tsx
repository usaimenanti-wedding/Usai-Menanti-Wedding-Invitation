import { validCatalogPrices, rupiah } from "@/lib/kb/pricing";
import { useAdminNavigation } from "./AdminNavigation";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowDown,
  PanelLeftOpen,
  PanelLeftClose,
  ArrowUp,
  Eye,
  ImagePlus,
  Layers,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Search,
  Smartphone,
  Tablet,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { toast } from "sonner";
import {
  DEFAULT_LANDING,
  mergeLanding,
  useLandingContent,
  useSaveLanding,
  type LandingContent,
  type LandingCatalogEntry,
} from "@/lib/kb/siteContent";
import { CATALOG_CATEGORIES, resolveLandingCatalog } from "@/lib/kb/landingCatalog";
import { uploadMedia } from "@/lib/data/media";
import { demoStore } from "@/lib/data/client";
import "./landing-studio.css";

type Tab = "hero" | "about" | "templates" | "testimonials" | "cta" | "footer" | "brand";
const tabs: { id: Tab; title: string; subtitle: string; anchor: string }[] = [
  { id: "hero", title: "Sampul utama", subtitle: "Judul, foto & tombol", anchor: "top" },
  { id: "about", title: "Pengalaman", subtitle: "Manfaat & tampilan produk", anchor: "about" },
  {
    id: "templates",
    title: "Katalog template",
    subtitle: "Koleksi, kategori & urutan",
    anchor: "templates",
  },
  {
    id: "testimonials",
    title: "Testimoni",
    subtitle: "Cerita dari pelanggan",
    anchor: "testimonial",
  },
  { id: "cta", title: "Ajakan", subtitle: "Pesan penutup & foto", anchor: "cta" },
  {
    id: "footer",
    title: "Footer & kontak",
    subtitle: "Sosial, email & WhatsApp",
    anchor: "footer",
  },
  { id: "brand", title: "Identitas & susunan", subtitle: "Logo, warna & navigasi", anchor: "top" },
];
function Field({
  label,
  value,
  onChange,
  area = false,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  area?: boolean;
  hint?: string;
}) {
  return (
    <label className="ls-field">
      <span>{label}</span>
      {area ? (
        <textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && <small>{hint}</small>}
    </label>
  );
}
function ImageField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  return (
    <div className="ls-image-field">
      <Field
        label={label}
        value={value}
        onChange={onChange}
        hint="Gunakan URL gambar atau unggah file. Kosongkan untuk gambar bawaan."
      />
      <div className="ls-image-row">
        {value ? <img src={value} alt={`Pratinjau ${label}`} /> : <ImagePlus size={25} />}
        <label className="ls-button">
          <Upload size={14} />
          {uploading ? "Mengunggah…" : "Unggah gambar"}
          <input
            hidden
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={uploading}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              if (file.size > 10 * 1024 * 1024) {
                toast.error("Ukuran gambar maksimal 10 MB.");
                return;
              }
              setUploading(true);
              try {
                const result = await uploadMedia(file);
                onChange(result.url);
                toast.success("Gambar siap digunakan. Simpan untuk menerbitkan.");
              } catch (error) {
                toast.error((error as Error).message);
              } finally {
                setUploading(false);
              }
            }}
          />
        </label>
        {value && (
          <button className="ls-icon" aria-label={`Hapus ${label}`} onClick={() => onChange("")}>
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
function Group({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="ls-group">
      <header>
        <h3>{title}</h3>
        {note && <p>{note}</p>}
      </header>
      <div className="ls-group-fields">{children}</div>
    </section>
  );
}

export function LandingStudio() {
  const adminNavigation = useAdminNavigation();
  const query = useLandingContent();
  const save = useSaveLanding();
  const [value, setValue] = useState<LandingContent | null>(null);
  const [baseline, setBaseline] = useState("");
  const [tab, setTab] = useState<Tab>("hero");
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("mobile");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const currentValue = useRef(value);
  currentValue.current = value;
  const [previewOnly, setPreviewOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [catalogPreview, setCatalogPreview] = useState<LandingCatalogEntry | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ width: 720, height: 640 });
  const initialized = useRef(false);
  const draftKey = `kb-landing-studio:${demoStore.identity()?.id ?? "admin"}`;
  const hasValue = value !== null;
  const dirty = !!value && JSON.stringify(value) !== baseline;
  useEffect(() => {
    if (!query.data || initialized.current) return;
    initialized.current = true;
    const published = mergeLanding(query.data);
    setBaseline(JSON.stringify(published));
    let draft: LandingContent | null = null;
    try {
      const cached = JSON.parse(sessionStorage.getItem(draftKey) || "null");
      if (cached?.base === JSON.stringify(published)) draft = mergeLanding(cached.value);
    } catch {
      /* ignore unavailable browser storage */
    }
    setValue(draft ?? published);
    if (draft) toast.info("Draf terakhir dipulihkan. Periksa sebelum menyimpan.");
  }, [query.data, draftKey]);
  useEffect(() => {
    if (!value) return;
    const timer = window.setTimeout(() => {
      try {
        if (dirty) sessionStorage.setItem(draftKey, JSON.stringify({ base: baseline, value }));
        else sessionStorage.removeItem(draftKey);
      } catch {
        /* draft can still be edited */
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [value, baseline, dirty, draftKey]);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      if (e.data?.type === "kb-landing-select") {
        const selected = tabs.find((item) => item.anchor === e.data.id);
        if (selected) setTab(selected.id);
      }
      if (e.data?.type !== "kb-landing-ready") return;
      setReady(true);
      if (currentValue.current)
        frame.current?.contentWindow?.postMessage(
          { type: "kb-landing-draft", content: currentValue.current },
          window.location.origin,
        );
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  useEffect(() => {
    const target = stage.current;
    if (!target) return;
    const observer = new ResizeObserver(([entry]) => {
      const target = entry.target as HTMLElement;
      setStageSize({ width: target.clientWidth, height: target.clientHeight });
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [hasValue, previewOnly]);
  useEffect(() => {
    if (!value || !ready) return;
    const timer = window.setTimeout(
      () =>
        frame.current?.contentWindow?.postMessage(
          { type: "kb-landing-draft", content: value },
          window.location.origin,
        ),
      100,
    );
    return () => window.clearTimeout(timer);
  }, [value, ready]);
  const go = (id: Tab) => {
    setTab(id);
    frame.current?.contentWindow?.postMessage(
      { type: "kb-landing-section", id: tabs.find((t) => t.id === id)?.anchor },
      window.location.origin,
    );
  };
  async function publish() {
    if (!value) return;
    if (value.catalog.some((item) => item.prices && !validCatalogPrices(item.prices))) {
      toast.error(
        "Periksa harga katalog. Harga tidak boleh negatif. Untuk gratis, isi kedua harga Rp0; paket berbayar harus lebih tinggi dari harga template.",
      );
      return;
    }
    setBusy(true);
    try {
      await save(value);
      setBaseline(JSON.stringify(value));
      toast.success("Website berhasil diperbarui.");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (!value)
    return (
      <div className="ls-loading" role="status">
        {query.isError ? (
          <>
            <p>Konten belum dapat dimuat.</p>
            <button onClick={() => void query.refetch()}>Coba lagi</button>
          </>
        ) : (
          "Menyiapkan editor website…"
        )}
      </div>
    );
  const v = value;
  const set = <K extends keyof LandingContent>(key: K, next: LandingContent[K]) =>
    setValue((current) => (current ? { ...current, [key]: next } : current));
  const nested = <
    K extends
      "brand" | "navigation" | "appearance" | "about" | "collection" | "cta" | "footer" | "product",
  >(
    key: K,
    field: keyof LandingContent[K],
    next: string | string[],
  ) => set(key, { ...v[key], [field]: next });
  const field = (key: keyof LandingContent, label: string, area = false) => (
    <Field
      key={key}
      label={label}
      value={v[key] as string}
      onChange={(s) => set(key, s as never)}
      area={area}
    />
  );
  const text = (
    key: "brand" | "navigation" | "about" | "collection" | "cta" | "footer" | "product",
    name: string,
    label: string,
    area = false,
  ) => (
    <Field
      key={name}
      label={label}
      value={String((v[key] as unknown as Record<string, unknown>)[name])}
      onChange={(s) => nested(key, name as never, s)}
      area={area}
    />
  );
  const entries = resolveLandingCatalog(v.catalog);
  const updateEntry = (slug: string, patch: Partial<LandingCatalogEntry>) =>
    set(
      "catalog",
      entries.map((item) => (item.slug === slug ? { ...item, ...patch } : item)),
    );
  const moveEntry = (slug: string, delta: number) => {
    const next = [...entries];
    const from = next.findIndex((t) => t.slug === slug),
      to = from + delta;
    if (to < 0 || to >= next.length) return;
    [next[from], next[to]] = [next[to], next[from]];
    set("catalog", next);
  };
  const width = { desktop: 1440, tablet: 768, mobile: 390 }[device];
  const height = device === "desktop" ? 960 : device === "tablet" ? 1024 : 844;
  const scale = Math.min(
    1,
    Math.max(0.1, (stageSize.width - 32) / width),
    Math.max(0.1, (stageSize.height - 44) / height),
  );
  return (
    <div className={`landing-studio ${previewOnly ? "is-preview-only" : ""}`}>
      <header className="ls-header">
        <div className="ls-brand-heading">
          <button
            type="button"
            className="ls-icon ls-back"
            onClick={adminNavigation.toggle}
            aria-label={
              adminNavigation.expanded ? "Sembunyikan sidebar admin" : "Tampilkan sidebar admin"
            }
            aria-expanded={adminNavigation.expanded}
            aria-controls={adminNavigation.controls}
            title={
              adminNavigation.expanded ? "Sembunyikan sidebar admin" : "Tampilkan sidebar admin"
            }
          >
            {adminNavigation.expanded ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
          </button>
          <div className="ls-brand-logo">
            <BrandLogo />
          </div>
          <div className="ls-brand-divider" />
          <div className="ls-title-block">
            <span className="ls-eyebrow">WEBSITE STUDIO</span>
            <h1>Website & katalog</h1>
            <p>Ruang kreatif Usai Menanti.</p>
          </div>
        </div>
        <div className="ls-header-actions">
          <button className="ls-button ls-mobile-switch" onClick={() => setPreviewOnly((p) => !p)}>
            <Eye size={14} />
            {previewOnly ? "Kembali mengedit" : "Lihat preview"}
          </button>
          <span role="status" className={`ls-status ${dirty ? "is-draft" : ""}`}>
            <i />
            {busy ? "Menyimpan…" : dirty ? "Draf belum disimpan" : "Sesuai versi tersimpan"}
          </span>
          {dirty && (
            <button
              className="ls-button"
              onClick={() => setValue(mergeLanding(JSON.parse(baseline)))}
            >
              Batalkan perubahan
            </button>
          )}
          <button
            className="ls-button"
            onClick={() => {
              if (
                window.confirm(
                  "Kembalikan draf ke konten bawaan? Website publik belum berubah sampai disimpan.",
                )
              )
                setValue(mergeLanding(DEFAULT_LANDING));
            }}
          >
            <RotateCcw size={14} />
            Reset draf
          </button>
          <button
            className="ls-button ls-primary"
            disabled={busy || !dirty}
            onClick={() => void publish()}
          >
            <Save size={15} />
            {busy ? "Menyimpan…" : "Simpan ke website"}
          </button>
        </div>
      </header>
      {demoStore.identity()?.id.startsWith("demo-") && (
        <p className="ls-demo-note">
          Mode admin demo — perubahan disimpan di browser ini saja. Gunakan akun admin server untuk
          memperbarui website publik.
        </p>
      )}
      <div className="ls-workspace">
        <nav className="ls-sections" aria-label="Bagian website">
          <p>ISI WEBSITE</p>
          {tabs.map((item, i) => (
            <button
              key={item.id}
              className={tab === item.id ? "is-active" : ""}
              onClick={() => go(item.id)}
            >
              <span className="ls-section-number">0{i + 1}</span>
              <span>
                <strong>{item.title}</strong>
                <small>{item.subtitle}</small>
              </span>
              {tab === item.id && <span className="ls-active-dot" />}
            </button>
          ))}
          <div className="ls-sidebar-note">
            <Layers size={19} />
            <p>Preview mengikuti draf. Pengunjung melihat versi terakhir yang kamu simpan.</p>
            <a href="/" target="_blank" rel="noreferrer">
              Lihat website ↗
            </a>
          </div>
        </nav>
        <div className="ls-editor">
          <div className="ls-editor-heading">
            <span>EDIT BAGIAN</span>
            <h2>{tabs.find((t) => t.id === tab)?.title}</h2>
          </div>
          {tab === "hero" && (
            <>
              <Group title="Pesan utama" note="Gunakan judul singkat yang mudah diingat.">
                {field("eyebrow", "Teks pembuka")}
                {field("titleTop", "Judul baris pertama")}
                {field("titleBottom", "Judul baris kedua")}
                {field("subtitle", "Deskripsi", true)}
                <div className="ls-two">
                  {field("primaryCta", "Tombol katalog")}
                  {field("secondaryCta", "Tombol demo")}
                </div>
              </Group>
              <Group title="Visual sampul">
                <label className="ls-field">
                  <span>Template untuk tombol demo</span>
                  <select value={v.demoSlug} onChange={(e) => set("demoSlug", e.target.value)}>
                    {entries
                      .filter((t) => t.visible)
                      .map((t) => (
                        <option key={t.slug} value={t.slug}>
                          {t.name}
                        </option>
                      ))}
                  </select>
                </label>
                <ImageField
                  label="Foto utama"
                  value={v.heroImage}
                  onChange={(s) => set("heroImage", s)}
                />
                {Object.entries({
                  couple: "Nama pasangan pada ilustrasi",
                  date: "Tanggal singkat",
                  dateLong: "Tanggal panjang",
                  caption: "Kalimat pada ilustrasi",
                  recipient: "Nama penerima",
                  openLabel: "Label buka undangan",
                }).map(([k, label]) => text("product", k, label))}
              </Group>
              <Group title="Pengumuman">{field("announcement", "Pita pengumuman", true)}</Group>
            </>
          )}
          {tab === "about" && (
            <>
              <Group title="Cerita tentang produk">
                {text("about", "eyebrow", "Teks pembuka")}
                {text("about", "title", "Judul (Enter untuk baris baru)", true)}
                {text("about", "description", "Deskripsi", true)}
                {text("about", "button", "Tombol demo")}
              </Group>
              <Group title="Manfaat utama">
                {v.about.features.map((item, i) => (
                  <div className="ls-inline" key={i}>
                    <Field
                      label={`Manfaat ${i + 1}`}
                      value={item}
                      onChange={(s) =>
                        nested(
                          "about",
                          "features",
                          v.about.features.map((f, n) => (n === i ? s : f)),
                        )
                      }
                    />
                    <button
                      className="ls-icon"
                      aria-label={`Hapus manfaat ${i + 1}`}
                      onClick={() =>
                        nested(
                          "about",
                          "features",
                          v.about.features.filter((_, n) => n !== i),
                        )
                      }
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
                <button
                  className="ls-button"
                  disabled={v.about.features.length >= 6}
                  onClick={() => nested("about", "features", [...v.about.features, "Manfaat baru"])}
                >
                  <Plus size={14} />
                  Tambah manfaat
                </button>
              </Group>
              <Group title="Ilustrasi pengalaman">
                <ImageField
                  label="Foto undangan pendamping"
                  value={v.about.image}
                  onChange={(s) => nested("about", "image", s)}
                />
                {text("about", "caption", "Keterangan gambar")}
              </Group>
            </>
          )}
          {tab === "templates" && (
            <>
              <Group title="Judul koleksi">
                {text("collection", "eyebrow", "Teks pembuka")}
                {text("collection", "title", "Judul koleksi", true)}
                {text("collection", "description", "Deskripsi", true)}
                <div className="ls-two">
                  {text("collection", "previewLabel", "Tombol preview")}
                  {text("collection", "useLabel", "Tombol gunakan")}
                </div>
              </Group>
              <Group
                title="Katalog desain"
                note={`${entries.filter((t) => t.visible).length} desain aktif · ${entries.filter((t) => t.visible && t.featured).length} tampil di landing page. Pilih desain terdaftar untuk ditampilkan; harga berlaku untuk pembelian baru setelah disimpan.`}
              >
                <label className="ls-search">
                  <Search size={15} />
                  <input
                    aria-label="Cari template"
                    placeholder="Cari nama atau kategori…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </label>
                {entries
                  .filter((t) =>
                    `${t.name} ${t.category}`.toLowerCase().includes(search.toLowerCase()),
                  )
                  .map((item) => (
                    <details className="ls-catalog-item" key={item.slug}>
                      <summary>
                        <img src={item.cover} alt="" />
                        <span>
                          <strong>{item.name}</strong>
                          <small>
                            {item.category} · {rupiah(item.prices.template)} ·{" "}
                            {item.visible ? "Aktif" : "Disembunyikan"}
                          </small>
                        </span>
                        <span className="ls-catalog-edit">Edit</span>
                      </summary>
                      <div className="ls-catalog-fields">
                        <Field
                          label="Nama desain"
                          value={item.name}
                          onChange={(name) => updateEntry(item.slug, { name })}
                        />
                        <label className="ls-field">
                          <span>Kategori</span>
                          <select
                            value={item.category}
                            onChange={(e) => updateEntry(item.slug, { category: e.target.value })}
                          >
                            {CATALOG_CATEGORIES.map((c) => (
                              <option key={c}>{c}</option>
                            ))}
                          </select>
                        </label>
                        <div className="ls-price-editor">
                          <strong>Harga jual (IDR)</strong>
                          <div className="ls-two">
                            <label className="ls-field">
                              <span>Harga template</span>
                              <input
                                type="number"
                                inputMode="numeric"
                                min={0}
                                max={100000000}
                                step={1}
                                value={item.prices.template}
                                onChange={(e) =>
                                  updateEntry(item.slug, {
                                    prices: { ...item.prices, template: Number(e.target.value) },
                                  })
                                }
                              />
                            </label>
                            <label className="ls-field">
                              <span>Template + Guestbook QR (total)</span>
                              <input
                                type="number"
                                inputMode="numeric"
                                min={item.prices.template === 0 ? 0 : item.prices.template + 1000}
                                max={100000000}
                                step={1}
                                value={item.prices.guestbook}
                                onChange={(e) =>
                                  updateEntry(item.slug, {
                                    prices: { ...item.prices, guestbook: Number(e.target.value) },
                                  })
                                }
                              />
                            </label>
                          </div>
                          {validCatalogPrices(item.prices) ? (
                            <p>
                              Upgrade Guestbook:{" "}
                              <b>{rupiah(item.prices.guestbook - item.prices.template)}</b> ·
                              mengikuti selisih harga paket.
                            </p>
                          ) : (
                            <p role="alert" className="text-destructive">
                              Harga minimal Rp1.000. Paket QR harus minimal Rp1.000 di atas harga
                              template; maksimal Rp100.000.000.
                            </p>
                          )}
                          <small>
                            Harga ini dipakai di katalog dan checkout. Tagihan yang sudah dibuat
                            tetap memakai nominal sebelumnya.
                          </small>
                        </div>
                        <Field
                          label="Deskripsi desain"
                          area
                          value={item.description}
                          onChange={(description) => updateEntry(item.slug, { description })}
                        />
                        <ImageField
                          label="Thumbnail katalog"
                          value={item.cover}
                          onChange={(cover) => updateEntry(item.slug, { cover })}
                        />
                        <label className="ls-check">
                          <input
                            type="checkbox"
                            checked={item.visible}
                            onChange={(e) => updateEntry(item.slug, { visible: e.target.checked })}
                          />
                          Tampilkan dalam katalog
                        </label>
                        <label className="ls-check">
                          <input
                            type="checkbox"
                            checked={item.featured}
                            onChange={(e) => updateEntry(item.slug, { featured: e.target.checked })}
                          />
                          Tampilkan juga di landing page
                        </label>
                        <div className="ls-catalog-actions">
                          <button className="ls-button" onClick={() => setCatalogPreview(item)}>
                            <Eye size={14} />
                            Live preview
                          </button>
                          <button
                            className="ls-icon"
                            aria-label={`Naikkan ${item.name}`}
                            disabled={entries[0].slug === item.slug}
                            onClick={() => moveEntry(item.slug, -1)}
                          >
                            <ArrowUp size={16} />
                          </button>
                          <button
                            className="ls-icon"
                            aria-label={`Turunkan ${item.name}`}
                            disabled={entries.at(-1)?.slug === item.slug}
                            onClick={() => moveEntry(item.slug, 1)}
                          >
                            <ArrowDown size={16} />
                          </button>
                        </div>
                      </div>
                    </details>
                  ))}
                {entries.some((t) => !t.visible) && (
                  <label className="ls-field">
                    <span>Tambahkan desain ke katalog</span>
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value)
                          updateEntry(e.target.value, { visible: true, featured: true });
                      }}
                    >
                      <option value="">Pilih desain yang disembunyikan…</option>
                      {entries
                        .filter((t) => !t.visible)
                        .map((t) => (
                          <option key={t.slug} value={t.slug}>
                            {t.name}
                          </option>
                        ))}
                    </select>
                  </label>
                )}
                <Link to="/admin/workspace" className="ls-button">
                  <Layers size={14} />
                  Buka workspace editor undangan
                </Link>
              </Group>
              <Group title="Penawaran Guestbook" note="Teks promosi tidak mengubah harga checkout.">
                {text("collection", "bundleTitle", "Judul penawaran")}
                {text("collection", "bundleDescription", "Penjelasan", true)}
                {text("collection", "bundleButton", "Tombol penawaran")}
              </Group>
            </>
          )}
          {tab === "testimonials" && (
            <>
              <Group title="Cerita pelanggan">
                <Field
                  label="Teks pembuka"
                  value={v.testimonials.eyebrow}
                  onChange={(eyebrow) => set("testimonials", { ...v.testimonials, eyebrow })}
                />
                <Field
                  label="Judul"
                  value={v.testimonials.title}
                  onChange={(title) => set("testimonials", { ...v.testimonials, title })}
                />
              </Group>
              {v.testimonials.items.map((item, i) => (
                <Group key={i} title={`Testimoni ${i + 1}`}>
                  <Field
                    label="Nama pelanggan"
                    value={item.name}
                    onChange={(name) =>
                      set("testimonials", {
                        ...v.testimonials,
                        items: v.testimonials.items.map((t, n) => (n === i ? { ...t, name } : t)),
                      })
                    }
                  />
                  <Field
                    label="Ucapan"
                    area
                    value={item.text}
                    onChange={(text) =>
                      set("testimonials", {
                        ...v.testimonials,
                        items: v.testimonials.items.map((t, n) => (n === i ? { ...t, text } : t)),
                      })
                    }
                  />
                  <label className="ls-field">
                    <span>Rating</span>
                    <select
                      value={item.rating}
                      onChange={(e) =>
                        set("testimonials", {
                          ...v.testimonials,
                          items: v.testimonials.items.map((t, n) =>
                            n === i ? { ...t, rating: Number(e.target.value) } : t,
                          ),
                        })
                      }
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n} bintang
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    className="ls-button"
                    onClick={() =>
                      set("testimonials", {
                        ...v.testimonials,
                        items: v.testimonials.items.filter((_, n) => n !== i),
                      })
                    }
                  >
                    <Trash2 size={14} />
                    Hapus testimoni
                  </button>
                </Group>
              ))}
              <button
                className="ls-button"
                disabled={v.testimonials.items.length >= 20}
                onClick={() =>
                  set("testimonials", {
                    ...v.testimonials,
                    items: [
                      ...v.testimonials.items,
                      {
                        name: "Nama pelanggan",
                        text: "Tuliskan cerita pelanggan di sini.",
                        rating: 5,
                      },
                    ],
                  })
                }
              >
                <Plus size={14} />
                Tambah testimoni
              </button>
            </>
          )}
          {tab === "cta" && (
            <Group title="Ajakan terakhir">
              {text("cta", "title", "Judul")}
              {text("cta", "highlight", "Kalimat berwarna")}
              {text("cta", "description", "Deskripsi", true)}
              {text("cta", "button", "Teks tombol")}
              <ImageField
                label="Foto latar ajakan"
                value={v.cta.image}
                onChange={(s) => nested("cta", "image", s)}
              />
            </Group>
          )}
          {tab === "footer" && (
            <>
              <Group title="Tentang & hak cipta">
                {text("footer", "description", "Deskripsi brand", true)}
                {text("footer", "copyright", "Kalimat hak cipta")}
                {text("footer", "navigationLabel", "Judul navigasi")}
                {text("footer", "contactLabel", "Judul kontak")}
              </Group>
              <Group
                title="Kontak & sosial"
                note="Kosongkan tautan untuk menyembunyikan ikon sosial."
              >
                {field("whatsapp", "Nomor WhatsApp (contoh 6281234567890)")}
                {text("footer", "email", "Email")}
                {text("footer", "instagram", "URL Instagram")}
                {text("footer", "tiktok", "URL TikTok")}
              </Group>
            </>
          )}
          {tab === "brand" && (
            <>
              <Group title="Identitas website">
                {text("brand", "name", "Nama brand")}
                <ImageField
                  label="Logo versi gelap"
                  value={v.brand.logo}
                  onChange={(s) => nested("brand", "logo", s)}
                />
                <ImageField
                  label="Logo versi terang"
                  value={v.brand.logoLight}
                  onChange={(s) => nested("brand", "logoLight", s)}
                />
              </Group>
              <Group title="Palet website">
                {(
                  [
                    ["background", "Latar"],
                    ["ink", "Teks"],
                    ["accent", "Aksen"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="ls-color">
                    <span>{label}</span>
                    <input
                      type="color"
                      value={v.appearance[key]}
                      onChange={(e) => nested("appearance", key, e.target.value)}
                    />
                    <code>{v.appearance[key]}</code>
                  </label>
                ))}
              </Group>
              <Group title="Navigasi">
                {Object.entries({
                  templates: "Label katalog",
                  about: "Label pengalaman",
                  testimonials: "Label testimoni",
                  login: "Label masuk",
                }).map(([key, label]) => text("navigation", key, label))}
              </Group>
              <Group
                title="Urutan & visibilitas bagian"
                note="Sampul tetap di awal dan footer di akhir."
              >
                {v.sectionOrder.map((key, i) => (
                  <div className="ls-order" key={key}>
                    <label className="ls-check">
                      <input
                        type="checkbox"
                        checked={v.sections[key]}
                        onChange={(e) =>
                          set("sections", { ...v.sections, [key]: e.target.checked })
                        }
                      />
                      {tabs.find((t) => t.id === key)?.title}
                    </label>
                    <button
                      className="ls-icon"
                      aria-label={`Naikkan bagian ${key}`}
                      disabled={i === 0}
                      onClick={() => {
                        const next = [...v.sectionOrder];
                        [next[i - 1], next[i]] = [next[i], next[i - 1]];
                        set("sectionOrder", next);
                      }}
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      className="ls-icon"
                      aria-label={`Turunkan bagian ${key}`}
                      disabled={i === v.sectionOrder.length - 1}
                      onClick={() => {
                        const next = [...v.sectionOrder];
                        [next[i], next[i + 1]] = [next[i + 1], next[i]];
                        set("sectionOrder", next);
                      }}
                    >
                      <ArrowDown size={15} />
                    </button>
                  </div>
                ))}
              </Group>
            </>
          )}
        </div>
        <aside className="ls-preview">
          <div className="ls-preview-toolbar">
            <span>
              <i />
              LIVE PREVIEW
            </span>
            <div className="ls-devices">
              {(
                [
                  ["desktop", Monitor],
                  ["tablet", Tablet],
                  ["mobile", Smartphone],
                ] as const
              ).map(([key, Icon]) => (
                <button
                  key={key}
                  title={key}
                  aria-label={`Preview ${key}`}
                  aria-pressed={device === key}
                  className={device === key ? "is-active" : ""}
                  onClick={() => setDevice(key)}
                >
                  <Icon size={16} />
                </button>
              ))}
            </div>
            <button
              className="ls-icon"
              aria-label={previewOnly ? "Tampilkan editor" : "Perbesar preview"}
              onClick={() => setPreviewOnly((p) => !p)}
            >
              {previewOnly ? <X size={17} /> : <Eye size={17} />}
            </button>
          </div>
          <div className="ls-preview-stage" ref={stage}>
            <div style={{ width: width * scale, height: height * scale, position: "relative" }}>
              <iframe
                ref={frame}
                title="Live preview landing page"
                src="/?admin-preview=1"
                onLoad={() => {
                  setReady(true);
                  frame.current?.contentWindow?.postMessage(
                    { type: "kb-landing-draft", content: value },
                    window.location.origin,
                  );
                }}
                style={{ width, height, transform: `scale(${scale})`, transformOrigin: "top left" }}
              />
            </div>
          </div>
          <footer>
            <span>
              {width} × {height}
            </span>
            <span>{dirty ? "Draf · belum dipublikasikan" : "Versi tersimpan"}</span>
          </footer>
        </aside>
      </div>
      <Dialog
        open={!!catalogPreview}
        onOpenChange={(open) => {
          if (!open) setCatalogPreview(null);
        }}
      >
        <DialogContent className="ls-template-dialog">
          {catalogPreview && (
            <>
              <header>
                <div>
                  <DialogTitle>{catalogPreview.name}</DialogTitle>
                  <DialogDescription>Preview interaktif undangan</DialogDescription>
                </div>
                <button
                  autoFocus
                  className="ls-icon"
                  aria-label="Tutup preview template"
                  onClick={() => setCatalogPreview(null)}
                >
                  <X size={20} />
                </button>
              </header>
              <iframe
                src={`/template-preview/${encodeURIComponent(catalogPreview.slug)}`}
                title={`Preview ${catalogPreview.name}`}
                allow="autoplay"
              />
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
