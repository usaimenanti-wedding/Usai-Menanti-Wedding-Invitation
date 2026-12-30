import { demoStore, importCommerceUser } from "@/lib/data/client";
import { buildTemplateElements, getCatalogItem } from "@/lib/kb/catalog";
import type { CommerceUser, Entitlement } from "./client";
/** Only called with entitlements fetched from the commerce server. Editor data remains a local demo. */
import { readSettings } from "@/lib/kb/types";
import { applicationApi } from "@/lib/data/application-api";
export async function syncPurchases(user: CommerceUser, grants: Entitlement[]) {
  importCommerceUser(user);
  const state = demoStore.load();
  for (const g of grants) {
    if (g.userId !== user.id || !getCatalogItem(g.templateSlug)) continue;
    const existing = state.tables.invitations.find((i) => i.id === g.invitationId);
    if (existing) {
      if (existing.user_id !== user.id || existing.template_slug !== g.templateSlug)
        throw new Error("Data undangan tidak cocok dengan pembelian.");
      existing.settings = { ...existing.settings, guestbookEnabled: g.guestbook };
      existing.purchase_order_id = g.orderId;
      existing.entitlement_id = g.id;
    } else {
      const slug = "undangan-" + g.invitationId;
      state.tables.invitations.push({
        id: g.invitationId,
        user_id: user.id,
        template_slug: g.templateSlug,
        title: "Undangan Baru",
        slug,
        status: "draft",
        groom_name: null,
        bride_name: null,
        wedding_date: null,
        venue: null,
        published_at: null,
        created_at: g.createdAt,
        updated_at: g.createdAt,
        settings: { guestbookEnabled: g.guestbook },
        purchase_order_id: g.orderId,
        entitlement_id: g.id,
        content: {
          id: g.invitationId,
          slug,
          title: "Undangan Baru",
          templateId: g.templateSlug,
          elements: buildTemplateElements(g.templateSlug),
          published: false,
          updatedAt: Date.now(),
        },
      });
    }
  }
  // Provision a server-owned project only from a verified entitlement. Never import the browser owner/price as authority.
  for (const grant of grants) {
    const local = state.tables.invitations.find((i) => i.id === grant.invitationId);
    if (local) {
      const remote = await applicationApi.provision(grant.invitationId, local.content);
      Object.assign(local, remote, {
        purchase_order_id: grant.orderId,
        entitlement_id: grant.id,
        settings: { ...readSettings(remote.settings), guestbookEnabled: grant.guestbook },
      });
    }
  }
  demoStore.save(state);
}
