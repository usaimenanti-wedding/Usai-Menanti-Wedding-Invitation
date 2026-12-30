import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Globe, Loader2, Plus, Trash2, Undo2 } from "lucide-react";
import { toast } from "sonner";
import * as api from "@/lib/kb/api";
import { useInvitations } from "@/lib/kb/hooks";
import { invitationUrl, readSettings, slugify } from "@/lib/kb/types";
import type { Invitation } from "@/lib/kb/types";
import { ConfirmDialog, EmptyState, Panel, PageHeader, SkeletonRows } from "@/components/dashboard/primitives";
import { InvitationCard } from "@/components/dashboard/InvitationCard";

export const Route = createFileRoute("/_authenticated/dashboard/invitations")({
  head: () => ({ meta: [
    { title: "Undangan Saya — Usai Menanti" },
    { name: "description", content: "Kelola dan publikasikan undangan pernikahanmu." },
    { property: "og:title", content: "Undangan Saya — Usai Menanti" },
    { property: "og:description", content: "Kelola dan publikasikan undangan pernikahanmu." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: InvitationsPage,
});

function InvitationsPage() {
  const { data, isLoading } = useInvitations();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [pendingDelete, setPendingDelete] = useState<Invitation | null>(null);

  const invalidate = () => qc.invalidateQueries({ queryKey: ["invitations"] });

  const publishMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "draft" | "published" | "archived" }) =>
      api.setInvitationStatus(id, status),
    onSuccess: (inv) => {
      invalidate();
      toast.success(
        inv.status === "published"
          ? "Undanganmu sudah tayang dan bisa dibagikan."
          : "Undangan dikembalikan ke draft.",
      );
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteInvitation(id),
    onSuccess: () => {
      invalidate();
      setPendingDelete(null);
      toast.success("Undangan dihapus.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const list = data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Undangan"
        title="Undangan Saya"
        description="Kelola, publikasikan, dan bagikan setiap undangan yang kamu buat."
        action={
          <Link
            to="/templates"
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition hover:bg-primary"
          >
            <Plus size={15} /> Undangan Baru
          </Link>
        }
      />

      {isLoading ? (
        <SkeletonRows rows={3} />
      ) : list.length === 0 ? (
        <EmptyState
          title="Belum ada undangan"
          description="Pilih template untuk membuat undangan pertamamu."
          actionLabel="Pilih Template"
          to="/templates"
        />
      ) : (
        <div className="space-y-6">
          {list.map((inv) => (
            <div key={inv.id} className="space-y-3">
              <InvitationCard invitation={inv} />
              <div className="flex flex-wrap items-center gap-2 px-1">
                <button
                  onClick={() =>
                    publishMutation.mutate({
                      id: inv.id,
                      status: inv.status === "published" ? "draft" : "published",
                    })
                  }
                  disabled={publishMutation.isPending}
                  className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs transition hover:bg-secondary disabled:opacity-60"
                >
                  {publishMutation.isPending ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : inv.status === "published" ? (
                    <Undo2 size={13} />
                  ) : (
                    <Globe size={13} />
                  )}
                  {inv.status === "published" ? "Jadikan Draft" : "Publikasikan"}
                </button>
                <button
                  onClick={() => navigate({ to: "/dashboard/settings" })}
                  className="rounded-full border border-border px-4 py-2 text-xs transition hover:bg-secondary"
                >
                  Pengaturan
                </button>
                <button
                  onClick={() => setPendingDelete(inv)}
                  className="inline-flex items-center gap-2 rounded-full border border-destructive/40 px-4 py-2 text-xs text-destructive transition hover:bg-destructive/10"
                >
                  <Trash2 size={13} /> Hapus
                </button>
              </div>
              <SlugEditor invitation={inv} onSaved={invalidate} />
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        title="Hapus undangan ini?"
        description={`"${pendingDelete?.title}" beserta data tamu, RSVP, dan ucapannya akan dihapus permanen.`}
        confirmLabel="Hapus"
        destructive
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && deleteMutation.mutate(pendingDelete.id)}
      />
    </div>
  );
}

function SlugEditor({ invitation, onSaved }: { invitation: Invitation; onSaved: () => void }) {
  const [slug, setSlug] = useState(invitation.slug);
  const [saving, setSaving] = useState(false);
  const settings = readSettings(invitation.settings);

  async function save() {
    const clean = slugify(slug);
    if (clean === invitation.slug) return;
    setSaving(true);
    try {
      const free = await api.isSlugAvailable(clean, invitation.id);
      if (!free) {
        toast.error("Alamat tersebut sudah dipakai. Coba yang lain.");
        return;
      }
      await api.updateInvitation(invitation.id, { slug: clean });
      setSlug(clean);
      onSaved();
      toast.success("Alamat undangan diperbarui.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Panel className="!p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <label className="text-[10px] font-semibold uppercase tracking-[.16em] text-muted-foreground">
            Alamat undangan
          </label>
          <div className="mt-2 flex items-center gap-1 rounded-xl border border-border bg-background px-3 py-2">
            <span className="shrink-0 text-xs text-muted-foreground">
              {invitationUrl("").replace(/\/$/, "")}/
            </span>
            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              onBlur={save}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
          </div>
        </div>
        <div className="text-xs text-muted-foreground">
          {saving ? "Menyimpan…" : settings.isPrivate ? "Mode privat aktif" : "Publik"}
        </div>
      </div>
    </Panel>
  );
}
