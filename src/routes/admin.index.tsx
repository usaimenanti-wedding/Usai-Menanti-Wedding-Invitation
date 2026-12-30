import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Eye, Heart, Mail, UserCheck, Users } from "lucide-react";
import { PageHeader, Panel, SkeletonCards, StatCard } from "@/components/dashboard/primitives";
import { useAdminOverview } from "@/lib/kb/adminHooks";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Ringkasan Admin — Usai Menanti" },
      { name: "description", content: "Statistik pengguna, undangan, dan aktivitas di Usai Menanti." },
      { property: "og:title", content: "Ringkasan Admin — Usai Menanti" },
      { property: "og:description", content: "Statistik pengguna, undangan, dan aktivitas di Usai Menanti." },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminOverview,
});

function AdminOverview() {
  const { data, isLoading, error } = useAdminOverview();
  if (error) return <p className="text-sm text-destructive">{(error as Error).message}</p>;
  const t = data?.totals;
  const max = Math.max(1, ...(data?.daily ?? []).map((d) => Math.max(d.views, d.signups)));
  return (
    <>
      <PageHeader eyebrow="Panel Admin" title="Ringkasan" description="Gambaran seluruh pengguna dan undangan di Usai Menanti." />
      {isLoading || !t ? (
        <SkeletonCards />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total pengguna" value={t.users} icon={<Users size={18} />} hint={`${t.blocked} diblokir`} />
            <StatCard label="Pengguna aktif" value={t.active} icon={<UserCheck size={18} />} hint={`${t.users - t.active} tidak aktif (30 hari)`} />
            <StatCard label="Undangan" value={t.invitations} icon={<Mail size={18} />} hint={`${t.published} terbit`} />
            <StatCard label="Kunjungan" value={t.views} icon={<Eye size={18} />} hint={`${t.guests} tamu · ${t.rsvps} RSVP`} />
          </div>
          <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
            <Panel>
              <h2 className="text-sm font-semibold">14 hari terakhir</h2>
              <div className="mt-6 flex h-44 items-end gap-2">
                {data.daily.map((d) => (
                  <div key={d.day} className="flex flex-1 flex-col items-center gap-1" title={`${d.day}: ${d.views} kunjungan, ${d.signups} pendaftar`}>
                    <div className="flex h-36 w-full items-end gap-0.5">
                      <div className="flex-1 rounded-t bg-primary" style={{ height: `${(d.views / max) * 100}%` }} />
                      <div className="flex-1 rounded-t bg-foreground/60" style={{ height: `${(d.signups / max) * 100}%` }} />
                    </div>
                    <span className="text-[9px] text-muted-foreground">{d.day.slice(8)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-primary" /> Kunjungan</span>
                <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-foreground/60" /> Pendaftar baru</span>
              </div>
            </Panel>
            <Panel>
              <h2 className="flex items-center gap-2 text-sm font-semibold"><AlertTriangle size={15} className="text-destructive" /> Perlu perhatian</h2>
              <p className="mt-1 text-xs text-muted-foreground">{t.withIssues} pengguna memiliki kendala</p>
              <ul className="mt-4 space-y-3">
                {data.users.filter((u) => u.issues.length).slice(0, 6).map((u) => (
                  <li key={u.id}>
                    <Link to="/admin/users/$id" params={{ id: u.id }} className="block rounded-xl border border-border p-3 hover:border-primary">
                      <p className="truncate text-sm font-medium">{u.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{u.issues.join(" · ")}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Tamu terdaftar" value={t.guests} icon={<Users size={18} />} />
            <StatCard label="RSVP masuk" value={t.rsvps} icon={<UserCheck size={18} />} />
            <StatCard label="Ucapan" value={t.wishes} icon={<Heart size={18} />} />
          </div>
        </>
      )}
    </>
  );
}
