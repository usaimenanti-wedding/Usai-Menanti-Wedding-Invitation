import { readActiveInvitation, selectActiveInvitation } from "./activeInvitation";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { dataClient } from "@/lib/data/client";
import * as api from "./api";
import type { Guest, Invitation, RsvpResponse, Wish } from "./types";

/* ------------------------------ active invitation ------------------------------- */

export function useInvitations() {
  return useQuery({ queryKey: ["invitations"], queryFn: api.listInvitations });
}

/**
 * The invitation currently being managed. Defaults to the most recently
 * updated one and is remembered per browser.
 */
export function useActiveInvitation() {
  const { data: invitations, isLoading, error } = useInvitations();
  const [activeId, setActiveIdState] = useState<string | null>(() => readActiveInvitation());

  useEffect(() => {
    setActiveIdState(readActiveInvitation());
  }, []);

  const setActiveId = (id: string) => {
    setActiveIdState(id);
    selectActiveInvitation(id);
  };

  const list = invitations ?? [];
  const invitation =
    list.find((i) => i.id === activeId) ??
    list.find((i) => i.status !== "archived") ??
    list[0] ??
    null;

  return { invitation, invitations: list, isLoading, error, setActiveId };
}

/* ---------------------------------- collections --------------------------------- */

export function useGuests(invitationId?: string | null) {
  useRealtime(invitationId, "guests");
  return useQuery({
    queryKey: ["guests", invitationId],
    queryFn: () => api.listGuests(invitationId!),
    enabled: !!invitationId,
  });
}

export function useRsvp(invitationId?: string | null) {
  useRealtime(invitationId, "rsvp_responses");
  return useQuery({
    queryKey: ["rsvp", invitationId],
    queryFn: () => api.listRsvp(invitationId!),
    enabled: !!invitationId,
  });
}

export function useWishes(invitationId?: string | null) {
  useRealtime(invitationId, "wishes");
  return useQuery({
    queryKey: ["wishes", invitationId],
    queryFn: () => api.listWishes(invitationId!),
    enabled: !!invitationId,
  });
}

export function useViews(invitationId?: string | null) {
  useRealtime(invitationId, "invitation_views");
  return useQuery({
    queryKey: ["views", invitationId],
    queryFn: () => api.listViews(invitationId!, 60),
    enabled: !!invitationId,
  });
}

/* ----------------------------------- realtime ----------------------------------- */

const TABLE_TO_KEY: Record<string, string> = {
  guests: "guests",
  rsvp_responses: "rsvp",
  wishes: "wishes",
  invitation_views: "views",
};

/** Keeps a dashboard query fresh without any manual refresh. */
export function useRealtime(invitationId: string | null | undefined, table: string) {
  const qc = useQueryClient();
  useEffect(() => {
    if (!invitationId) return;
    const channel = dataClient
      .channel(`kb-${table}-${invitationId}-${Math.random().toString(36).slice(2, 10)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table, filter: `invitation_id=eq.${invitationId}` },
        () => {
          qc.invalidateQueries({ queryKey: [TABLE_TO_KEY[table] ?? table, invitationId] });
        },
      )
      .subscribe();
    return () => {
      dataClient.removeChannel(channel);
    };
  }, [invitationId, table, qc]);
}

/* ---------------------------------- analytics ----------------------------------- */

export interface AnalyticsSummary {
  totalViews: number;
  viewsPrevious: number;
  viewsGrowth: number;
  totalGuests: number;
  confirmed: number;
  declined: number;
  pending: number;
  invitedPax: number;
  confirmedPax: number;
  series: { label: string; value: number }[];
  distribution: { name: string; value: number; color: string }[];
}

function dayKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function buildAnalytics(
  views: { created_at: string }[],
  guests: Guest[],
  rsvp: RsvpResponse[],
  range: "today" | "7d" | "30d",
): AnalyticsSummary {
  const days = range === "today" ? 1 : range === "7d" ? 7 : 30;
  const now = Date.now();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  const windowStart = start.getTime();
  const prevStart = windowStart - days * 86400000;

  const inWindow = views.filter((v) => new Date(v.created_at).getTime() >= windowStart);
  const inPrev = views.filter((v) => {
    const t = new Date(v.created_at).getTime();
    return t >= prevStart && t < windowStart;
  });

  const buckets = new Map<string, number>();
  if (range === "today") {
    for (let h = 0; h < 24; h++) buckets.set(`${String(h).padStart(2, "0")}:00`, 0);
    for (const v of inWindow) {
      const k = `${String(new Date(v.created_at).getHours()).padStart(2, "0")}:00`;
      buckets.set(k, (buckets.get(k) ?? 0) + 1);
    }
  } else {
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now - i * 86400000);
      buckets.set(dayKey(d), 0);
    }
    for (const v of inWindow) {
      const k = dayKey(new Date(v.created_at));
      if (buckets.has(k)) buckets.set(k, (buckets.get(k) ?? 0) + 1);
    }
  }

  const series = Array.from(buckets.entries()).map(([label, value]) => ({
    label:
      range === "today"
        ? label
        : new Date(label).toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
    value,
  }));

  const confirmedGuests = guests.filter((g) => g.rsvp_status === "hadir");
  const declined = guests.filter((g) => g.rsvp_status === "tidak_hadir").length;
  const pending = guests.filter((g) => g.rsvp_status === "pending").length;

  // Pax hadir: prefer the pax the guest actually confirmed via RSVP.
  const rsvpPaxByGuest = new Map<string, number>();
  for (const r of rsvp) {
    if (r.status === "hadir" && r.guest_id && !rsvpPaxByGuest.has(r.guest_id))
      rsvpPaxByGuest.set(r.guest_id, r.pax);
  }
  const anonymousPax = rsvp
    .filter((r) => r.status === "hadir" && !r.guest_id)
    .reduce((sum, r) => sum + r.pax, 0);
  const confirmedPax =
    confirmedGuests.reduce((sum, g) => sum + (rsvpPaxByGuest.get(g.id) ?? g.pax), 0) + anonymousPax;

  const viewsGrowth =
    inPrev.length === 0
      ? inWindow.length > 0
        ? 100
        : 0
      : Math.round(((inWindow.length - inPrev.length) / inPrev.length) * 100);

  return {
    totalViews: inWindow.length,
    viewsPrevious: inPrev.length,
    viewsGrowth,
    totalGuests: guests.length,
    confirmed: confirmedGuests.length,
    declined,
    pending,
    invitedPax: guests.reduce((sum, g) => sum + g.pax, 0),
    confirmedPax,
    series,
    distribution: [
      { name: "Hadir", value: confirmedGuests.length, color: "var(--gold)" },
      { name: "Tidak Hadir", value: declined, color: "var(--rose)" },
      { name: "Belum Konfirmasi", value: pending, color: "var(--nude)" },
    ],
  };
}

export function useAnalytics(invitation: Invitation | null, range: "today" | "7d" | "30d") {
  const views = useViews(invitation?.id);
  const guests = useGuests(invitation?.id);
  const rsvp = useRsvp(invitation?.id);

  const summary = useMemo(
    () => buildAnalytics(views.data ?? [], guests.data ?? [], rsvp.data ?? [], range),
    [views.data, guests.data, rsvp.data, range],
  );

  return {
    summary,
    isLoading: views.isLoading || guests.isLoading || rsvp.isLoading,
    guests: guests.data ?? [],
    rsvp: rsvp.data ?? [],
    wishesQueryKey: ["wishes", invitation?.id],
  };
}

export type { Guest, Invitation, RsvpResponse, Wish };
