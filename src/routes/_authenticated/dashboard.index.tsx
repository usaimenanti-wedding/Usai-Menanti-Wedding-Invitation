import { createFileRoute, Link } from "@tanstack/react-router";
import { Eye, Heart, MessageCircle, Users } from "lucide-react";
import { useActiveInvitation, useAnalytics, useWishes } from "@/lib/kb/hooks";
import { useAuth } from "@/hooks/useAuth";
import { formatDate, relativeTime } from "@/lib/kb/types";
import { PageHeader, Panel, SkeletonCards, StatCard, EmptyState } from "@/components/dashboard/primitives";
import { InvitationSwitcher } from "@/components/dashboard/InvitationSwitcher";
import { InvitationCard } from "@/components/dashboard/InvitationCard";
import { ViewsChart } from "@/components/dashboard/charts";

export const Route = createFileRoute("/_authenticated/dashboard/")({
  head: () => ({ meta: [
    { title: "Ringkasan Undangan — Usai Menanti" },
    { name: "description", content: "Lihat ringkasan tamu dan aktivitas undangan." },
    { property: "og:title", content: "Ringkasan Undangan — Usai Menanti" },
    { property: "og:description", content: "Lihat ringkasan tamu dan aktivitas undangan." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Overview,
});

function Overview() {
  const { displayName } = useAuth();
  const { invitation, invitations, isLoading, setActiveId } = useActiveInvitation();
  const { summary } = useAnalytics(invitation, "7d");
  const { data: wishes } = useWishes(invitation?.id);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Ringkasan" />
        <SkeletonCards />
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Dasbor"
          title={`Halo, ${displayName} 👋`}
          description="Belum ada undangan. Pilih template favoritmu untuk memulai."
        />
        <EmptyState
          icon={<Heart size={20} />}
          title="Mulai undangan pertamamu"
          description="Pilih salah satu template Usai Menanti, lalu sesuaikan nama, tanggal, dan lokasi acara."
          actionLabel="Pilih Template"
          to="/templates"
        />
      </div>
    );
  }

  const recentWishes = (wishes ?? []).slice(0, 4);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Dasbor"
        title={`Halo, ${displayName} 👋`}
        description={
          invitation.wedding_date
            ? `Hari bahagiamu: ${formatDate(invitation.wedding_date)}`
            : "Lengkapi detail acara agar undanganmu siap dibagikan."
        }
        action={
          <Link
            to="/templates"
            className="inline-flex items-center rounded-full border border-border px-5 py-2.5 text-sm transition hover:bg-secondary"
          >
            Buat Undangan Baru
          </Link>
        }
      />

      <InvitationSwitcher invitation={invitation} invitations={invitations} onChange={setActiveId} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Kunjungan"
          value={summary.totalViews}
          growth={summary.viewsGrowth}
          hint="vs 7 hari sebelumnya"
          icon={<Eye size={16} />}
        />
        <StatCard
          label="Tamu Terdaftar"
          value={summary.totalGuests}
          hint={`${summary.invitedPax} pax diundang`}
          icon={<Users size={16} />}
        />
        <StatCard
          label="Konfirmasi Hadir"
          value={summary.confirmed}
          hint={`${summary.confirmedPax} pax hadir`}
          icon={<Heart size={16} />}
        />
        <StatCard
          label="Ucapan Masuk"
          value={wishes?.length ?? 0}
          hint="dari tamu undangan"
          icon={<MessageCircle size={16} />}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Kunjungan 7 hari terakhir</h2>
            <Link to="/dashboard/analytics" className="text-xs text-muted-foreground underline underline-offset-4">
              Detail
            </Link>
          </div>
          <div className="mt-4">
            <ViewsChart data={summary.series} />
          </div>
        </Panel>

        <Panel>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Ucapan terbaru</h2>
            <Link to="/dashboard/wishes" className="text-xs text-muted-foreground underline underline-offset-4">
              Semua
            </Link>
          </div>
          {recentWishes.length ? (
            <ul className="mt-4 space-y-3">
              {recentWishes.map((w) => (
                <li key={w.id} className="rounded-xl border border-border bg-background p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium">{w.name}</p>
                    <span className="shrink-0 text-[11px] text-muted-foreground">
                      {relativeTime(w.created_at)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{w.message}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-sm text-muted-foreground">
              Belum ada ucapan. Bagikan undanganmu agar tamu bisa mengirim doa dan harapan.
            </p>
          )}
        </Panel>
      </div>

      <InvitationCard invitation={invitation} />
    </div>
  );
}
