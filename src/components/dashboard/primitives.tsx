import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

/* ----------------------------------- section ----------------------------------- */

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="flex items-center gap-3 text-[9px] font-semibold uppercase tracking-[.2em] text-muted-foreground">
            <span className="h-px w-6 bg-primary" />
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {description ? <p className="mt-2 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {action ? <div className="flex shrink-0 flex-wrap gap-2">{action}</div> : null}
    </div>
  );
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6", className)}>
      {children}
    </div>
  );
}

/* ---------------------------------- stat card ----------------------------------- */

export function StatCard({
  label,
  value,
  hint,
  growth,
  icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  growth?: number;
  icon?: ReactNode;
}) {
  const up = (growth ?? 0) >= 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-card p-5 shadow-soft transition hover:border-primary/60"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-muted-foreground">
          {label}
        </p>
        {icon ? <span className="text-primary/70">{icon}</span> : null}
      </div>
      <p className="mt-3 text-3xl font-semibold tabular-nums tracking-tight">{value}</p>
      <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
        {typeof growth === "number" ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
              up ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive",
            )}
          >
            {up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {Math.abs(growth)}%
          </span>
        ) : null}
        {hint ? <span className="truncate">{hint}</span> : null}
      </div>
    </motion.div>
  );
}

/* --------------------------------- empty state ---------------------------------- */

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  to,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  to?: string;
}) {
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
      <div className="max-w-sm">
        {icon ? (
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-secondary text-primary">
            {icon}
          </div>
        ) : null}
        <h3 className="text-lg font-semibold">{title}</h3>
        {description ? <p className="mt-2 text-sm text-muted-foreground">{description}</p> : null}
        {actionLabel ? (
          to ? (
            <Link
              to={to}
              className="mt-6 inline-flex rounded-full bg-foreground px-6 py-2.5 text-sm font-medium text-background transition hover:bg-primary"
            >
              {actionLabel}
            </Link>
          ) : (
            <button
              onClick={onAction}
              className="mt-6 inline-flex rounded-full bg-foreground px-6 py-2.5 text-sm font-medium text-background transition hover:bg-primary"
            >
              {actionLabel}
            </button>
          )
        ) : null}
      </div>
    </div>
  );
}

/* -------------------------------- loading state --------------------------------- */

export function SkeletonCards({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-28 animate-pulse rounded-2xl border border-border bg-muted/50" />
      ))}
    </div>
  );
}

export function SkeletonRows({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-12 animate-pulse rounded-xl border border-border bg-muted/40" />
      ))}
    </div>
  );
}

/* ----------------------------------- badges ------------------------------------- */

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    published: "bg-foreground text-background",
    draft: "border border-border text-muted-foreground",
    archived: "bg-muted text-muted-foreground",
    hadir: "bg-primary/15 text-primary",
    tidak_hadir: "bg-destructive/10 text-destructive",
    pending: "border border-border text-muted-foreground",
  };
  const label: Record<string, string> = {
    published: "Published",
    draft: "Draft",
    archived: "Archived",
    hadir: "Hadir",
    tidak_hadir: "Tidak Hadir",
    pending: "Belum Konfirmasi",
  };
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide",
        map[status] ?? "border border-border text-muted-foreground",
      )}
    >
      {label[status] ?? status}
    </span>
  );
}

/* ------------------------------ confirmation dialog ------------------------------ */

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Lanjutkan",
  destructive,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/50 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-luxe"
      >
        <h3 className="text-lg font-semibold">{title}</h3>
        {description ? <p className="mt-2 text-sm text-muted-foreground">{description}</p> : null}
        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="rounded-full border border-border px-4 py-2 text-sm transition hover:bg-secondary"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium text-background transition",
              destructive ? "bg-destructive hover:opacity-90" : "bg-foreground hover:bg-primary",
            )}
          >
            {confirmLabel}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

/* --------------------------------- copy button ---------------------------------- */

export function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (text: string, key = "default") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1600);
      return true;
    } catch {
      return false;
    }
  };
  return { copied, copy };
}
