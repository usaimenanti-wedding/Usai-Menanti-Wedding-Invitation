import { publicHead } from "@/lib/seo.mjs";
import { useTemplatePrices, usePublishedCatalog } from "@/lib/kb/landingCatalog";
import { templateMetadata } from "@/lib/kb/catalogMetadata";
import { PackageSelector } from "@/components/guestbook/TemplatePrice";
import { type InvitationPlan, planPrice, rupiah } from "@/lib/kb/pricing";
import { TemplatePrice } from "@/components/guestbook/TemplatePrice";
import { useState } from "react";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { getCatalogItem } from "@/lib/kb/catalog";

export const Route = createFileRoute("/templates/$slug")({
  validateSearch: (search: Record<string, unknown>): { plan?: InvitationPlan } => ({
    plan: search.plan === "guestbook" ? "guestbook" : "template",
  }),
  loader: ({ params }) => {
    const item = getCatalogItem(params.slug);
    if (!item) throw notFound();
    return { item };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Template tidak tersedia — Usai Menanti" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { item } = loaderData;
    return publicHead({ title: `${item.name} — Template Undangan Digital Pernikahan | Usai Menanti`, description: item.description, path: `/templates/${item.slug}`, noindex: item.slug === "mekar-cerita-gratis" });
  },
  errorComponent: () => <TemplateMissing />,
  notFoundComponent: () => <TemplateMissing />,
  component: TemplateDetail,
});

function TemplateMissing() {
  return (
    <main className="grid min-h-screen place-items-center px-5 text-center">
      <div>
        <h1 className="text-2xl font-semibold">Template tidak ditemukan</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Coba pilih desain lain dari katalog kami.
        </p>
        <Link
          to="/templates"
          className="mt-6 inline-flex rounded-full bg-foreground px-6 py-2.5 text-sm font-medium text-background"
        >
          Lihat semua template
        </Link>
      </div>
    </main>
  );
}

const FEATURES = [
  "RSVP kehadiran otomatis",
  "Ucapan & doa dari tamu",
  "Tautan personal per tamu",
  "Statistik kunjungan real-time",
  "Musik latar & galeri foto",
  "Tampil sempurna di ponsel",
];

function TemplateDetail() {
  const { item: original } = Route.useLoaderData();
  const catalog = usePublishedCatalog();
  const item = catalog.find((t) => t.slug === original.slug) ?? original;
  const prices = useTemplatePrices(item.slug);
  const initialPlan = Route.useSearch().plan;
  const [plan, setPlan] = useState<InvitationPlan>(initialPlan ?? "template");
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();
  const others = catalog.filter((t) => t.slug !== item.slug).slice(0, 3);

  async function useTemplate() {
    setCreating(true);
    try {
      navigate({ to: "/checkout", search: { template: item.slug, plan } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal membuat undangan.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
        <Link
          to="/templates"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft size={15} /> Semua template
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
          <div className="overflow-hidden rounded-3xl border border-border bg-muted shadow-luxe">
            <img
              src={item.cover}
              alt={`Pratinjau template undangan ${item.name}`}
              className="w-full object-cover"
            />
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[.16em] text-muted-foreground">
              {item.category}
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight">{item.name}</h1>
            <p className="mt-4 text-muted-foreground">{item.description}</p>

            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {FEATURES.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/15 text-primary">
                    <Check size={12} />
                  </span>
                  {f}
                </li>
              ))}
            </ul>

            <PackageSelector slug={item.slug} value={plan} onChange={setPlan} />
            <button
              onClick={useTemplate}
              disabled={creating}
              className="mt-9 inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3 text-sm font-medium text-background transition hover:bg-primary disabled:opacity-60"
            >
              {creating ? <Loader2 size={15} className="animate-spin" /> : null}
              {planPrice(plan, prices) === 0 ? (
                "Gunakan template gratis"
              ) : (
                <>
                  Beli {plan === "guestbook" ? "Template + Guestbook" : "Template"} ·{" "}
                  {rupiah(planPrice(plan, prices))}
                </>
              )}
            </button>
            <p className="mt-3 text-xs text-muted-foreground">
              {planPrice(plan, prices) === 0
                ? "Tanpa pembayaran. Buat akun atau masuk untuk menyimpan dan mengedit undanganmu."
                : "Bayar dahulu, lalu buat akun. Template yang dibeli terkunci; desain lain dibeli terpisah."}
            </p>
          </div>
        </div>

        <section className="mt-16">
          <h2 className="text-lg font-semibold">Template lainnya</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-3">
            {others.map((t) => (
              <Link
                key={t.slug}
                to="/templates/$slug"
                params={{ slug: t.slug }}
                className="group overflow-hidden rounded-2xl border border-border bg-card"
              >
                <div className="aspect-[3/4] overflow-hidden bg-muted">
                  <img
                    src={t.cover}
                    alt={`Template ${t.name}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <p className="text-sm font-medium">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.category}</p>
                  <TemplatePrice slug={t.slug} />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
