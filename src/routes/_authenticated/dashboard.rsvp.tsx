import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarCheck, Download, Trash2 } from "lucide-react";
import { toast } from "sonner";
import * as api from "@/lib/kb/api";
import { useActiveInvitation, useGuests, useRsvp } from "@/lib/kb/hooks";
import { formatDateTime, RSVP_LABEL } from "@/lib/kb/types";
import { downloadCsv } from "@/lib/kb/messages";
import {
  EmptyState,
  PageHeader,
  Panel,
  SkeletonRows,
  StatCard,
  StatusBadge,
} from "@/components/dashboard/primitives";
import { InvitationSwitcher } from "@/components/dashboard/InvitationSwitcher";
import { RsvpDonut } from "@/components/dashboard/charts";

export const Route = createFileRoute("/_authenticated/dashboard/rsvp")({
  head: () => ({ meta: [
    { title: "Konfirmasi Kehadiran — Usai Menanti" },
    { name: "description", content: "Kelola konfirmasi kehadiran tamu undangan." },
    { property: "og:title", content: "Konfirmasi Kehadiran — Usai Menanti" },
    { property: "og:description", content: "Kelola konfirmasi kehadiran tamu undangan." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: RsvpPage,
});

function RsvpPage() {
  const { invitation, invitations, setActiveId } = useActiveInvitation();
  const { data: rsvp, isLoading } = useRsvp(invitation?.id);
  const { data: guests } = useGuests(invitation?.id);
  const qc = useQueryClient();
  const [filter, setFilter] = useState<"all" | "hadir" | "tidak_hadir">("all");

  const remove = useMutation({
    mutationFn: (id: string) => api.deleteRsvp(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["rsvp", invitation?.id] });
      toast.success("Konfirmasi dihapus.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!invitation) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="RSVP" title="Konfirmasi Kehadiran" />
        <EmptyState
          icon={<CalendarCheck size={20} />}
          title="Belum ada undangan"
          description="RSVP akan muncul setelah undanganmu dipublikasikan."
          actionLabel="Pilih Template"
          to="/templates"
        />
      </div>
    );
  }

  const rows = (rsvp ?? []).filter((r) => filter === "all" || r.status === filter);
  const hadir = (rsvp ?? []).filter((r) => r.status === "hadir");
  const tidak = (rsvp ?? []).filter((r) => r.status === "tidak_hadir");
  const totalPax = hadir.reduce((s, r) => s + r.pax, 0);
  const pending = (guests ?? []).filter((g) => g.rsvp_status === "pending").length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="RSVP"
        title="Konfirmasi Kehadiran"
        description="Pantau siapa saja yang sudah mengonfirmasi kehadiran di hari bahagiamu."
        action={
          <button
            onClick={() =>
              downloadCsv(
                `rsvp-${invitation.slug}.csv`,
                [
                  "Nama,Status,Pax,Pesan,Waktu",
                  ...(rsvp ?? []).map((r) =>
                    [r.name, RSVP_LABEL[r.status as "hadir"], r.pax, r.message ?? "", formatDateTime(r.created_at)]
                      .map((c) => `"${String(c).replace(/"/g, '""')}"`)
                      .join(","),
                  ),
                ].join("\n"),
              )
            }
            className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm transition hover:bg-secondary"
          >
            <Download size={15} /> Ekspor CSV
          </button>
        }
      />

      <InvitationSwitcher invitation={invitation} invitations={invitations} onChange={setActiveId} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Konfirmasi" value={(rsvp ?? []).length} />
        <StatCard label="Hadir" value={hadir.length} hint={`${totalPax} pax`} />
        <StatCard label="Tidak Hadir" value={tidak.length} />
        <StatCard label="Belum Konfirmasi" value={pending} hint="dari daftar tamu" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <Panel>
          <h2 className="text-sm font-semibold">Distribusi tamu</h2>
          <div className="mt-4">
            <RsvpDonut
              data={[
                { name: "Hadir", value: (guests ?? []).filter((g) => g.rsvp_status === "hadir").length, color: "var(--gold)" },
                { name: "Tidak Hadir", value: (guests ?? []).filter((g) => g.rsvp_status === "tidak_hadir").length, color: "var(--rose)" },
                { name: "Belum Konfirmasi", value: pending, color: "var(--nude)" },
              ]}
            />
          </div>
        </Panel>

        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">Daftar konfirmasi</h2>
            <div className="flex gap-1 rounded-full border border-border p-1 text-xs">
              {(["all", "hadir", "tidak_hadir"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`rounded-full px-3 py-1.5 transition ${
                    filter === f ? "bg-foreground text-background" : "text-muted-foreground"
                  }`}
                >
                  {f === "all" ? "Semua" : RSVP_LABEL[f]}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            {isLoading ? (
              <SkeletonRows />
            ) : rows.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                Belum ada konfirmasi masuk.
              </p>
            ) : (
              <ul className="space-y-2">
                {rows.map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-background px-4 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{r.name}</p>
                      {r.message ? (
                        <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{r.message}</p>
                      ) : null}
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {formatDateTime(r.created_at)}
                      </p>
                    </div>
                    <span className="text-xs tabular-nums text-muted-foreground">{r.pax} pax</span>
                    <StatusBadge status={r.status} />
                    <button
                      onClick={() => remove.mutate(r.id)}
                      className="rounded-full border border-border p-2 text-destructive transition hover:bg-destructive/10"
                    >
                      <Trash2 size={13} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
