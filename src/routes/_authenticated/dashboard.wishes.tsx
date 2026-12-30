import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, MessageCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import * as api from "@/lib/kb/api";
import { useActiveInvitation, useWishes } from "@/lib/kb/hooks";
import { formatDateTime } from "@/lib/kb/types";
import { ConfirmDialog, EmptyState, PageHeader, Panel, SkeletonRows } from "@/components/dashboard/primitives";
import { InvitationSwitcher } from "@/components/dashboard/InvitationSwitcher";

export const Route = createFileRoute("/_authenticated/dashboard/wishes")({
  head: () => ({ meta: [
    { title: "Ucapan dan Doa — Usai Menanti" },
    { name: "description", content: "Kelola ucapan dan doa dari tamu undangan." },
    { property: "og:title", content: "Ucapan dan Doa — Usai Menanti" },
    { property: "og:description", content: "Kelola ucapan dan doa dari tamu undangan." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: WishesPage,
});

function WishesPage() {
  const { invitation, invitations, setActiveId } = useActiveInvitation();
  const { data: wishes, isLoading } = useWishes(invitation?.id);
  const qc = useQueryClient();
  const [filter, setFilter] = useState<"all" | "visible" | "hidden">("all");
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const invalidate = () => qc.invalidateQueries({ queryKey: ["wishes", invitation?.id] });

  const toggle = useMutation({
    mutationFn: ({ id, hidden }: { id: string; hidden: boolean }) => api.setWishHidden(id, hidden),
    onSuccess: () => {
      invalidate();
      toast.success("Ucapan diperbarui.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.deleteWish(id),
    onSuccess: () => {
      invalidate();
      setPendingDelete(null);
      toast.success("Ucapan dihapus.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!invitation) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Ucapan" title="Ucapan & Doa" />
        <EmptyState
          icon={<MessageCircle size={20} />}
          title="Belum ada undangan"
          description="Ucapan dari tamu akan tampil di sini setelah undangan dipublikasikan."
          actionLabel="Pilih Template"
          to="/templates"
        />
      </div>
    );
  }

  const rows = (wishes ?? []).filter((w) =>
    filter === "all" ? true : filter === "hidden" ? w.hidden : !w.hidden,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Ucapan"
        title="Ucapan & Doa"
        description="Moderasi ucapan yang tampil di halaman undanganmu."
      />

      <InvitationSwitcher invitation={invitation} invitations={invitations} onChange={setActiveId} />

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {(wishes ?? []).length} ucapan · {(wishes ?? []).filter((w) => w.hidden).length} disembunyikan
          </p>
          <div className="flex gap-1 rounded-full border border-border p-1 text-xs">
            {(["all", "visible", "hidden"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-full px-3 py-1.5 transition ${
                  filter === f ? "bg-foreground text-background" : "text-muted-foreground"
                }`}
              >
                {f === "all" ? "Semua" : f === "visible" ? "Tampil" : "Disembunyikan"}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4">
          {isLoading ? (
            <SkeletonRows />
          ) : rows.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">Belum ada ucapan.</p>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {rows.map((w) => (
                <li
                  key={w.id}
                  className={`rounded-2xl border p-4 ${
                    w.hidden ? "border-dashed border-border bg-muted/30" : "border-border bg-background"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{w.name}</p>
                      <p className="text-[11px] text-muted-foreground">{formatDateTime(w.created_at)}</p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        title={w.hidden ? "Tampilkan" : "Sembunyikan"}
                        onClick={() => toggle.mutate({ id: w.id, hidden: !w.hidden })}
                        className="rounded-full border border-border p-2 transition hover:bg-secondary"
                      >
                        {w.hidden ? <Eye size={13} /> : <EyeOff size={13} />}
                      </button>
                      <button
                        title="Hapus"
                        onClick={() => setPendingDelete(w.id)}
                        className="rounded-full border border-border p-2 text-destructive transition hover:bg-destructive/10"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{w.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Panel>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Hapus ucapan ini?"
        description="Ucapan akan dihapus permanen dari undanganmu."
        confirmLabel="Hapus"
        destructive
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && remove.mutate(pendingDelete)}
      />
    </div>
  );
}
