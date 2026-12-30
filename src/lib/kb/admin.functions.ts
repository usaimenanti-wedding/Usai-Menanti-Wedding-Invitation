import { commerce, type CommerceUser } from "@/lib/commerce/client";
import type { Invitation } from "./types";
import { demoStore } from "@/lib/data/client";
export const ACTIVE_WINDOW_DAYS = 30;
export interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  lastSignInAt: string | null;
  confirmed: boolean;
  blocked: boolean;
  isAdmin: boolean;
  active: boolean;
  invitations: number;
  published: number;
  guests: number;
  rsvps: number;
  wishes: number;
  views: number;
  issues: string[];
}
export async function adminCheck() {
  if (import.meta.env && !demoStore.identity()?.id.startsWith("demo-")) {
    const { user } = await commerce<{ user: CommerceUser | null }>("/auth/me");
    return { isAdmin: user?.role === "admin" };
  }
  return { isAdmin: demoStore.identity()?.role === "admin" };
}
export async function adminListUsers() {
  demoStore.requireAdmin();
  const s = demoStore.load();
  const users: AdminUserRow[] = s.users.map((u) => {
    const inv = s.tables.invitations.filter((i) => i.user_id === u.id);
    const count = (table: string) =>
      s.tables[table].filter((r) => inv.some((i) => i.id === r.invitation_id)).length;
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      createdAt: "2026-10-18T00:00:00Z",
      lastSignInAt: null,
      confirmed: true,
      blocked: u.blocked,
      isAdmin: u.role === "admin",
      active: demoStore.identity()?.id === u.id,
      invitations: inv.length,
      published: inv.filter((i) => i.status === "published").length,
      guests: count("guests"),
      rsvps: count("rsvp_responses"),
      wishes: count("wishes"),
      views: count("invitation_views"),
      issues: u.blocked ? ["Akses demo diblokir"] : [],
    };
  });
  const sum = (key: "invitations" | "published" | "guests" | "rsvps" | "wishes" | "views") =>
    users.reduce((n, u) => n + u[key], 0);
  return {
    users,
    totals: {
      users: users.length,
      active: users.filter((u) => u.active).length,
      blocked: users.filter((u) => u.blocked).length,
      withIssues: users.filter((u) => u.issues.length).length,
      invitations: sum("invitations"),
      published: sum("published"),
      guests: sum("guests"),
      rsvps: sum("rsvps"),
      wishes: sum("wishes"),
      views: sum("views"),
    },
    daily: Array.from({ length: 14 }, (_, i) => ({
      day: new Date(Date.now() - (13 - i) * 86400000).toISOString().slice(0, 10),
      views: s.tables.invitation_views.filter(
        (v) =>
          v.created_at.slice(0, 10) ===
          new Date(Date.now() - (13 - i) * 86400000).toISOString().slice(0, 10),
      ).length,
      signups: 0,
    })),
  };
}
export async function adminUserDetail({ data }: { data: { userId: string } }) {
  demoStore.requireAdmin();
  const s = demoStore.load();
  const u = s.users.find((u) => u.id === data.userId);
  if (!u) throw Error("Pengguna tidak ditemukan");
  const invitations = s.tables.invitations
    .filter((i) => i.user_id === u.id)
    .map((i) => ({
      ...(i as Invitation),
      guests: s.tables.guests.filter((g) => g.invitation_id === i.id).length,
      rsvps: s.tables.rsvp_responses.filter((g) => g.invitation_id === i.id).length,
      wishes: s.tables.wishes.filter((g) => g.invitation_id === i.id).length,
      views: s.tables.invitation_views.filter((g) => g.invitation_id === i.id).length,
    }));
  return {
    user: {
      id: u.id,
      email: u.email,
      name: u.name,
      createdAt: "2026-10-18T00:00:00Z",
      lastSignInAt: null,
      confirmed: true,
      blocked: u.blocked,
      provider: "demo",
    },
    invitations,
    activity: [] as { at: string; kind: string; text: string }[],
  };
}
export async function adminSetAccess({ data }: { data: { userId: string; blocked: boolean } }) {
  const actor = demoStore.requireAdmin();
  if (actor.id === data.userId) throw Error("Tidak bisa memblokir diri sendiri");
  const s = demoStore.load();
  const u = s.users.find((u) => u.id === data.userId);
  if (!u) throw Error("Pengguna tidak ditemukan");
  u.blocked = data.blocked;
  demoStore.save(s);
  return { ok: true };
}
