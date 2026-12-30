/** HTTP boundary for the new infrastructure. No Supabase SDK/key exists in this module. */
import { commerce } from "@/lib/commerce/client";
import type { PageDoc } from "@/builder/types";
import type { GuestbookTicket } from "./guestbookModel";
import type { Invitation, Guest, RsvpResponse, Wish } from "@/lib/kb/types";
import type { PublicInvitation } from "@/lib/kb/public.functions";
type PublicTicket = Omit<GuestbookTicket, "guest_id" | "response_id" | "checked_in_by">;
function asDisplayTicket(ticket: PublicTicket): GuestbookTicket {
  return { ...ticket, guest_id: null, response_id: "", checked_in_by: null };
}
export const applicationApi = {
  workspace: () => commerce<{ page: PageDoc; revision: number }[]>("/app/admin/workspace"),
  saveWorkspace: (page: PageDoc, expectedRevision: number | null) =>
    commerce<{ page: PageDoc; revision: number }>("/app/admin/workspace/save", {
      page,
      expectedRevision,
    }),
  deleteWorkspace: (id: string, expectedRevision: number) =>
    commerce("/app/admin/workspace/delete", { id, expectedRevision }),
  publicWorkspace: (slug: string) =>
    commerce<PageDoc>("/app/public/workspace/" + encodeURIComponent(slug)),
  publicLanding: () => commerce<Record<string, unknown> | null>("/app/public/landing"),
  publicInvitation: async (slug: string): Promise<PublicInvitation> => {
    const d = await commerce<Record<string, unknown>>(
      "/app/public/invitations/" + encodeURIComponent(slug),
    );
    return {
      ...d,
      content: JSON.stringify(d.content),
      settings: JSON.stringify(d.settings),
    } as unknown as PublicInvitation;
  },
  publicGuest: (id: string, token: string) =>
    commerce<{ id: string; name: string }>(
      "/app/public/invitations/" +
        encodeURIComponent(id) +
        "/guest?token=" +
        encodeURIComponent(token),
    ),
  publicWishes: (slug: string) =>
    commerce<{ id: string; name: string; message: string; created_at: string }[]>(
      "/app/public/invitations/" + encodeURIComponent(slug) + "/wishes",
    ),
  submitWish: (slug: string, data: { name: string; message: string }) =>
    commerce("/app/public/invitations/" + encodeURIComponent(slug) + "/wishes", data),
  submitRsvp: async (
    slug: string,
    data: {
      name: string;
      status: "hadir" | "tidak_hadir";
      pax: number;
      message?: string | null;
      guestToken?: string;
      submissionKey: string;
    },
  ) => {
    const r = await commerce<{
      response: { id: string; status: string };
      ticket: PublicTicket | null;
    }>("/app/public/invitations/" + encodeURIComponent(slug) + "/rsvp", data);
    return { ...r, ticket: r.ticket ? asDisplayTicket(r.ticket) : null };
  },
  publicReceipt: async (token: string) =>
    asDisplayTicket(
      await commerce<PublicTicket>("/app/public/tickets/" + encodeURIComponent(token)),
    ),
  publicRsvpState: async (slug: string, data: { guestToken?: string; submissionKey?: string }) => {
    const saved = await commerce<{
      response: { status: "hadir" | "tidak_hadir"; name: string; pax: number };
      ticket: PublicTicket | null;
    } | null>("/app/public/invitations/" + encodeURIComponent(slug) + "/rsvp-state", data);
    return saved ? { ...saved, ticket: saved.ticket ? asDisplayTicket(saved.ticket) : null } : null;
  },
  listInvitations: () => commerce<Invitation[]>("/app/private/invitations"),
  invitation: (id: string) =>
    commerce<{
      invitation: Invitation;
      guests: Guest[];
      rsvps: RsvpResponse[];
      wishes: Wish[];
      tickets: GuestbookTicket[];
    }>("/app/private/invitations/" + encodeURIComponent(id)),
  provision: (id: string, content: PageDoc) =>
    commerce<Invitation>("/app/private/invitations/" + encodeURIComponent(id) + "/provision", {
      content,
    }),
  update: (id: string, patch: Record<string, unknown>) =>
    commerce("/app/private/invitations/" + encodeURIComponent(id) + "/update", patch),
  publish: (id: string, status: "published" | "draft" | "archived") =>
    commerce("/app/private/invitations/" + encodeURIComponent(id) + "/publish", { status }),
  addGuest: (id: string, data: Record<string, unknown>) =>
    commerce<Guest>("/app/private/invitations/" + encodeURIComponent(id) + "/guests", data),
  inspectTicket: (token: string) =>
    commerce<GuestbookTicket>("/app/private/check-in/" + encodeURIComponent(token)),
  checkIn: (token: string) =>
    commerce<GuestbookTicket>("/app/private/check-in/" + encodeURIComponent(token), {}),
  removeInvitation: (id: string) =>
    commerce("/app/private/invitations/" + encodeURIComponent(id) + "/delete", {}),
  manageRecord: <T>(
    table: "guests" | "rsvps" | "wishes",
    id: string,
    action: "update" | "delete",
    data: Record<string, unknown> = {},
  ) =>
    commerce<T>(
      "/app/private/records/" + table + "/" + encodeURIComponent(id) + "/" + action,
      data,
    ),
  publishLanding: (data: Record<string, unknown>) => commerce("/app/admin/landing", data),
};
