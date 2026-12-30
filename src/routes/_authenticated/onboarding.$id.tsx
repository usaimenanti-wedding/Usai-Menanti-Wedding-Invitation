import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import * as api from "@/lib/kb/api";
import { slugify } from "@/lib/kb/types";
import { templateName } from "@/lib/kb/catalog";

export const Route = createFileRoute("/_authenticated/onboarding/$id")({
  head: () => ({ meta: [
    { title: "Detail Acara — Usai Menanti" },
    { name: "description", content: "Lengkapi detail acara dan alamat undangan pernikahan." },
    { property: "og:title", content: "Detail Acara — Usai Menanti" },
    { property: "og:description", content: "Lengkapi detail acara dan alamat undangan pernikahan." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Onboarding,
});

const STEPS = ["Mempelai", "Acara", "Alamat"];

function Onboarding() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { data: invitation, isLoading } = useQuery({
    queryKey: ["invitation", id],
    queryFn: () => api.getInvitation(id),
  });

  const [step, setStep] = useState(0);
  const [groom, setGroom] = useState("");
  const [bride, setBride] = useState("");
  const [date, setDate] = useState("");
  const [venue, setVenue] = useState("");
  const [slug, setSlug] = useState("");
  const [saving, setSaving] = useState(false);

  const suggested = slugify(groom && bride ? `${groom}-${bride}` : "undangan-kami");

  async function finish() {
    setSaving(true);
    try {
      const desired = slugify(slug || suggested);
      const free = await api.isSlugAvailable(desired, id);
      const finalSlug = free ? desired : `${desired}-${Math.random().toString(36).slice(2, 5)}`;
      await api.updateInvitation(id, {
        title: groom && bride ? `${groom} & ${bride}` : "Undangan Kami",
        groom_name: groom.trim() || null,
        bride_name: bride.trim() || null,
        wedding_date: date ? new Date(date).toISOString() : null,
        venue: venue.trim() || null,
        slug: finalSlug,
      });
      toast.success("Detail acara tersimpan. Saatnya menyesuaikan desain!");
      navigate({ to: "/dashboard/edit/$id", params: { id } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  if (isLoading) {
    return (
      <main className="grid min-h-screen place-items-center">
        <Loader2 className="animate-spin text-muted-foreground" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-luxe px-5 py-16">
      <div className="mx-auto w-full max-w-lg rounded-3xl border border-border bg-card p-8 shadow-luxe">
        <p className="text-[9px] font-semibold uppercase tracking-[.2em] text-muted-foreground">
          Template {templateName(invitation?.template_slug)}
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Ceritakan tentang hari kalian</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Tiga langkah singkat, lalu kamu bisa langsung menyesuaikan desainnya.
        </p>

        <div className="mt-6 flex items-center gap-2">
          {STEPS.map((label, i) => (
            <div key={label} className="flex flex-1 items-center gap-2">
              <span
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-medium ${
                  i <= step ? "bg-foreground text-background" : "border border-border text-muted-foreground"
                }`}
              >
                {i < step ? <Check size={13} /> : i + 1}
              </span>
              <span className="hidden text-xs text-muted-foreground sm:block">{label}</span>
              {i < STEPS.length - 1 ? <span className="h-px flex-1 bg-border" /> : null}
            </div>
          ))}
        </div>

        <div className="mt-8 space-y-3">
          {step === 0 ? (
            <>
              <Input label="Nama mempelai pria" value={groom} onChange={setGroom} placeholder="Gilang" />
              <Input label="Nama mempelai wanita" value={bride} onChange={setBride} placeholder="Delia" />
            </>
          ) : null}
          {step === 1 ? (
            <>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-[.16em] text-muted-foreground">
                  Tanggal & waktu acara
                </label>
                <input
                  type="datetime-local"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>
              <Input
                label="Lokasi acara"
                value={venue}
                onChange={setVenue}
                placeholder="Grand Ballroom, Jakarta"
              />
            </>
          ) : null}
          {step === 2 ? (
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-[.16em] text-muted-foreground">
                Alamat undangan
              </label>
              <div className="mt-2 flex items-center gap-1 rounded-xl border border-border bg-background px-3 py-2.5">
                <span className="text-xs text-muted-foreground">/</span>
                <input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder={suggested}
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Tautan undanganmu: <strong>/{slugify(slug || suggested)}</strong>
              </p>
            </div>
          ) : null}
        </div>

        <div className="mt-8 flex items-center justify-between">
          <button
            onClick={() => (step === 0 ? navigate({ to: "/templates" }) : setStep(step - 1))}
            className="rounded-full border border-border px-5 py-2.5 text-sm transition hover:bg-secondary"
          >
            {step === 0 ? "Batal" : "Kembali"}
          </button>
          {step < STEPS.length - 1 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-2.5 text-sm font-medium text-background transition hover:bg-primary"
            >
              Lanjut <ArrowRight size={15} />
            </button>
          ) : (
            <button
              onClick={finish}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-2.5 text-sm font-medium text-background transition hover:bg-primary disabled:opacity-60"
            >
              {saving ? <Loader2 size={15} className="animate-spin" /> : null}
              Mulai Desain
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

function Input({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="text-[10px] font-semibold uppercase tracking-[.16em] text-muted-foreground">
        {label}
      </label>
      <input
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
      />
    </div>
  );
}
