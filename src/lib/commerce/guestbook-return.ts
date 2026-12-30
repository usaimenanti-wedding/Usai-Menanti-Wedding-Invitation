import type { CommerceUser, Entitlement, Order } from "./client";
/** All inputs must come from authenticated server responses, never callback query strings. */
export async function completeGuestbookReturn(
  order: Order,
  user: CommerceUser,
  grants: Entitlement[],
  actions: {
    sync: (user: CommerceUser, grants: Entitlement[]) => Promise<void>;
    select: (id: string) => void;
    invalidate: () => Promise<unknown>;
  },
) {
  if (order.kind !== "upgrade" || order.status !== "paid")
    throw new Error("Pembayaran upgrade belum terverifikasi.");
  const grant = grants.find(
    (g) => g.id === order.entitlementId && g.userId === user.id && g.guestbook,
  );
  if (!grant)
    throw new Error(
      "Aktivasi Guestbook belum tersinkron. Periksa status pembayaran dan coba lagi.",
    );
  await actions.sync(user, grants);
  actions.select(grant.invitationId);
  await actions.invalidate();
  return grant.invitationId;
}
