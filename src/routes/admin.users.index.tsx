import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { PageHeader, Panel, SkeletonRows } from "@/components/dashboard/primitives";
import { AccessToggle } from "@/components/admin/AccessToggle";
import { fmtDate, useAdminOverview } from "@/lib/kb/adminHooks";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/users/")({
  head: () => ({
    meta: [
      { title: "Pengguna — Admin Usai Menanti" },
      { name: "description", content: "Daftar pengguna, status aktif, kendala, dan akses login." },
      { property: "og:title", content: "Pengguna — Admin Usai Menanti" },
      { property: "og:description", content: "Daftar pengguna, status aktif, kendala, dan akses login." },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminUsers,
});

const FILTERS = [
  { id: "all", label: "Semua" },
  { id: "active", label: "Aktif" },
  { id: "inactive", label: "Tidak aktif" },
  { id: "issues", label: "Ada kendala" },
  { id: "blocked", label: "Diblokir" },
] as const;

function AdminUsers() {
  const { data, isLoading } = useAdminOverview();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const rows = useMemo(() => {
    const s = q.toLowerCase();
    return (data?.users ?? []).filter((u) => {
      if (s && !u.email.toLowerCase().includes(s) && !u.name.toLowerCase().includes(s)) return false;
      if (filter === "active") return u.active;
      if (filter === "inactive") return !u.active;
      if (filter === "issues") return u.issues.length > 0;
      if (filter === "blocked") return u.blocked;
      return true;
    });
  }, [data, q, filter]);

  return (
    <>
      <PageHeader eyebrow="Panel Admin" title="Pengguna" description="Aktif bila masuk dalam 30 hari terakhir. Blokir untuk mencabut akses login." />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="flex flex-1 items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5">
          <Search size={15} className="text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama atau email" className="w-full bg-transparent text-sm outline-none" />
        </label>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button key={f.id} onClick={() => setFilter(f.id)} className={cn("rounded-full px-3 py-1.5 text-xs", filter === f.id ? "bg-foreground text-background" : "border border-border")}>{f.label}</button>
          ))}
        </div>
      </div>
      <Panel className="overflow-x-auto p-0 sm:p-0">
        {isLoading ? (
          <div className="p-5"><SkeletonRows /></div>
        ) : (
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b border-border text-left text-[10px] uppercase tracking-widest text-muted-foreground">
              <tr><th className="p-4">Pengguna</th><th>Status</th><th>Undangan</th><th>Tamu / RSVP</th><th>Terakhir masuk</th><th>Kendala</th><th className="pr-4 text-right">Akses</th></tr>
            </thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id} className="border-b border-border last:border-0">
                  <td className="p-4">
                    <Link to="/admin/users/$id" params={{ id: u.id }} className="font-medium hover:text-primary">{u.name}</Link>
                    {u.isAdmin ? <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary">Admin</span> : null}
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </td>
                  <td>
                    <span className={cn("inline-flex items-center gap-1.5 text-xs", u.blocked ? "text-destructive" : u.active ? "text-primary" : "text-muted-foreground")}>
                      <i className={cn("h-2 w-2 rounded-full", u.blocked ? "bg-destructive" : u.active ? "bg-primary" : "bg-muted-foreground/50")} />
                      {u.blocked ? "Diblokir" : u.active ? "Aktif" : "Tidak aktif"}
                    </span>
                  </td>
                  <td className="tabular-nums">{u.invitations} <span className="text-xs text-muted-foreground">({u.published} terbit)</span></td>
                  <td className="tabular-nums">{u.guests} / {u.rsvps}</td>
                  <td className="text-xs text-muted-foreground">{fmtDate(u.lastSignInAt)}</td>
                  <td className="max-w-[200px] text-xs">{u.issues.length ? <span className="text-destructive">{u.issues.join(", ")}</span> : <span className="text-muted-foreground">Tidak ada</span>}</td>
                  <td className="pr-4 text-right"><AccessToggle userId={u.id} blocked={u.blocked} disabled={u.isAdmin} /></td>
                </tr>
              ))}
              {rows.length === 0 ? <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">Tidak ada pengguna</td></tr> : null}
            </tbody>
          </table>
        )}
      </Panel>
    </>
  );
}
