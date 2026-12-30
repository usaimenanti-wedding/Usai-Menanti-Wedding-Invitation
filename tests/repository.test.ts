import { adminLoginError } from "../src/lib/data/auth-errors";
import { TEMPLATE_PRICE, GUESTBOOK_UPGRADE_PRICE, planPrice, rupiah } from "../src/lib/kb/pricing";
import {
  submitPublicRsvp,
  getPublicTicket,
  confirmCheckIn,
  listGuestbookTickets,
  parseGuestbookCode,
} from "../src/lib/kb/guestbook";
import { syncContentMetadata } from "../src/lib/kb/contentMetadata";
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { dataClient as db, demoStore, cacheServerInvitations } from "../src/lib/data/client";
import { adminListUsers, adminSetAccess } from "../src/lib/kb/admin.functions";
import { getPublicInvitation, getPublicGuest } from "../src/lib/kb/public.functions";
import { resolveGuestName, withGuestCover, withoutGeneratedPinviteOpener } from "../src/lib/kb/guestCover";
class MemoryStorage {
  values = new Map<string, string>();
  getItem(k: string) {
    return this.values.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.values.set(k, String(v));
  }
  removeItem(k: string) {
    this.values.delete(k);
  }
  clear() {
    this.values.clear();
  }
}
const local = new MemoryStorage();
const session = new MemoryStorage();
Object.assign(globalThis, {
  window: { addEventListener() {} },
  localStorage: local,
  sessionStorage: session,
});
beforeEach(() => {
  local.clear();
  session.clear();
});
const login = (email = "user@example.test") =>
  db.auth.signInWithPassword({ email, password: "demo123" });
async function invitation(slug = "reza-demo") {
  const user = (await db.auth.getUser()).data.user!;
  const result = await db
    .from("invitations")
    .insert({
      user_id: user.id,
      slug,
      title: "Reza Demo",
      template_slug: "elegant",
      content: { elements: [{ id: "h", type: "heading", props: { text: "Reza" } }] },
    })
    .single();
  assert.equal(result.error, null);
  return result.data;
}
test("anonymous cannot create or read owner records", async () => {
  const r = await db.from("invitations").insert({ user_id: "demo-user", slug: "secret" });
  assert.ok(r.error);
  assert.deepEqual((await db.from("guests").select()).data, []);
});
test("owner CRUD persists after a fresh repository read", async () => {
  await login();
  const i = await invitation();
  const updated = await db.from("invitations").update({ title: "Updated" }).eq("id", i.id).single();
  assert.equal(updated.data.title, "Updated");
  assert.equal(demoStore.load().tables.invitations.length, 1);
});
test("second user cannot read, edit or transfer another user invitation", async () => {
  await login();
  const i = await invitation();
  await db.auth.signUp({ email: "other@example.test", password: "unused" });
  assert.equal((await db.from("invitations").select().eq("id", i.id)).data.length, 0);
  assert.ok(
    (await db.from("invitations").update({ title: "stolen" }).eq("id", i.id).single()).error,
  );
  await login();
  assert.ok(
    (await db.from("invitations").update({ user_id: "other" }).eq("id", i.id).single()).error,
  );
});
test("admin actions enforce roles and self-block protection", async () => {
  await login();
  await assert.rejects(adminListUsers, /Akses/);
  await login("admin@example.test");
  assert.equal((await adminListUsers()).users.length, 2);
  await assert.rejects(
    adminSetAccess({ data: { userId: "demo-admin", blocked: true } }),
    /sendiri/,
  );
});
test("blocked user loses session and cannot sign back in", async () => {
  await login("admin@example.test");
  await adminSetAccess({ data: { userId: "demo-user", blocked: true } });
  assert.ok((await login()).error);
  session.setItem("kb_mock_session_v1", "demo-user");
  assert.equal((await db.auth.getUser()).data.user, null);
});
test("draft is unavailable publicly; published payload excludes owner identity", async () => {
  await login();
  const i = await invitation();
  assert.equal(await getPublicInvitation({ data: { slug: i.slug } }), null);
  await db.from("invitations").update({ status: "published" }).eq("id", i.id);
  const pub = await getPublicInvitation({ data: { slug: i.slug } });
  assert.ok(pub);
  assert.equal("user_id" in pub, false);
});
test("private/password settings fail closed", async () => {
  await login();
  const i = await invitation();
  assert.ok(
    (
      await db
        .from("invitations")
        .update({ settings: { isPrivate: true } })
        .eq("id", i.id)
    ).error,
  );
  const s = demoStore.load();
  s.tables.invitations[0].settings = { password: "x" };
  s.tables.invitations[0].status = "published";
  demoStore.save(s);
  assert.equal(await getPublicInvitation({ data: { slug: i.slug } }), null);
});
test("duplicate and reserved slugs cannot be saved", async () => {
  await login();
  await invitation();
  assert.ok(
    (await db.from("invitations").insert({ user_id: "demo-user", slug: "reza-demo" })).error,
  );
  assert.ok((await db.from("invitations").insert({ user_id: "demo-user", slug: "admin" })).error);
});
test("public RSVP updates guest and duplicate submission is rejected", async () => {
  await login();
  const i = await invitation();
  const g = await db.from("guests").insert({ invitation_id: i.id, name: "Guest" }).single();
  await db.from("invitations").update({ status: "published" }).eq("id", i.id);
  await db.auth.signOut();
  const input = {
    invitation_id: i.id,
    guest_id: g.data.id,
    name: "Guest",
    status: "hadir",
    pax: 2,
  };
  assert.equal((await db.from("rsvp_responses").insert(input)).error, null);
  assert.ok((await db.from("rsvp_responses").insert(input)).error);
  assert.equal(demoStore.load().tables.guests[0].rsvp_status, "hadir");
  assert.equal(
    (await getPublicGuest({ data: { invitationId: i.id, key: g.data.token } }))?.name,
    "Guest",
  );
});
test("guest identities from another invitation cannot submit RSVP", async () => {
  await login();
  const a = await invitation();
  const b = await invitation("other");
  const g = await db.from("guests").insert({ invitation_id: a.id, name: "A" }).single();
  assert.ok(
    (
      await db
        .from("rsvp_responses")
        .insert({ invitation_id: b.id, guest_id: g.data.id, name: "A", status: "hadir", pax: 1 })
    ).error,
  );
});
test("hidden wishes stay hidden publicly and disabled features reject writes", async () => {
  await login();
  const i = await invitation();
  await db
    .from("wishes")
    .insert({ invitation_id: i.id, name: "A", message: "Private", hidden: true });
  await db
    .from("invitations")
    .update({ status: "published", settings: { wishesEnabled: false } })
    .eq("id", i.id);
  await db.auth.signOut();
  assert.equal((await db.from("wishes").select()).data.length, 0);
  assert.ok(
    (await db.from("wishes").insert({ invitation_id: i.id, name: "A", message: "Hi" })).error,
  );
});
test("invalid pax and empty names are rejected atomically", async () => {
  await login();
  const i = await invitation();
  assert.ok(
    (
      await db.from("guests").insert([
        { invitation_id: i.id, name: "Valid" },
        { invitation_id: i.id, name: "", pax: NaN },
      ])
    ).error,
  );
  assert.equal(demoStore.load().tables.guests.length, 0);
});
test("deleting an invitation cascades its related records", async () => {
  await login();
  const i = await invitation();
  await db.from("guests").insert({ invitation_id: i.id, name: "A" });
  await db.from("invitations").delete().eq("id", i.id);
  assert.equal(demoStore.load().tables.guests.length, 0);
});
test("storage quota failures are surfaced, without claiming success", async () => {
  await login();
  const original = local.setItem;
  local.setItem = () => {
    throw Error("quota exceeded");
  };
  const r = await db.from("invitations").insert({ user_id: "demo-user", slug: "quota" });
  local.setItem = original;
  assert.match(r.error!.message, /quota/);
  assert.equal(demoStore.load().tables.invitations.length, 0);
});
test("recipient cover backfill leaves saved document untouched", () => {
  const p: any = { id: "p", elements: [], title: "P" };
  const result = withGuestCover(p);
  assert.equal(p.elements.length, 0);
  assert.equal(result.elements[0].type, "guest-name");
  assert.equal(withGuestCover(result).elements.length, 1);
  assert.equal(resolveGuestName("  Reza "), "Reza");
});

test("onboarding metadata updates Diani while keeping layout unchanged", () => {
  const input: any = {
    id: "p",
    title: "Old",
    elements: [
      {
        id: "d",
        type: "template-pinvite-diani",
        props: { data: {} },
        pos: { x: 2, y: 3, w: 390, h: 844 },
      },
    ],
  };
  const result: any = syncContentMetadata(input, {
    groom_name: "Reza",
    bride_name: "Demo",
    venue: "Jakarta",
    slug: "reza-demo",
    title: "Reza & Demo",
  });
  assert.equal(result.elements[0].props.data.groom, "Reza");
  assert.equal(result.elements[0].props.data.bride, "Demo");
  assert.equal(result.elements[0].props.data.akad.venue, "Jakarta");
  assert.deepEqual(result.elements[0].pos, input.elements[0].pos);
  assert.equal(input.elements[0].props.data.groom, undefined);
});
test("new demo registration cannot gain admin privileges", async () => {
  await db.auth.signUp({ email: "new@example.test", password: "never-stored" });
  await assert.rejects(adminListUsers, /Akses/);
  assert.equal(JSON.stringify(demoStore.load()).includes("never-stored"), false);
});

test("cinematic metadata preserves the separate legacy Diani element", () => {
  const input: any = {
    id: "p",
    title: "P",
    elements: [
      { id: "old", type: "template-pinvite-diani", props: { data: {} } },
      { id: "new", type: "template-pinvite-diani-cinematic", props: { data: {} } },
    ],
  };
  const result: any = syncContentMetadata(input, { groom_name: "Reza", bride_name: "Demo" });
  assert.equal(result.elements[0].type, "template-pinvite-diani");
  assert.equal(result.elements[1].type, "template-pinvite-diani-cinematic");
  assert.equal(result.elements[1].props.data.groom, "Reza");
  assert.equal(result.elements[0].props.data.bride, "Demo");
  assert.deepEqual(input.elements[1].props.data, {});
});

test("prices use 99000 template and 125000 total including guestbook", () => {
  assert.equal(planPrice("template"), 99000);
  assert.equal(planPrice("guestbook"), 125000);
  assert.equal(GUESTBOOK_UPGRADE_PRICE, 26000);
  assert.equal(rupiah(TEMPLATE_PRICE), "Rp99.000");
});
async function publishedGuestbook(enabled = true) {
  await login();
  const i = await invitation();
  await db
    .from("invitations")
    .update({ status: "published", settings: { guestbookEnabled: enabled } })
    .eq("id", i.id);
  const g = await db.from("guests").insert({ invitation_id: i.id, name: "Guest QR" }).single();
  await db.auth.signOut();
  return { i, g: g.data };
}
const response = (
  invitationId: string,
  guestId: string | null,
  status: "hadir" | "tidak_hadir" = "hadir",
) => ({
  invitation_id: invitationId,
  guest_id: guestId,
  name: "Guest QR",
  status,
  pax: 2,
  message: null,
});
test("confirmed attendance issues a persistent opaque QR without marking check-in", async () => {
  const { i, g } = await publishedGuestbook();
  const result = await submitPublicRsvp(response(i.id, g.id));
  assert.ok(result.ticket);
  assert.notEqual(result.ticket.token, g.token);
  assert.equal(result.ticket.checked_in_at, null);
  assert.equal(getPublicTicket(result.ticket.token)?.name, "Guest QR");
  assert.equal(demoStore.load().tables.guestbook_tickets.length, 1);
  assert.equal(demoStore.load().tables.guests[0].rsvp_status, "hadir");
});
test("declined attendance never creates a QR ticket", async () => {
  const { i, g } = await publishedGuestbook();
  assert.equal((await submitPublicRsvp(response(i.id, g.id, "tidak_hadir"))).ticket, null);
  assert.equal(demoStore.load().tables.guestbook_tickets?.length ?? 0, 0);
});
test("base template attendance is saved without the guestbook add-on", async () => {
  const { i, g } = await publishedGuestbook(false);
  assert.equal((await submitPublicRsvp(response(i.id, g.id))).ticket, null);
  assert.equal(demoStore.load().tables.rsvp_responses.length, 1);
});
test("failed persistence rolls back both RSVP and ticket", async () => {
  const { i, g } = await publishedGuestbook();
  const original = local.setItem;
  local.setItem = () => {
    throw Error("quota");
  };
  await assert.rejects(submitPublicRsvp(response(i.id, g.id)), /quota/);
  local.setItem = original;
  assert.equal(demoStore.load().tables.rsvp_responses.length, 0);
  assert.equal(demoStore.load().tables.guestbook_tickets?.length ?? 0, 0);
  assert.equal(demoStore.load().tables.guests[0].rsvp_status, "pending");
});
test("duplicate RSVP cannot mint a second QR", async () => {
  const { i, g } = await publishedGuestbook();
  await submitPublicRsvp(response(i.id, g.id));
  await assert.rejects(submitPublicRsvp(response(i.id, g.id)), /sudah/);
  assert.equal(demoStore.load().tables.guestbook_tickets.length, 1);
});
test("check-in requires the owner or admin; reading QR never checks it in", async () => {
  const { i, g } = await publishedGuestbook();
  const { ticket } = await submitPublicRsvp(response(i.id, g.id));
  assert.throws(() => confirmCheckIn(ticket!.token), /Akses/);
  await db.auth.signUp({ email: "outsider@example.test", password: "unused" });
  assert.throws(() => confirmCheckIn(ticket!.token), /Akses/);
  assert.equal(getPublicTicket(ticket!.token)?.checked_in_at, null);
  await login();
  const result = confirmCheckIn(ticket!.token, i.id);
  assert.equal(result.alreadyCheckedIn, false);
  assert.ok(result.ticket.checked_in_at);
});
test("repeated check-in is idempotent and cannot switch events", async () => {
  const { i, g } = await publishedGuestbook();
  const { ticket } = await submitPublicRsvp(response(i.id, g.id));
  await login();
  assert.throws(() => confirmCheckIn(ticket!.token, "wrong-event"), /undangan lain/);
  assert.equal(getPublicTicket(ticket!.token)?.checked_in_at, null);
  const first = confirmCheckIn(ticket!.token, i.id);
  const next = confirmCheckIn(ticket!.token, i.id);
  assert.equal(next.alreadyCheckedIn, true);
  assert.equal(first.ticket.checked_in_at, next.ticket.checked_in_at);
  assert.equal(listGuestbookTickets(i.id).filter((t) => t.checked_in_at).length, 1);
});
test("disabling guestbook revokes QR access and re-enabling preserves check-in history", async () => {
  const { i, g } = await publishedGuestbook();
  const { ticket } = await submitPublicRsvp(response(i.id, g.id));
  await login();
  const first = confirmCheckIn(ticket!.token);
  await db
    .from("invitations")
    .update({ settings: { guestbookEnabled: false } })
    .eq("id", i.id);
  assert.equal(getPublicTicket(ticket!.token), null);
  await db
    .from("invitations")
    .update({ settings: { guestbookEnabled: true } })
    .eq("id", i.id);
  assert.equal(getPublicTicket(ticket!.token)?.checked_in_at, first.ticket.checked_in_at);
});
test("removing attendance or invitation invalidates its QR", async () => {
  const { i, g } = await publishedGuestbook();
  const { ticket } = await submitPublicRsvp(response(i.id, g.id));
  await login();
  await db.from("rsvp_responses").delete().eq("id", ticket!.response_id);
  assert.equal(getPublicTicket(ticket!.token), null);
  await db.from("invitations").delete().eq("id", i.id);
  assert.equal(demoStore.load().tables.guestbook_tickets.length, 0);
});
test("guestbook URL parser accepts token and route URL, rejects other paths", () => {
  const token = crypto.randomUUID();
  assert.equal(parseGuestbookCode(token), token);
  assert.equal(parseGuestbookCode(`https://example.test/check-in/${token}`), token);
  assert.throws(() => parseGuestbookCode(`https://example.test/other/${token}`));
  assert.throws(() => parseGuestbookCode("javascript:alert(1)"));
  assert.equal(getPublicTicket("invalid"), null);
});

test("template slug and embedded template cannot change after creation", async () => {
  await login();
  const i = await invitation();
  assert.ok(
    (await db.from("invitations").update({ template_slug: "modern" }).eq("id", i.id)).error,
  );
  assert.ok(
    (
      await db
        .from("invitations")
        .update({ content: { templateId: "modern", elements: [] } })
        .eq("id", i.id)
    ).error,
  );
  assert.equal(demoStore.load().tables.invitations[0].template_slug, "elegant");
});
test("paid invitation Guestbook cannot be switched on through settings update", async () => {
  await login();
  const i = await invitation();
  const state = demoStore.load();
  const row = state.tables.invitations.find((x) => x.id === i.id)!;
  row.purchase_order_id = "paid-order";
  row.settings = { guestbookEnabled: false };
  demoStore.save(state);
  assert.ok(
    (
      await db
        .from("invitations")
        .update({ settings: { guestbookEnabled: true } })
        .eq("id", i.id)
    ).error,
  );
  assert.equal(demoStore.load().tables.invitations[0].settings.guestbookEnabled, false);
  assert.equal(
    (await db.from("invitations").update({ title: "Tetap bisa diedit" }).eq("id", i.id)).error,
    null,
  );
});

test("purchase reference cannot be removed to bypass feature lock", async () => {
  await login();
  const i = await invitation();
  const state = demoStore.load();
  state.tables.invitations[0].purchase_order_id = "paid-order";
  demoStore.save(state);
  assert.ok(
    (await db.from("invitations").update({ purchase_order_id: null }).eq("id", i.id)).error,
  );
});

test("server invitation cache hydrates a fresh browser and refreshes the same ID", async () => {
  await login();
  const user = (await db.auth.getUser()).data.user!;
  cacheServerInvitations(
    [{ id: "shared", user_id: user.id, title: "Server copy", template_slug: "elegant" }] as never,
    user.id,
  );
  assert.equal(demoStore.load().tables.invitations[0].title, "Server copy");
  cacheServerInvitations(
    [
      {
        id: "shared",
        user_id: user.id,
        title: "Updated from another browser",
        template_slug: "elegant",
      },
    ] as never,
    user.id,
  );
  assert.equal(demoStore.load().tables.invitations.length, 1);
  assert.equal(demoStore.load().tables.invitations[0].title, "Updated from another browser");
  assert.equal(demoStore.load().tables.invitations[0].server_record, true);
});

test("admin login distinguishes service outages from authentication and origin failures", () => {
  assert.match(adminLoginError(new TypeError("network")), /Layanan login/);
  assert.match(adminLoginError({ status: 500 }), /Layanan login/);
  assert.match(adminLoginError({ status: 401 }), /Email, kata sandi/);
  assert.match(adminLoginError({ status: 403 }), /Alamat website/);
  assert.match(adminLoginError({ status: 429 }), /Terlalu banyak/);
});

test("Pinvite removes only legacy generated opener, preserving template and authored buttons", () => {
  const template = { id: "t", type: "template-pinvite-minimalis", props: { data: {} }, style: {}, advanced: {} };
  const generated = { id: "auto", type: "button", props: { text: "Buka Undangan", action: "open-invitation", url: "#", newTab: false }, style: {}, advanced: { durationMs: 700, delay: 300, easing: "ease-out" }, pos: { x: 75, y: 900, w: 240, h: 52, z: 10 } };
  const authored = { ...generated, id: "custom", advanced: { animation: "none" } };
  const page = { id: "test", elements: [template, generated, authored] } as any;
  const result = withoutGeneratedPinviteOpener(page);
  assert.deepEqual(result.elements.map(el => el.id), ["t", "custom"]);
  assert.equal(page.elements.length, 3);
  assert.equal(withoutGeneratedPinviteOpener(result), result);
  const ordinary = { ...page, elements: [generated] };
  assert.equal(withoutGeneratedPinviteOpener(ordinary), ordinary);
});


test("renamed templates keep their built-in recipient without an extra generated greeting", () => {
  for (const type of ["template-ayu-dimas", "template-heritage", "template-islamic-luxury", "template-pinvite-islamic-luxury", "template-pinvite-diani", "template-pinvite-heritage"]) {
    const template = { id: "template", type, props: { data: {} }, style: {}, advanced: {} };
    const page = { id: "recipient-test", elements: [template] } as any;
    assert.equal(withGuestCover(page), page);
    const generated = { id: "guest-cover-recipient-test", type: "guest-name", props: {} };
    const authored = { id: "authored-recipient", type: "guest-name", props: {} };
    const restored = withoutGeneratedPinviteOpener({ ...page, elements: [generated, template, authored] } as any);
    assert.deepEqual(restored.elements.map(el => el.id), ["template", "authored-recipient"]);
    assert.equal(withGuestCover(restored), restored);
  }
});
