import { usePublishedCatalog } from "@/lib/kb/landingCatalog";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  useWorkspaceSyncStatus,
  importWorkspace,
  isServerWorkspacePage,
} from "@/lib/kb/workspaceSync";
import { toast } from "sonner";
import { TEMPLATE_PRICE, rupiah } from "@/lib/kb/pricing";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, Pencil, Eye, Globe2 } from "lucide-react";
import { useBuilder } from "@/builder/store";
import { TEMPLATES } from "@/builder/templates";
import { demoStore } from "@/lib/data/client";
import { BrandLogo } from "@/components/BrandLogo";

export const Route = createFileRoute("/admin/workspace")({
  head: () => ({
    meta: [
      { title: "Editor Workspace — Admin Usai Menanti" },
      { name: "description", content: "Kelola dan edit undangan digital Usai Menanti." },
      { property: "og:title", content: "Admin — Usai Menanti" },
      { property: "og:description", content: "Kelola dan edit undangan digital Usai Menanti." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminIndex,
});

function AdminIndex() {
  const catalog = usePublishedCatalog();
  const { pages, hydrate, createPage, deletePage, togglePublish } = useBuilder();
  const [showNew, setShowNew] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const navigate = useNavigate();
  const syncStatus = useWorkspaceSyncStatus();
  const [importing, setImporting] = useState(false);
  const pendingLocal = pages.filter((p) => !isServerWorkspacePage(p.id));
  const moveLocal = async () => {
    setImporting(true);
    try {
      await importWorkspace(pages);
      toast.success("Halaman workspace tersimpan di server.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Pemindahan gagal.");
    } finally {
      setImporting(false);
    }
  };
  const localDemo = demoStore.identity()?.id.startsWith("demo-");
  const exportLocal = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          { format: "kisah-berdua-workspace-v1", exportedAt: new Date().toISOString(), pages },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "usai-menanti-workspace-backup.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    hydrate().catch((e) =>
      toast.error(e instanceof Error ? e.message : "Workspace server belum dapat dimuat."),
    );
  }, [hydrate]);

  return (
    <div className="bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 lg:px-8">
          <p className="min-w-0 text-sm font-semibold">Template &amp; Halaman Editor</p>
          <button
            onClick={() => setShowNew(true)}
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-xs font-semibold text-background transition hover:bg-primary"
          >
            <Plus size={16} /> Undangan Baru
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        {!localDemo && (
          <div role="status" className="mb-8 rounded-2xl border border-border bg-card p-5 text-sm">
            <strong>Workspace admin server</strong>
            <p className="mt-2">
              {syncStatus}. Halaman yang sudah tersimpan di server dapat dibuka menggunakan akun
              admin ini dari browser lain.
            </p>
            {pendingLocal.length > 0 && (
              <p className="mt-2">{pendingLocal.length} halaman lokal belum dipindahkan.</p>
            )}
            <div className="mt-4 flex flex-wrap gap-3">
              {pendingLocal.length > 0 && (
                <button
                  disabled={importing}
                  onClick={moveLocal}
                  className="rounded-full bg-foreground px-4 py-2 text-background"
                >
                  {importing ? "Memindahkan…" : "Pindahkan halaman lokal ke server"}
                </button>
              )}
              <button onClick={exportLocal} className="rounded-full border px-4 py-2">
                Ekspor cadangan workspace
              </button>
            </div>
          </div>
        )}
        {localDemo && (
          <div
            role="status"
            className="mb-8 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950"
          >
            <strong>Mode admin demo · penyimpanan browser</strong>
            <p className="mt-2">
              Halaman workspace ini disimpan lokal di browser ini, belum tersinkron ke Supabase.
              Membuka browser lain tidak membawa data ini. Simpan cadangan sebelum memindahkan
              perangkat atau menghapus data browser.
            </p>
            <button
              type="button"
              onClick={exportLocal}
              className="mt-4 rounded-full border border-amber-700 px-4 py-2 font-medium"
            >
              Ekspor cadangan workspace
            </button>
          </div>
        )}

        <div className="mb-10 border-b border-border pb-8">
          <p className="flex items-center gap-3 text-[9px] font-semibold uppercase tracking-[.2em] text-muted-foreground">
            <span className="h-px w-6 bg-primary" />
            Ruang kerja
          </p>
          <h1 className="mt-4 text-4xl font-semibold">Halaman Undanganmu</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Buat, edit, dan publikasikan undangan digital secara visual.
          </p>
        </div>

        {pages.length === 0 ? (
          <div className="border border-dashed border-border bg-card p-16 text-center">
            <div className="text-3xl font-semibold">Belum ada undangan</div>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              Mulai dengan memilih sebuah template — kamu bisa kustom semuanya.
            </p>
            <button
              onClick={() => setShowNew(true)}
              className="mt-6 inline-flex rounded-full bg-foreground text-background px-6 py-3 text-sm"
            >
              Mulai sekarang
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pages.map((p) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="group overflow-hidden border border-border bg-card transition hover:border-primary"
              >
                <div className="aspect-[4/3] bg-muted p-6">
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-full px-3 py-1 text-[9px] font-semibold uppercase ${p.published ? "bg-foreground text-background" : "border border-border text-muted-foreground"}`}
                    >
                      {p.published ? "Published" : "Draft"}
                    </span>
                    <span className="text-[10px] uppercase tracking-widest text-foreground/60">
                      {p.elements.length} blok
                    </span>
                  </div>
                  <div className="mt-10 line-clamp-2 text-3xl font-semibold">{p.title}</div>
                  <div className="mt-2 text-xs text-muted-foreground">/u/{p.slug}</div>
                </div>
                <div className="flex items-center justify-between gap-2 p-4">
                  <Link
                    to="/admin/editor/$id"
                    params={{ id: p.id }}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-foreground py-2 text-xs font-semibold text-background"
                  >
                    <Pencil size={13} /> Edit
                  </Link>
                  <Link
                    to="/u/$slug"
                    params={{ slug: p.slug }}
                    target="_blank"
                    className="grid h-9 w-9 place-items-center rounded-full border border-border hover:bg-muted"
                  >
                    <Eye size={14} />
                  </Link>
                  <button
                    onClick={() => togglePublish(p.id)}
                    className="grid h-9 w-9 place-items-center rounded-full border border-border hover:bg-muted"
                    title="Toggle publish"
                  >
                    <Globe2 size={14} />
                  </button>
                  <button
                    onClick={() => confirm("Hapus undangan ini?") && deletePage(p.id)}
                    className="grid h-9 w-9 place-items-center rounded-full border border-border text-destructive hover:bg-muted"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      <Dialog open={showNew} onOpenChange={setShowNew}>
        <DialogContent
          aria-describedby={undefined}
          className="flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-4xl flex-col gap-0 overflow-hidden rounded-none p-0 shadow-luxe"
        >
          <div className="shrink-0 px-6 pb-5 pt-8 text-center sm:px-8">
            <div className="text-[9px] font-semibold uppercase tracking-[0.2em] text-primary">
              Pilih Template
            </div>
            <DialogTitle className="mt-2 text-2xl font-semibold sm:text-3xl">
              Mulai dari template favoritmu
            </DialogTitle>
          </div>
          <div
            data-template-picker-scroll
            className="min-h-0 overflow-y-auto overscroll-contain px-6 pb-6 sm:px-8 sm:pb-8"
          >
            <label className="block text-sm">
              Nama halaman
              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                maxLength={200}
                placeholder="Contoh: Undangan Reza"
                className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3"
              />
            </label>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    const title = newTitle.trim() || t.name;
                    const page = createPage(title, t.build(), t.id);
                    setShowNew(false);
                    navigate({ to: "/admin/editor/$id", params: { id: page.id } });
                  }}
                  className="group overflow-hidden border border-border bg-card text-left transition hover:border-primary"
                >
                  <img
                    src={t.cover}
                    alt={t.name}
                    className="aspect-[3/4] w-full object-cover transition group-hover:scale-105"
                  />
                  <div className="p-3">
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="mt-1 text-sm">
                      {rupiah(
                        catalog.find((item) => item.slug === t.id)?.prices.template ??
                          TEMPLATE_PRICE,
                      )}
                    </div>
                    <div className="text-[10px] uppercase tracking-widest text-foreground/50">
                      {t.category}
                    </div>
                  </div>
                </button>
              ))}
            </div>
            <div className="mt-5 text-center">
              <button
                onClick={() => {
                  const title = newTitle.trim() || "Undangan Baru";
                  const page = createPage(title, []);
                  setShowNew(false);
                  navigate({ to: "/admin/editor/$id", params: { id: page.id } });
                }}
                className="text-xs uppercase tracking-widest text-foreground/60 hover:text-foreground"
              >
                atau mulai dari kanvas kosong →
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
