import { applicationApi } from "@/lib/data/application-api";
import { syncContentMetadata, metadataFromContent } from "./contentMetadata";
import { dataClient, demoStore, cacheServerInvitations } from "@/lib/data/client";
import type { Guest, Invitation, RsvpResponse, Wish } from "./types";

const serverInvitation = (id: string) =>
  !!demoStore
    .load()
    .tables.invitations.find((i) => i.id === id && (i.purchase_order_id || i.server_record));
const serverRecord = (table: string, id: string) => {
  if (!import.meta.env) return false;
  const row = demoStore.load().tables[table]?.find((r) => r.id === id);
  return !row || serverInvitation(row.invitation_id);
};

/* ---------------------------------- invitations --------------------------------- */

export async function listInvitations(): Promise<Invitation[]> {
  const { data: auth, error: authError } = await dataClient.auth.getUser();
  if (authError) throw authError;
  if (import.meta.env && auth.user && !auth.user.id.startsWith("demo-")) {
    const rows = await applicationApi.listInvitations();
    cacheServerInvitations(rows, auth.user.id, true);
    return rows;
  }
  const { data, error } = await dataClient
    .from("invitations")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getInvitation(id: string): Promise<Invitation | null> {
  const { data: auth, error: authError } = await dataClient.auth.getUser();
  if (authError) throw authError;
  if (import.meta.env && auth.user && !auth.user.id.startsWith("demo-")) {
    try {
      const { invitation } = await applicationApi.invitation(id);
      cacheServerInvitations([invitation], auth.user.id);
      return invitation;
    } catch (error) {
      if ((error as { status?: number }).status === 404) return null;
      throw error;
    }
  }
  const { data, error } = await dataClient
    .from("invitations")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function isSlugAvailable(slug: string, ignoreId?: string): Promise<boolean> {
  if (
    [
      "admin",
      "auth",
      "dashboard",
      "templates",
      "u",
      "onboarding",
      "check-in",
      "template-preview",
      "checkout",
      "api",
    ].includes(slug)
  )
    return false;
  return !demoStore.load().tables.invitations.some((i) => i.slug === slug && i.id !== ignoreId);
}

/** Purchases are fulfilled from the server ledger through commerce/fulfill. */
export async function createInvitation(_input: {
  templateSlug: string;
  guestbookEnabled?: boolean;
  title?: string;
}): Promise<Invitation> {
  throw new Error("Selesaikan pembayaran template melalui checkout terlebih dahulu.");
}

export async function updateInvitation(
  id: string,
  patch: Partial<Invitation>,
): Promise<Invitation> {
  if (
    ["title", "slug", "groom_name", "bride_name", "wedding_date", "venue", "status"].some(
      (k) => k in patch,
    )
  ) {
    const current = await getInvitation(id);
    if (!current) throw new Error("Undangan tidak ditemukan atau akses ditolak.");
    patch = { ...patch, content: syncContentMetadata(patch.content ?? current.content, patch) };
  }
  if (patch.content) patch = { ...metadataFromContent(patch.content), ...patch };
  const local = demoStore.load().tables.invitations.find((i) => i.id === id);
  if (local?.purchase_order_id || local?.server_record) {
    const { status, published_at, ...serverPatch } = patch;
    if (Object.keys(serverPatch).length) await applicationApi.update(id, serverPatch);
    if (status) {
      if (!["published", "draft", "archived"].includes(status))
        throw new Error("Status tidak valid.");
      await applicationApi.publish(id, status as "published" | "draft" | "archived");
    }
  }
  const { data, error } = await dataClient
    .from("invitations")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function setInvitationStatus(
  id: string,
  status: "draft" | "published" | "archived",
): Promise<Invitation> {
  return updateInvitation(id, {
    status,
    published_at: status === "published" ? new Date().toISOString() : null,
  } as Partial<Invitation>);
}

export async function deleteInvitation(id: string): Promise<void> {
  if (serverInvitation(id)) await applicationApi.removeInvitation(id);
  const { error } = await dataClient.from("invitations").delete().eq("id", id);
  if (error) throw error;
}

/* ------------------------------------ guests ------------------------------------ */

export async function listGuests(invitationId: string): Promise<Guest[]> {
  if (serverInvitation(invitationId)) return (await applicationApi.invitation(invitationId)).guests;
  const { data, error } = await dataClient
    .from("guests")
    .select("*")
    .eq("invitation_id", invitationId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export interface GuestInput {
  name: string;
  slug?: string;
  phone?: string | null;
  group_name?: string;
  pax?: number;
  notes?: string | null;
}

export async function addGuest(invitationId: string, input: GuestInput): Promise<Guest> {
  if (serverInvitation(invitationId)) return applicationApi.addGuest(invitationId, { ...input });
  const { data, error } = await dataClient
    .from("guests")
    .insert({
      invitation_id: invitationId,
      name: input.name.trim(),
      ...(input.slug ? { slug: input.slug.trim().toLowerCase() } : {}),
      phone: input.phone?.trim() || null,
      group_name: input.group_name?.trim() || "Tamu",
      pax: input.pax && input.pax > 0 ? input.pax : 1,
      notes: input.notes?.trim() || null,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function addGuests(invitationId: string, rows: GuestInput[]): Promise<number> {
  if (!rows.length) return 0;
  if (serverInvitation(invitationId)) {
    for (const row of rows) await applicationApi.addGuest(invitationId, { ...row });
    return rows.length;
  }
  const { error, count } = await dataClient.from("guests").insert(
    rows.map((r) => ({
      invitation_id: invitationId,
      name: r.name.trim(),
      ...(r.slug ? { slug: r.slug.trim().toLowerCase() } : {}),
      phone: r.phone?.trim() || null,
      group_name: r.group_name?.trim() || "Tamu",
      pax: r.pax && r.pax > 0 ? r.pax : 1,
      notes: r.notes?.trim() || null,
    })),
    { count: "exact" },
  );
  if (error) throw error;
  return count ?? rows.length;
}

export async function updateGuest(id: string, patch: Partial<Guest>): Promise<Guest> {
  if (serverRecord("guests", id))
    return applicationApi.manageRecord<Guest>("guests", id, "update", patch);
  const { data, error } = await dataClient
    .from("guests")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function deleteGuests(ids: string[]): Promise<void> {
  if (!ids.length) return;
  const remote = ids.filter((id) => serverRecord("guests", id));
  for (const id of remote) await applicationApi.manageRecord("guests", id, "delete");
  ids = ids.filter((id) => !remote.includes(id));
  if (!ids.length) return;
  const { error } = await dataClient.from("guests").delete().in("id", ids);
  if (error) throw error;
}

/* ------------------------------------- rsvp ------------------------------------- */

export async function listRsvp(invitationId: string): Promise<RsvpResponse[]> {
  if (serverInvitation(invitationId)) return (await applicationApi.invitation(invitationId)).rsvps;
  const { data, error } = await dataClient
    .from("rsvp_responses")
    .select("*")
    .eq("invitation_id", invitationId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function deleteRsvp(id: string): Promise<void> {
  if (serverRecord("rsvp_responses", id)) {
    await applicationApi.manageRecord("rsvps", id, "delete");
    return;
  }
  const { error } = await dataClient.from("rsvp_responses").delete().eq("id", id);
  if (error) throw error;
}

/* ------------------------------------ wishes ------------------------------------ */

export async function listWishes(invitationId: string): Promise<Wish[]> {
  if (serverInvitation(invitationId)) return (await applicationApi.invitation(invitationId)).wishes;
  const { data, error } = await dataClient
    .from("wishes")
    .select("*")
    .eq("invitation_id", invitationId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function setWishHidden(id: string, hidden: boolean): Promise<void> {
  if (serverRecord("wishes", id)) {
    await applicationApi.manageRecord("wishes", id, "update", { hidden });
    return;
  }
  const { error } = await dataClient.from("wishes").update({ hidden }).eq("id", id);
  if (error) throw error;
}

export async function deleteWish(id: string): Promise<void> {
  if (serverRecord("wishes", id)) {
    await applicationApi.manageRecord("wishes", id, "delete");
    return;
  }
  const { error } = await dataClient.from("wishes").delete().eq("id", id);
  if (error) throw error;
}

/* ----------------------------------- analytics ---------------------------------- */

export interface ViewRow {
  created_at: string;
  device: string | null;
  referrer: string | null;
  browser: string | null;
}

export async function listViews(invitationId: string, sinceDays = 30): Promise<ViewRow[]> {
  const since = new Date(Date.now() - sinceDays * 86400000).toISOString();
  const { data, error } = await dataClient
    .from("invitation_views")
    .select("created_at, device, referrer, browser")
    .eq("invitation_id", invitationId)
    .gte("created_at", since)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function countAllViews(invitationId: string): Promise<number> {
  const { count, error } = await dataClient
    .from("invitation_views")
    .select("id", { count: "exact", head: true })
    .eq("invitation_id", invitationId);
  if (error) throw error;
  return count ?? 0;
}
