import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { BarChart3, Eye, Monitor, Smartphone } from "lucide-react";
import { useActiveInvitation, useAnalytics, useViews } from "@/lib/kb/hooks";
import { EmptyState, PageHeader, Panel, StatCard } from "@/components/dashboard/primitives";
import { InvitationSwitcher } from "@/components/dashboard/InvitationSwitcher";
import { RsvpDonut, ViewsChart } from "@/components/dashboard/charts";

export const Route = createFileRoute("/_authenticated/dashboard/analytics")({
  head: () => ({ meta: [
    { title: "Statistik Undangan — Usai Menanti" },
    { name: "description", content: "Pantau kunjungan dan respons tamu undangan." },
    { property: "og:title", content: "Statistik Undangan — Usai Menanti" },
    { property: "og:description", content: "Pantau kunjungan dan respons tamu undangan." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AnalyticsPage,
});

const RANGES = [
  { id: "today", label: "Hari ini" },
  { id: "7d", label: "7 hari" },
  { id: "30d", label: "30 hari" },
] as const;

function AnalyticsPage() {
  const { invitation, invitations, setActiveId } = useActiveInvitation();
  const [range, setRange] = useState<"today" | "7d" | "30d">("7d");
  const { summary } = useAnalytics(invitation ?? null, range);
  const { data: views } = useViews(invitation?.id);

  if (!invitation) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Analitik" title="Statistik Undangan" />
        <EmptyState
          icon={<BarChart3 size={20} />}
          title="Belum ada data"
          description="Statistik muncul setelah undanganmu dipublikasikan dan dikunjungi tamu."
          actionLabel="Pilih Template"
          to="/templates"
        />
      </div>
    );
  }

  const rows = views ?? [];
  const mobile = rows.filter((v) => v.device === "mobile").length;
  const desktop = rows.length - mobile;
  const referrers = Object.entries(
    rows.reduce<Record<string, number>>((acc, v) => {
      const key = v.referrer ? new URL(v.referrer, "https://x").hostname || "Langsung" : "Langsung";
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Analitik"
        title="Statistik Undangan"
        description="Pantau kunjungan dan respons tamu secara real-time."
        action={
          <div className="flex gap-1 rounded-full border border-border p-1 text-xs">
            {RANGES.map((r) => (
              <button
                key={r.id}
                onClick={() => setRange(r.id)}
                className={`rounded-full px-3 py-1.5 transition ${
                  range === r.id ? "bg-foreground text-background" : "text-muted-foreground"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        }
      />

      <InvitationSwitcher invitation={invitation} invitations={invitations} onChange={setActiveId} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Kunjungan"
          value={summary.totalViews}
          growth={summary.viewsGrowth}
          hint="dibanding periode sebelumnya"
          icon={<Eye size={16} />}
        />
        <StatCard label="Tamu" value={summary.totalGuests} hint={`${summary.invitedPax} pax diundang`} />
        <StatCard label="Hadir" value={summary.confirmed} hint={`${summary.confirmedPax} pax`} />
        <StatCard
          label="Tingkat Respons"
          value={`${summary.totalGuests ? Math.round(((summary.confirmed + summary.declined) / summary.totalGuests) * 100) : 0}%`}
          hint="tamu yang sudah menjawab"
        />
      </div>

      <Panel>
        <h2 className="text-sm font-semibold">Grafik kunjungan</h2>
        <div className="mt-4">
          <ViewsChart data={summary.series} />
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <h2 className="text-sm font-semibold">Status kehadiran</h2>
          <div className="mt-4">
            <RsvpDonut data={summary.distribution} />
          </div>
        </Panel>

        <Panel>
          <h2 className="text-sm font-semibold">Perangkat & sumber kunjungan</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-background p-4">
              <Smartphone size={16} className="text-primary" />
              <p className="mt-2 text-2xl font-semibold tabular-nums">{mobile}</p>
              <p className="text-xs text-muted-foreground">Mobile</p>
            </div>
            <div className="rounded-xl border border-border bg-background p-4">
              <Monitor size={16} className="text-primary" />
              <p className="mt-2 text-2xl font-semibold tabular-nums">{desktop}</p>
              <p className="text-xs text-muted-foreground">Desktop</p>
            </div>
          </div>
          <ul className="mt-4 space-y-2">
            {referrers.length ? (
              referrers.map(([name, count]) => (
                <li key={name} className="flex items-center justify-between text-sm">
                  <span className="truncate text-muted-foreground">{name}</span>
                  <span className="tabular-nums font-medium">{count}</span>
                </li>
              ))
            ) : (
              <li className="text-sm text-muted-foreground">Belum ada data kunjungan.</li>
            )}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
