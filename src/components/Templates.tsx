import { rupiah } from "@/lib/kb/pricing";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { TemplatePrice } from "@/components/guestbook/TemplatePrice";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useCatalogPricingSummary, usePublishedCatalog } from "@/lib/kb/landingCatalog";
import { DEFAULT_LANDING, useLandingContent } from "@/lib/kb/siteContent";

type PreviewTemplate = { id: string; slug: string; name: string; category: string; img: string };
export function Templates() {
  const c = (useLandingContent().data ?? DEFAULT_LANDING).collection;
  const prices = useCatalogPricingSummary();
  const bundleTitle =
    c.bundleTitle === DEFAULT_LANDING.collection.bundleTitle
      ? `Template + Guestbook QR · ${prices.varied ? "mulai " : ""}${rupiah(prices.guestbook)} total`
      : c.bundleTitle;
  const bundleDescription =
    c.bundleDescription === DEFAULT_LANDING.collection.bundleDescription
      ? "Paket sudah termasuk template undangan. Tamu yang memilih Hadir menerima QR-Code untuk check-in saat tiba di acara."
      : c.bundleDescription;
  const templates = usePublishedCatalog()
    .filter((t) => t.featured)
    .map((t) => ({ ...t, id: t.slug, img: t.cover }));
  const categories = ["Semua", ...new Set(templates.map((t) => t.category))];
  const [cat, setCat] = useState<string>("Semua");
  const [preview, setPreview] = useState<PreviewTemplate | null>(null);

  const previewOpen = !!preview;
  useEffect(() => {
    if (!previewOpen) return;
    const body = document.body;
    const html = document.documentElement;
    const y = window.scrollY;
    const previous = {
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      overflow: html.style.overflow,
      behavior: html.style.scrollBehavior,
    };
    body.style.position = "fixed";
    body.style.top = `-${y}px`;
    body.style.width = "100%";
    html.style.overflow = "hidden";
    return () => {
      body.style.position = previous.position;
      body.style.top = previous.top;
      body.style.width = previous.width;
      html.style.overflow = previous.overflow;
      html.style.scrollBehavior = "auto";
      window.scrollTo(0, y);
      html.style.scrollBehavior = previous.behavior;
    };
  }, [previewOpen]);

  const filtered =
    !categories.includes(cat) || cat === "Semua"
      ? templates
      : templates.filter((t) => t.category === cat);

  return (
    <section id="templates" className="relative bg-foreground px-5 py-24 text-background lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr] lg:items-end">
          <div>
            <p className="flex items-center gap-3 text-[9px] font-semibold uppercase tracking-[.2em] text-primary">
              <span className="h-px w-6 bg-primary" />
              {c.eyebrow}
            </p>
            <h2 className="mt-5 text-4xl font-semibold leading-tight sm:text-5xl">
              {c.title.split("\n").map((line, i) => (
                <span className="block" key={i}>
                  {line}
                </span>
              ))}
            </h2>
          </div>
          <p className="max-w-lg text-sm text-background/55 lg:justify-self-end">{c.description}</p>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-2 border-y border-background/15 py-4">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full px-4 py-2 text-[10px] font-semibold uppercase transition ${
                cat === c
                  ? "bg-background text-foreground"
                  : "text-background/55 hover:text-background"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <motion.div layout className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((t, i) => (
              <motion.article
                key={t.id}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className="group relative overflow-hidden border border-background/15 bg-foreground transition-all duration-500 hover:border-primary"
              >
                <div className="relative aspect-[3/4] overflow-hidden">
                  <img
                    src={t.img}
                    alt={`Thumbnail desain ${t.name}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition" />
                </div>
                <div className="p-5">
                  <div>
                    <h3 className="text-lg font-semibold text-background">{t.name}</h3>
                    <TemplatePrice dark slug={t.slug} />
                    <p className="text-[9px] uppercase tracking-[.18em] text-background/45">
                      {t.category}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      onClick={() => setPreview(t)}
                      className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-background px-4 py-2 text-xs text-foreground transition hover:bg-background/90"
                    >
                      <Eye size={15} /> {c.previewLabel}
                    </button>
                    <Link
                      to="/templates/$slug"
                      params={{ slug: t.slug }}
                      className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-background/30 px-4 py-2 text-xs text-background transition hover:bg-background hover:text-foreground"
                    >
                      {c.useLabel}
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      <div className="mx-auto mb-16 max-w-7xl rounded-2xl border border-background/20 bg-background/5 p-6 text-background sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div>
          <p className="text-lg font-semibold">{bundleTitle}</p>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-background/70">
            {bundleDescription}
          </p>
        </div>
        <a
          href="/templates"
          className="mt-4 inline-flex min-h-11 shrink-0 items-center rounded-full bg-background px-5 text-sm text-foreground sm:mt-0"
        >
          {c.bundleButton}
        </a>
      </div>

      <Dialog
        open={!!preview}
        onOpenChange={(open) => {
          if (!open) setPreview(null);
        }}
      >
        <DialogContent className="flex h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-5xl flex-col gap-0 overflow-hidden overscroll-none p-0 text-foreground">
          {preview && (
            <>
              <div className="shrink-0 border-b border-border px-5 py-4 pr-12">
                <DialogTitle>{preview.name}</DialogTitle>
                <DialogDescription className="mt-1 text-xs">
                  Preview undangan interaktif · pengiriman formulir dinonaktifkan
                </DialogDescription>
              </div>
              <iframe
                key={preview.slug}
                src={`/template-preview/${encodeURIComponent(preview.slug)}`}
                title={`Preview undangan ${preview.name}`}
                className="min-h-0 w-full flex-1 border-0 bg-background"
                allow="autoplay"
              />
              <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border px-5 py-3">
                <span className="text-xs text-muted-foreground">
                  Buka undangan dan scroll untuk menjelajahi isinya.
                </span>
                <Link
                  to="/templates/$slug"
                  params={{ slug: preview.slug }}
                  className="shrink-0 rounded-full bg-foreground px-4 py-2 text-xs text-background"
                >
                  Gunakan Template
                </Link>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
