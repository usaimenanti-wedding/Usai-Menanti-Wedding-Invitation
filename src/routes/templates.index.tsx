import { publicHead } from "@/lib/seo.mjs";
import { TemplatePrice } from "@/components/guestbook/TemplatePrice";
import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { usePublishedCatalog } from "@/lib/kb/landingCatalog";

export const Route = createFileRoute("/templates/")({
  head: () => publicHead({ title: "Template Undangan Digital Pernikahan | Usai Menanti", description: "Pilih template undangan digital pernikahan bergaya botanical, modern, sinematik, hingga heritage. Lihat desain dan sesuaikan undangan untuk hari pernikahanmu.", path: "/templates" }),
  component: TemplatesPage,
});

function TemplatesPage() {
  const catalog = usePublishedCatalog();
  const CATEGORIES = ["Semua", ...new Set(catalog.map((t) => t.category))];
  const [category, setCategory] = useState("Semua");
  const [creating, setCreating] = useState<string | null>(null);
  const navigate = useNavigate();

  const items = catalog.filter((t) => category === "Semua" || t.category === category);

  async function chooseTemplate(slug: string) {
    setCreating(slug);
    try {
      navigate({ to: "/templates/$slug", params: { slug } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal membuat undangan.");
    } finally {
      setCreating(null);
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft size={15} /> Kembali ke beranda
        </Link>

        <header className="mt-8 max-w-2xl">
          <p className="flex items-center gap-3 text-[9px] font-semibold uppercase tracking-[.2em] text-muted-foreground">
            <span className="h-px w-6 bg-primary" /> Katalog template
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
            Pilih desain untuk kisah kalian
          </h1>
          <p className="mt-4 text-muted-foreground">
            Sesuaikan nama, informasi acara, dan foto. Pilihan warna mengikuti karakter tiap
            template; susunan desain tetap terjaga.
          </p>
        </header>

        <div className="mt-8 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-4 py-2 text-sm transition ${
                category === c
                  ? "bg-foreground text-background"
                  : "border border-border text-muted-foreground hover:bg-secondary"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((t, i) => (
            <motion.article
              key={t.slug}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="group overflow-hidden rounded-3xl border border-border bg-card shadow-soft"
            >
              <Link to="/templates/$slug" params={{ slug: t.slug }} className="block">
                <div className="aspect-[3/4] overflow-hidden bg-muted">
                  <img
                    src={t.cover}
                    alt={`Template undangan ${t.name}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
              </Link>
              <div className="p-5">
                <p className="text-[10px] uppercase tracking-[.16em] text-muted-foreground">
                  {t.category}
                </p>
                <h2 className="mt-2 text-lg font-semibold">{t.name}</h2>
                <TemplatePrice slug={t.slug} />
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{t.description}</p>
                <div className="mt-5 flex gap-2">
                  <button
                    onClick={() => chooseTemplate(t.slug)}
                    disabled={creating === t.slug}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-sm font-medium text-background transition hover:bg-primary disabled:opacity-60"
                  >
                    {creating === t.slug ? <Loader2 size={14} className="animate-spin" /> : null}
                    Gunakan
                  </button>
                  <Link
                    to="/templates/$slug"
                    params={{ slug: t.slug }}
                    className="rounded-full border border-border px-4 py-2.5 text-sm transition hover:bg-secondary"
                  >
                    Detail
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </main>
  );
}
