export interface GuestbookTicket {
  id: string;
  token: string;
  invitation_id: string;
  response_id: string;
  guest_id: string | null;
  name: string;
  pax: number;
  created_at: string;
  checked_in_at: string | null;
  checked_in_by: string | null;
}
interface RsvpInput {
  id: string;
  invitation_id: string;
  guest_id?: string | null;
  name: string;
  pax: number;
  status: string;
}
type TicketRow = Partial<GuestbookTicket> & {
  status?: string;
  settings?: Record<string, unknown>;
};
interface TicketState {
  tables: Record<string, TicketRow[]>;
}
/** Adds a ticket to the same snapshot as the successful RSVP. Persistence is one write. */
export function issueGuestbookTicket(state: TicketState, rsvp: RsvpInput) {
  const invitation = state.tables.invitations.find((i) => i.id === rsvp.invitation_id);
  if (
    rsvp.status !== "hadir" ||
    invitation?.status !== "published" ||
    invitation.settings?.guestbookEnabled !== true
  )
    return null;
  const tickets = (state.tables.guestbook_tickets ??= []);
  const existing = tickets.find((t) => t.response_id === rsvp.id);
  if (existing) return existing as GuestbookTicket;
  const ticket: GuestbookTicket = {
    id: crypto.randomUUID(),
    token: crypto.randomUUID(),
    invitation_id: rsvp.invitation_id,
    response_id: rsvp.id,
    guest_id: rsvp.guest_id ?? null,
    name: rsvp.name,
    pax: rsvp.pax,
    created_at: new Date().toISOString(),
    checked_in_at: null,
    checked_in_by: null,
  };
  tickets.push(ticket);
  return ticket;
}
export function validGuestbookTicket(state: TicketState, token: string): GuestbookTicket | null {
  const ticket = state.tables.guestbook_tickets?.find((t) => t.token === token);
  if (!ticket) return null;
  const invitation = state.tables.invitations.find((i) => i.id === ticket.invitation_id);
  const rsvp = state.tables.rsvp_responses.find(
    (r) =>
      r.id === ticket.response_id &&
      r.invitation_id === ticket.invitation_id &&
      r.status === "hadir",
  );
  if (
    !invitation ||
    invitation.status !== "published" ||
    invitation.settings?.guestbookEnabled !== true ||
    invitation.settings?.isPrivate ||
    invitation.settings?.password ||
    !rsvp
  )
    return null;
  if (
    ticket.guest_id &&
    !state.tables.guests.some(
      (g) => g.id === ticket.guest_id && g.invitation_id === ticket.invitation_id,
    )
  )
    return null;
  return ticket as GuestbookTicket;
}
