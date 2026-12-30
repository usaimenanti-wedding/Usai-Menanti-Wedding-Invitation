import { Link } from "@tanstack/react-router";
import { Copy, ExternalLink, Pencil, Share2 } from "lucide-react";
import { toast } from "sonner";
import { templateCover, templateName } from "@/lib/kb/catalog";
import { invitationUrl, relativeTime } from "@/lib/kb/types";
import type { Invitation } from "@/lib/kb/types";
import { StatusBadge } from "./primitives";

export function InvitationCard({ invitation }: { invitation: Invitation }) {
  const url = invitationUrl(invitation.slug);
  const cover = templateCover(invitation.template_slug);

  async function share() {
    const shareData = { title: invitation.title, text: "Undangan pernikahan kami", url };
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        /* user cancelled */
      }
    }
    await navigator.clipboard.writeText(url);
    toast.success("Tautan undangan berhasil disalin.");
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
      <div className="grid gap-0 sm:grid-cols-[200px_minmax(0,1fr)]">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted sm:aspect-auto sm:h-full">
          {cover ? (
            <img src={cover} alt={`Pratinjau ${templateName(invitation.template_slug)}`} className="h-full w-full object-cover" loading="lazy" />
          ) : null}
        </div>
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={invitation.status} />
            <span className="text-[11px] text-muted-foreground">
              Diperbarui {relativeTime(invitation.updated_at)}
            </span>
          </div>
          <h2 className="mt-3 text-xl font-semibold tracking-tight">{invitation.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Template {templateName(invitation.template_slug)}
          </p>

          <button
            onClick={() => {
              navigator.clipboard.writeText(url);
              toast.success("Tautan undangan berhasil disalin.");
            }}
            className="mt-4 flex w-full items-center gap-2 truncate rounded-xl border border-border bg-background px-3 py-2 text-left text-xs text-muted-foreground transition hover:border-primary"
          >
            <Copy size={13} className="shrink-0" />
            <span className="truncate">{url}</span>
          </button>

          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              to="/dashboard/edit/$id"
              params={{ id: invitation.id }}
              className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background transition hover:bg-primary"
            >
              <Pencil size={14} /> Edit Undangan
            </Link>
            <a
              href={`/${invitation.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs transition hover:bg-secondary"
            >
              <ExternalLink size={14} /> Lihat Undangan
            </a>
            <button
              onClick={share}
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs transition hover:bg-secondary"
            >
              <Share2 size={14} /> Bagikan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
