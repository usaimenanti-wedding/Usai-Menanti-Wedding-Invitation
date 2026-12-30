import { Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import type { Invitation } from "@/lib/kb/types";
import { StatusBadge } from "./primitives";

/**
 * Compact selector shown on every module so the user always knows which
 * invitation the data belongs to.
 */
export function InvitationSwitcher({
  invitation,
  invitations,
  onChange,
}: {
  invitation: Invitation | null;
  invitations: Invitation[];
  onChange: (id: string) => void;
}) {
  if (!invitation) return null;
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3">
      <span className="text-[10px] font-semibold uppercase tracking-[.16em] text-muted-foreground">
        Undangan
      </span>
      <div className="relative min-w-0 flex-1">
        <select
          value={invitation.id}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-xl border border-border bg-background py-2 pl-3 pr-9 text-sm outline-none focus:border-primary"
        >
          {invitations.map((i) => (
            <option key={i.id} value={i.id}>
              {i.title} · /{i.slug}
            </option>
          ))}
        </select>
        <ChevronDown
          size={14}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
      </div>
      <StatusBadge status={invitation.status} />
      <Link
        to="/dashboard/invitations"
        className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
      >
        Kelola
      </Link>
    </div>
  );
}
