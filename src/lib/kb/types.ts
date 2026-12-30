import type { Database } from "@/lib/data/schema";
import { guestAccessFragment } from "./guestAccess";

export type Invitation = Database["public"]["Tables"]["invitations"]["Row"];
export type Guest = Database["public"]["Tables"]["guests"]["Row"];
export type RsvpResponse = Database["public"]["Tables"]["rsvp_responses"]["Row"];
export type Wish = Database["public"]["Tables"]["wishes"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export type InvitationStatus = "draft" | "published" | "archived";
export type RsvpStatus = "pending" | "hadir" | "tidak_hadir";

export interface InvitationSettings {
  rsvpEnabled: boolean;
  guestbookEnabled: boolean;
  wishesEnabled: boolean;
  isPrivate: boolean;
  password: string | null;
}

export const DEFAULT_SETTINGS: InvitationSettings = {
  rsvpEnabled: true,
  guestbookEnabled: false,
  wishesEnabled: true,
  isPrivate: false,
  password: null,
};

export function readSettings(value: unknown): InvitationSettings {
  if (!value || typeof value !== "object") return { ...DEFAULT_SETTINGS };
  return { ...DEFAULT_SETTINGS, ...(value as Partial<InvitationSettings>) };
}

export const RSVP_LABEL: Record<RsvpStatus, string> = {
  pending: "Belum Konfirmasi",
  hadir: "Hadir",
  tidak_hadir: "Tidak Hadir",
};

export const STATUS_LABEL: Record<InvitationStatus, string> = {
  draft: "Draft",
  published: "Published",
  archived: "Archived",
};

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 60) || "undangan"
  );
}

export function invitationUrl(slug: string): string {
  const origin = typeof window === "undefined" ? "https://kisahberdua.id" : window.location.origin;
  return `${origin}/${slug}`;
}

/** Personal guest link: /<invitation-slug>/<guest-slug>. */
export function guestUrl(slug: string, guestKey: string, accessToken?: string): string {
  return `${invitationUrl(slug)}/${encodeURIComponent(guestKey)}${guestAccessFragment(accessToken)}`;
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  return new Date(value).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function relativeTime(value: string | null | undefined): string {
  if (!value) return "—";
  const diff = Date.now() - new Date(value).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "baru saja";
  if (mins < 60) return `${mins} menit lalu`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} hari lalu`;
  return formatDate(value);
}
