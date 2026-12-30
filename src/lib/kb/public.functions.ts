import { applicationApi } from "@/lib/data/application-api";
import { demoStore } from "@/lib/data/client";
export interface PublicInvitation {
  source?: "api";
  id: string;
  slug: string;
  title: string;
  groom_name: string | null;
  bride_name: string | null;
  wedding_date: string | null;
  venue: string | null;
  cover_image: string | null;
  template_slug: string;
  content: string | null;
  settings: string | null;
}
export async function getPublicInvitation({
  data,
}: {
  data: { slug: string };
}): Promise<PublicInvitation | null> {
  if (import.meta.env) {
    try {
      return { ...(await applicationApi.publicInvitation(data.slug)), source: "api" };
    } catch (error) {
      if (!import.meta.env.DEV)
        throw error; /* Development-only compatibility for old browser demos. */
    }
  }
  const r = demoStore
    .load()
    .tables.invitations.find((i) => i.slug === data.slug && i.status === "published");
  if (!r || r.settings?.isPrivate || r.settings?.password) return null;
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    groom_name: r.groom_name ?? null,
    bride_name: r.bride_name ?? null,
    wedding_date: r.wedding_date ?? null,
    venue: r.venue ?? null,
    cover_image: r.cover_image ?? null,
    template_slug: r.template_slug,
    content: r.content ? JSON.stringify(r.content) : null,
    settings: JSON.stringify(r.settings ?? {}),
  };
}
export async function getPublicGuest({
  data,
}: {
  data: { invitationId: string; key: string };
}): Promise<{ id: string; name: string } | null> {
  if (import.meta.env) {
    try {
      return await applicationApi.publicGuest(data.invitationId, data.key);
    } catch (error) {
      if (!import.meta.env.DEV) {
        if ((error as { status?: number }).status === 404) return null;
        throw error;
      }
    }
  }
  const s = demoStore.load();
  const inv = s.tables.invitations.find(
    (i) => i.id === data.invitationId && i.status === "published",
  );
  if (!inv || inv.settings?.isPrivate || inv.settings?.password) return null;
  const g = s.tables.guests.find(
    (g) => g.invitation_id === data.invitationId && (g.token === data.key || g.slug === data.key),
  );
  return g ? { id: g.id, name: g.name } : null;
}
