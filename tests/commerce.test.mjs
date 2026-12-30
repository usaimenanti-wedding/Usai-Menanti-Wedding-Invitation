import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Commerce, PRICES } from "../server/commerce.mjs";
let seq = 0;
const token = () => (++seq).toString(16).padStart(64, "0");
const input = (extra = {}) => ({
  templateSlug: "pinvite-minimalis",
  plan: "template",
  email: "reza@example.test",
  name: "Reza Demo",
  token: token(),
  ...extra,
});
async function paid(app, extra = {}) {
  const i = input(extra);
  const order = await app.create(i);
  app.simulate(order.id, i.token);
  return { order, i };
}
async function buyer(app) {
  const { order, i } = await paid(app);
  const auth = app.register({
    orderId: order.id,
    token: i.token,
    name: "Pembeli Demo",
    email: i.email,
    password: "simulation-only-123",
  });
  const user = app.user(auth.token);
  const ent = app.claim(order.id, i.token, user);
  return { user, ent, auth, order, i };
}
test("server owns 99000 / 125000 / 26000 prices; injected amount ignored", async () => {
  const app = new Commerce();
  const a = await app.create(input({ amount: 1 })),
    b = await app.create(input({ plan: "guestbook", amount: 1 }));
  assert.equal(a.amount, 99000);
  assert.equal(b.amount, 125000);
  assert.equal(PRICES.upgrade, 26000);
});
test("checkout requires no login and creates no invitation before paid claim", async () => {
  const app = new Commerce();
  await app.create(input());
  assert.equal(app.state.users.length, 0);
  assert.equal(app.state.entitlements.length, 0);
});
test("unknown template, plan and malformed capability rejected", async () => {
  const app = new Commerce();
  await assert.rejects(() => app.create(input({ templateSlug: "unknown" })));
  await assert.rejects(() => app.create(input({ plan: "free" })));
  await assert.rejects(() => app.create(input({ token: "short" })));
});
test("checkout retry is idempotent; same token cannot change template or price plan", async () => {
  const app = new Commerce();
  const i = input(),
    a = await app.create(i),
    b = await app.create(i);
  assert.equal(a.id, b.id);
  assert.equal(app.state.orders.length, 1);
  await assert.rejects(() => app.create({ ...i, templateSlug: "pinvite-diani" }));
  await assert.rejects(() => app.create({ ...i, plan: "guestbook" }));
});
test("unpaid order cannot register or claim, spoofed redirect does not change status", async () => {
  const app = new Commerce(),
    i = input(),
    o = await app.create(i);
  assert.throws(() =>
    app.register({
      orderId: o.id,
      token: i.token,
      email: i.email,
      password: "simulation-only-123",
      name: "Demo",
    }),
  );
  assert.throws(() => app.claim(o.id, i.token, { id: "attacker", email: i.email }));
  assert.equal((await app.read(o.id, i.token)).status, "pending");
});
test("wrong capability cannot read or settle orders", async () => {
  const app = new Commerce(),
    i = input(),
    o = await app.create(i);
  await assert.rejects(() => app.read(o.id, token()));
  assert.throws(() => app.simulate(o.id, token()));
});
test("paid register locks email and hashes password; claim creates once", async () => {
  const app = new Commerce(),
    { order, i } = await paid(app);
  assert.throws(() =>
    app.register({
      orderId: order.id,
      token: i.token,
      email: "other@example.test",
      name: "Other",
      password: "simulation-only-123",
    }),
  );
  const auth = app.register({
    orderId: order.id,
    token: i.token,
    email: i.email,
    name: "Demo",
    password: "simulation-only-123",
  });
  const user = app.user(auth.token);
  assert.notEqual(app.state.users[0].passwordHash, "simulation-only-123");
  assert.equal(app.state.users[0].password, undefined);
  const a = app.claim(order.id, i.token, user),
    b = app.claim(order.id, i.token, user);
  assert.deepEqual(a, b);
  assert.equal(a.templateSlug, "pinvite-minimalis");
  assert.equal(a.guestbook, false);
  assert.equal(app.state.entitlements.length, 1);
});
test("combined plan grants Guestbook only after paid claim", async () => {
  const app = new Commerce(),
    { order, i } = await paid(app, { plan: "guestbook" });
  const auth = app.register({
    orderId: order.id,
    token: i.token,
    email: i.email,
    name: "Demo",
    password: "simulation-only-123",
  });
  assert.equal(app.claim(order.id, i.token, app.user(auth.token)).guestbook, true);
});
test("account login checks real password and logout revokes server session", async () => {
  const app = new Commerce(),
    { auth } = await buyer(app);
  assert.throws(() => app.login({ email: "reza@example.test", password: "wrong" }));
  const login = app.login({ email: "reza@example.test", password: "simulation-only-123" });
  assert.ok(app.user(login.token));
  app.logout(auth.token);
  assert.equal(app.user(auth.token), undefined);
});
test("wrong account cannot claim an order even with its capability", async () => {
  const app = new Commerce(),
    { order, i } = await paid(app);
  assert.throws(() => app.claim(order.id, i.token, { id: "other", email: "other@example.test" }));
});
test("existing account can buy another template; first template remains immutable", async () => {
  const app = new Commerce(),
    { user, ent } = await buyer(app);
  const { order, i } = await paid(app, { templateSlug: "ayu-dimas" });
  const second = app.claim(order.id, i.token, user);
  assert.notEqual(second.invitationId, ent.invitationId);
  assert.equal(app.state.entitlements[0].templateSlug, "pinvite-minimalis");
  assert.equal(second.templateSlug, "ayu-dimas");
});
test("upgrade costs 26000, requires owner, and stays locked while pending", async () => {
  const app = new Commerce(),
    { user, ent } = await buyer(app);
  const i = input({ kind: "upgrade", entitlementId: ent.id, amount: 1 });
  await assert.rejects(() => app.create(i));
  await assert.rejects(() => app.create(i, { id: "other", email: "other@example.test" }));
  const o = await app.create(i, user);
  assert.equal(o.amount, 26000);
  assert.equal(ent.guestbook, false);
  app.simulate(o.id, i.token);
  assert.equal(app.state.entitlements[0].guestbook, true);
  assert.equal(app.state.entitlements[0].templateSlug, "pinvite-minimalis");
});
test("upgrade duplicate pending order and already owned add-on rejected", async () => {
  const app = new Commerce(),
    { user, ent } = await buyer(app);
  const i = input({ kind: "upgrade", entitlementId: ent.id }),
    o = await app.create(i, user);
  await assert.rejects(() => app.create(input({ kind: "upgrade", entitlementId: ent.id }), user));
  app.simulate(o.id, i.token);
  await assert.rejects(() => app.create(input({ kind: "upgrade", entitlementId: ent.id }), user));
});
test("expired and canceled orders cannot register; repeated paid event cannot duplicate grant", async () => {
  const app = new Commerce(),
    i = input(),
    o = await app.create(i);
  app.simulate(o.id, i.token, "expired");
  assert.throws(() => app.simulate(o.id, i.token));
  assert.throws(() =>
    app.register({
      orderId: o.id,
      token: i.token,
      email: i.email,
      name: "Demo",
      password: "simulation-only-123",
    }),
  );
  const { order, i: p } = await paid(app);
  app.simulate(order.id, p.token);
  assert.equal(app.state.entitlements.length, 0);
});
test("JSON ledger persists orders, accounts, sessions and claims after restart", async () => {
  const dir = mkdtempSync(join(tmpdir(), "kb-payment-"));
  try {
    const file = join(dir, "ledger.json");
    const app = new Commerce({ file });
    const { auth, order, i, ent } = await buyer(app);
    const restarted = new Commerce({ file });
    assert.equal((await restarted.read(order.id, i.token)).status, "paid");
    assert.equal(restarted.user(auth.token).id, ent.userId);
    assert.equal(restarted.state.entitlements[0].id, ent.id);
  } finally {
    rmSync(dir, { recursive: true });
  }
});
function xendit(fetcher) {
  return new Commerce({
    mode: "xendit-test",
    key: "xnd_development_fixture",
    webhookToken: "callback-fixture",
    fetcher,
  });
}
function response(data) {
  return { ok: true, json: async () => data };
}
test("live key/mode refused and no simulator in Xendit mode", () => {
  assert.throws(() => new Commerce({ mode: "live" }));
  assert.throws(
    () =>
      new Commerce({ mode: "xendit-test", key: "xnd_production_fixture", webhookToken: "token" }),
  );
  const app = xendit();
  assert.throws(() => app.simulate("id", "token"));
});
test("Xendit adapter sends server amount, IDR, PAY and returns test checkout", async () => {
  let payload;
  const app = xendit(async (url, opts) => {
    assert.equal(url, "https://api.xendit.co/sessions");
    payload = JSON.parse(opts.body);
    return response({
      payment_session_id: "ps-fixture",
      payment_link_url: "https://checkout-staging.xendit.co/sessions/ps-fixture",
    });
  });
  const o = await app.create(input({ amount: 1 }));
  assert.match(payload.customer.reference_id, /^[a-zA-Z0-9]+$/);
  assert.equal(payload.customer.individual_detail.given_names, "Reza Demo");
  assert.equal(payload.amount, 99000);
  assert.equal(payload.currency, "IDR");
  assert.equal(payload.session_type, "PAY");
  assert.equal(payload.mode, "PAYMENT_LINK");
  assert.ok(!payload.success_return_url.includes("token="));
  assert.equal(o.status, "pending");
});
test("failed provider response stays review and retry cannot create second charge", async () => {
  let calls = 0;
  const app = xendit(async () => {
      calls++;
      throw Error("timeout");
    }),
    i = input();
  await assert.rejects(() => app.create(i));
  const o = await app.create(i);
  assert.equal(o.status, "review");
  assert.equal(calls, 1);
});
test("callback token and exact amount/session/currency/payment evidence required", async () => {
  const app = xendit(async () =>
    response({ payment_session_id: "ps-fixture", payment_link_url: "https://dev.xen.to/fixture" }),
  );
  const i = input(),
    o = await app.create(i),
    row = app.state.orders[0];
  await assert.rejects(() => app.webhook("wrong", { data: { reference_id: o.id } }));
  const good = {
    reference_id: o.id,
    payment_session_id: row.sessionId,
    currency: "IDR",
    amount: 99000,
    session_type: "PAY",
    status: "COMPLETED",
    payment_id: "py-fixture",
  };
  for (const bad of [
    { amount: 1 },
    { currency: "PHP" },
    { payment_session_id: "other" },
    { reference_id: "other" },
    { payment_id: null },
  ])
    assert.throws(() => app.applySession(row, { ...good, ...bad }));
  assert.equal(row.status, "pending");
  app.applySession(row, good);
  app.applySession(row, good);
  assert.equal(row.status, "paid");
});
test("webhook re-fetches provider; forged completed body cannot mark unpaid session paid", async () => {
  let id;
  const app = xendit(async (url, opts) =>
    opts.method === "POST"
      ? response({
          payment_session_id: "ps-fixture",
          payment_link_url: "https://dev.xen.to/fixture",
        })
      : response({
          payment_session_id: "ps-fixture",
          reference_id: id,
          currency: "IDR",
          amount: 99000,
          session_type: "PAY",
          status: "ACTIVE",
        }),
  );
  const o = await app.create(input());
  id = o.id;
  await app.webhook("callback-fixture", {
    event: "payment_session.completed",
    data: {
      reference_id: id,
      payment_session_id: "ps-fixture",
      status: "COMPLETED",
      amount: 99000,
    },
  });
  assert.equal(app.state.orders[0].status, "pending");
});
test("cannot assign same provider payment to multiple orders", async () => {
  const app = new Commerce(),
    a = await paid(app),
    b = input(),
    o = await app.create(b);
  const row = app.state.orders.find((x) => x.id === o.id);
  row.sessionId = "mock-" + o.id;
  assert.throws(() =>
    app.applySession(row, {
      reference_id: o.id,
      payment_session_id: row.sessionId,
      currency: "IDR",
      amount: 99000,
      session_type: "PAY",
      status: "COMPLETED",
      payment_id: app.state.orders[0].paymentId,
    }),
  );
});

test("retired templates cannot be sold", async () => {
  const { SLUGS } = await import("../server/commerce.mjs");
  for (const slug of ["elegant", "islamic", "modern", "luxury", "pinvite-islamic-modern", "pinvite-minimal-modern", "pinvite-jewel-tones", "premium-romance", "ivory-botanical", "garden", "pinvite-diani-putih", "warta-dua-hati", "surat-kabar-v16", "paspor-dua-hati", "pinvite-lumen", "pinvite-diani-cinematic", "cinematic-delia"]) assert.equal(SLUGS.includes(slug), false);
  assert.equal(SLUGS.includes("pinvite-minimalis"), true);
  const commerce = new Commerce();
  for (const templateSlug of ["pinvite-islamic-modern", "pinvite-minimal-modern", "pinvite-jewel-tones", "premium-romance", "ivory-botanical", "garden", "pinvite-diani-putih", "warta-dua-hati", "surat-kabar-v16", "paspor-dua-hati", "pinvite-lumen", "pinvite-diani-cinematic", "cinematic-delia"])
    await assert.rejects(() => commerce.create(input({templateSlug})), /Template atau paket tidak valid/);
});

test("new Pinvite templates can be purchased and keep their own layout", async () => {
  const { Application } = await import("../server/domain/application.mjs");
  const commerce = new Commerce();
  const application = new Application({}, commerce);
  for (const name of ["botanical", "cinematic", "heritage", "islamic-luxury"]) {
    const templateSlug = "pinvite-" + name;
    const order = await commerce.create(input({ templateSlug, plan: "guestbook" }));
    assert.equal(order.templateSlug, templateSlug);
    assert.equal(order.amount, PRICES.guestbook);
    const content = {
      templateId: templateSlug,
      elements: [{ type: "template-" + templateSlug, props: { data: {} } }],
    };
    assert.doesNotThrow(() => application.validateContent(content, templateSlug));
    assert.throws(() => application.validateContent({
      ...content,
      elements: [{ type: "template-pinvite-diani-cinematic", props: {} }],
    }, templateSlug), /Desain/);
  }
});

test("removed Warta Dua Hati rejects both purchase plans", async () => {
  const app = new Commerce();
  for (const plan of ["template", "guestbook"])
    await assert.rejects(() => app.create(input({templateSlug:"warta-dua-hati",plan})), /Template atau paket tidak valid/);
});

test("Satu Tim checkout keeps the existing template and guestbook prices", async () => {
  const app = new Commerce();
  assert.equal((await app.create(input({ templateSlug: "satu-tim" }))).amount, 99000);
  assert.equal((await app.create(input({ templateSlug: "satu-tim", plan: "guestbook" }))).amount, 125000);
});
test("paid order directs a returning buyer to login, including before the new order is claimed", async () => {
  const app = new Commerce(), { user, ent } = await buyer(app);
  const { order, i } = await paid(app, { templateSlug: "taman-cerita" });
  const view = await app.read(order.id, i.token);
  assert.equal(view.claimed, false);
  assert.equal(view.requiresLogin, true);
  const count = app.state.users.length;
  assert.throws(() => app.register({ orderId: order.id, token: i.token, email: i.email, name: "Buyer", password: "new-password-123" }), { status: 409 });
  assert.throws(() => app.login({ email: i.email, password: "new-password-123" }), { status: 401 });
  const auth = app.login({ email: i.email, password: "simulation-only-123" });
  const second = app.claim(order.id, i.token, app.user(auth.token));
  assert.equal(second.userId, user.id);
  assert.notEqual(second.invitationId, ent.invitationId);
  assert.equal(app.state.users.length, count);
  assert.equal(app.list(user).entitlements.length, 2);
});
test("reopening a claimed order uses the original account and invitation without duplicate registration", async () => {
  const app = new Commerce(), { user, ent, auth, order, i } = await buyer(app);
  app.logout(auth.token);
  const view = await app.read(order.id, i.token);
  assert.equal(view.claimed, true);
  assert.equal(view.requiresLogin, true);
  const login = app.login({ email: i.email, password: "simulation-only-123" });
  assert.deepEqual(app.claim(order.id, i.token, app.user(login.token)), ent);
  assert.equal(app.state.entitlements.length, 1);
  assert.equal(app.list(user).orders.length, 1);
});
test("a new buyer may register; unclaimed orders detect account creation on another tab", async () => {
  const app = new Commerce(), { order, i } = await paid(app);
  assert.equal((await app.read(order.id, i.token)).requiresLogin, false);
  app.register({ orderId:order.id, token:i.token, email:i.email, name:"Buyer", password:"simulation-only-123" });
  const view = await app.read(order.id, i.token);
  assert.equal(view.claimed, false);
  assert.equal(view.requiresLogin, true);
});
