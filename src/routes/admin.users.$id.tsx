import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { PageHeader, Panel, SkeletonRows, StatusBadge } from "@/components/dashboard/primitives";
import { fmtDate, useAdminUser } from "@/lib/kb/adminHooks";
import { AccessToggle } from "@/components/admin/AccessToggle";

export const Route = createFileRoute("/admin/users/$id")({
  head: () => ({
    meta: [
      { title: "Detail Pengguna — Admin Usai Menanti" },
      { name: "description", content: "Undangan, aktivitas, dan akses login seorang pengguna." },
      { property: "og:title", content: "Detail Pengguna — Admin Usai Menanti" },
      { property: "og:description", content: "Undangan, aktivitas, dan akses login seorang pengguna." },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: UserDetail,
});

function UserDetail() {
  const { id } = Route.useParams();
  const { data, isLoading, error } = useAdminUser(id);
  return (
    <>
      <Link to="/admin/users" className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"><ArrowLeft size={14} /> Semua pengguna</Link>
      {error ? <p className="text-sm text-destructive">{(error as Error).message}</p> : null}
      {isLoading || !data ? (
        <SkeletonRows />
      ) : (
        <>
          <PageHeader eyebrow="Pengguna" title={data.user.name} description={data.user.email} action={<AccessToggle userId={data.user.id} blocked={data.user.blocked} />} />
          <div className="grid gap-4 sm:grid-cols-4">
            {[
              ["Status", data.user.blocked ? "Diblokir" : "Bisa login"],
              ["Email", data.user.confirmed ? "Terkonfirmasi" : "Belum dikonfirmasi"],
              ["Daftar", fmtDate(data.user.createdAt)],
              ["Terakhir masuk", fmtDate(data.user.lastSignInAt)],
            ].map(([k, v]) => (
              <Panel key={k}><p className="text-[10px] uppercase tracking-widest text-muted-foreground">{k}</p><p className="mt-2 text-sm font-medium">{v}</p></Panel>
            ))}
          </div>
          <Panel>
            <h2 className="text-sm font-semibold">Undangan ({data.invitations.length})</h2>
            <div className="mt-4 space-y-2">
              {data.invitations.map((i) => (
                <div key={i.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{i.title}</p>
                    <p className="text-xs text-muted-foreground">/{i.slug} · {i.template_slug} · diubah {fmtDate(i.updated_at)}</p>
                  </div>
                  <StatusBadge status={i.status} />
                  <span className="text-xs text-muted-foreground">{i.guests} tamu · {i.rsvps} RSVP · {i.wishes} ucapan · {i.views} kunjungan</span>
                  {i.status === "published" ? <a href={`/${i.slug}`} target="_blank" rel="noreferrer" className="text-xs text-primary">Buka</a> : null}
                </div>
              ))}
              {data.invitations.length === 0 ? <p className="text-sm text-muted-foreground">Belum membuat undangan.</p> : null}
            </div>
          </Panel>
          <Panel>
            <h2 className="text-sm font-semibold">Aktivitas terbaru</h2>
            <ol className="mt-4 space-y-3 border-l border-border pl-4">
              {data.activity.map((a, n) => (
                <li key={n} className="text-sm">
                  <span className="mr-2 rounded-full bg-secondary px-2 py-0.5 text-[10px] uppercase">{a.kind}</span>
                  {a.text}
                  <span className="ml-2 text-xs text-muted-foreground">{fmtDate(a.at)}</span>
                </li>
              ))}
            </ol>
          </Panel>
        </>
      )}
    </>
  );
}
