import { dataClient, demoStore } from "@/lib/data/client";
import { validGuestbookTicket, type GuestbookTicket } from "@/lib/data/guestbookModel";
export type { GuestbookTicket } from "@/lib/data/guestbookModel";

export function checkInUrl(token: string): string {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  return `${origin}/check-in/${encodeURIComponent(token)}`;
}
export function parseGuestbookCode(input: string): string {
  const text = input.trim();
  let token = text;
  if (/^https?:\/\//i.test(text)) {
    const url = new URL(text);
    const match = url.pathname.match(/^\/check-in\/([^/]+)\/?$/);
    if (!match) throw new Error("Tautan QR guestbook tidak valid.");
    token = decodeURIComponent(match[1]);
  }
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(token))
    throw new Error("Kode QR guestbook tidak valid.");
  return token;
}
function assertOwner(invitationId: string) {
  const state = demoStore.load();
  const user = demoStore.identity(state);
  const inv = state.tables.invitations.find((i) => i.id === invitationId);
  if (!user || !inv || (user.role !== "admin" && inv.user_id !== user.id))
    throw new Error("Akses guestbook ditolak.");
  return { state, user, inv };
}
/** Token is an opaque receipt, not a name, guest list ID, or a trusted client claim. */
export function getPublicTicket(token: string): GuestbookTicket | null {
  return validGuestbookTicket(demoStore.load(), token);
}
export function getSavedDemoRsvp(invitationId: string, guestId: string | null, responseId?: string | null) {
  const state = demoStore.load();
  const inv = state.tables.invitations.find(i => i.id === invitationId);
  if (inv?.status !== "published" || inv.settings?.isPrivate || inv.settings?.password) return null;
  const response = state.tables.rsvp_responses.find(r => r.invitation_id === invitationId &&
    (guestId ? r.guest_id === guestId : !r.guest_id && r.id === responseId));
  if (!response) return null;
  const ticket = state.tables.guestbook_tickets?.find(t => t.response_id === response.id);
  return { response: { id: String(response.id), status: String(response.status), name: String(response.name), pax: Number(response.pax) }, ticket: ticket ? validGuestbookTicket(state, ticket.token) : null };
}
export async function submitPublicRsvp(input: {
  invitation_id: string;
  guest_id: string | null;
  name: string;
  status: "hadir" | "tidak_hadir";
  pax: number;
  message: string | null;
}): Promise<{ response: { id: string; status: string }; ticket: GuestbookTicket | null }> {
  const inv = demoStore.load().tables.invitations.find((i) => i.id === input.invitation_id);
  if (
    inv?.status !== "published" ||
    inv.settings?.rsvpEnabled === false ||
    inv.settings?.isPrivate ||
    inv.settings?.password
  )
    throw new Error("Konfirmasi undangan ini tidak tersedia.");
  if (input.guest_id) {
    const existing = getSavedDemoRsvp(input.invitation_id, input.guest_id);
    if (existing) return existing;
  }
  const { data, error } = await dataClient
    .from("rsvp_responses")
    .insert({ ...input, name: input.name.trim(), pax: input.status === "hadir" ? input.pax : 0 })
    .single();
  if (error) throw error;
  const state = demoStore.load();
  const ticket = state.tables.guestbook_tickets?.find((t) => t.response_id === data.id);
  return { response: { id: data.id, status: data.status }, ticket: ticket ? validGuestbookTicket(state, ticket.token) : null };
}
export function listGuestbookTickets(invitationId: string): GuestbookTicket[] {
  const { state } = assertOwner(invitationId);
  return (state.tables.guestbook_tickets ?? [])
    .filter((t) => t.invitation_id === invitationId && validGuestbookTicket(state, t.token))
    .map((t) => structuredClone(t) as GuestbookTicket);
}
export function getCheckInTicket(token: string): GuestbookTicket {
  const ticket = getPublicTicket(parseGuestbookCode(token));
  if (!ticket) throw new Error("QR tidak ditemukan, sudah dicabut, atau guestbook belum aktif.");
  assertOwner(ticket.invitation_id);
  return structuredClone(ticket);
}
export function confirmCheckIn(
  token: string,
  expectedInvitationId?: string,
): { ticket: GuestbookTicket; alreadyCheckedIn: boolean } {
  const ticket = getCheckInTicket(token);
  if (expectedInvitationId && ticket.invitation_id !== expectedInvitationId)
    throw new Error("QR berasal dari undangan lain.");
  const { state, user } = assertOwner(ticket.invitation_id);
  const row = state.tables.guestbook_tickets.find((t) => t.token === ticket.token)!;
  if (row.checked_in_at)
    return { ticket: structuredClone(row) as GuestbookTicket, alreadyCheckedIn: true };
  row.checked_in_at = new Date().toISOString();
  row.checked_in_by = user.id;
  demoStore.save(state);
  return { ticket: structuredClone(row) as GuestbookTicket, alreadyCheckedIn: false };
}
