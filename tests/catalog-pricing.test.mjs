import { test } from "node:test";
import assert from "node:assert/strict";
import { catalogPrices, validCatalogPrices, DEFAULT_PRICES } from "../server/catalog-pricing.mjs";
import { validateLanding } from "../server/domain/landing.mjs";
import { Commerce } from "../server/commerce.mjs";
let seq = 0;
const request = (extra = {}) => ({
  templateSlug: "sela",
  plan: "template",
  email: "buyer@example.test",
  name: "Pembeli",
  token: (++seq).toString(16).padStart(64, "0"),
  ...extra,
});
const entry = (prices = { template: 150000, guestbook: 185000 }) => ({
  slug: "sela",
  name: "Sela",
  category: "Editorial",
  description: "Sela",
  cover: "/sela.svg",
  visible: true,
  featured: true,
  prices,
});
test("price validation rejects negative, decimal, too low, lower bundle, unknown fields and overflow", () => {
  for (const prices of [
    { template: -1, guestbook: 2000 },
    { template: 1000.5, guestbook: 2000 },
    { template: 10000, guestbook: 10000 },
    { template: 1000, guestbook: 100000001 },
    { template: 1000, guestbook: 2000, upgrade: 1 },
  ]) {
    assert.equal(!!validCatalogPrices(prices), false);
    assert.throws(() => validateLanding({ catalog: [entry(prices)] }));
  }
  assert.doesNotThrow(() => validateLanding({ catalog: [entry()] }));
});
test("registered prices resolve per template with legacy aliases and safe backwards compatibility", () => {
  const content = {
    catalog: [entry(), { ...entry({ template: 170000, guestbook: 210000 }), slug: "ayu-dimas" }],
  };
  assert.deepEqual(catalogPrices(content, "sela"), {
    template: 150000,
    guestbook: 185000,
    upgrade: 35000,
  });
  assert.equal(catalogPrices(content, "pinvite-diani").template, 170000);
  assert.deepEqual(catalogPrices({ catalog: [] }, "sela"), DEFAULT_PRICES);
  assert.throws(() => catalogPrices({ catalog: [entry({ template: 1, guestbook: 2 })] }, "sela"));
});
test("orders use server prices, ignore client amount and preserve existing invoice on price change", async () => {
  let content = { catalog: [entry()] };
  const app = new Commerce({ resolvePrices: async (slug) => catalogPrices(content, slug) });
  const input = request({ amount: 1, expectedAmount: 150000 });
  const order = await app.create(input);
  assert.equal(order.amount, 150000);
  content = { catalog: [entry({ template: 200000, guestbook: 245000 })] };
  assert.equal((await app.create(input)).amount, 150000);
  assert.equal((await app.create(request({ plan: "guestbook" }))).amount, 245000);
  await assert.rejects(
    () => app.create(request({ expectedAmount: 99000 })),
    (error) => error.status === 409,
  );
  assert.equal(app.state.orders.length, 2);
});
test("price repository failures create no invoice, and concurrent retries create one intent", async () => {
  const broken = new Commerce({
    resolvePrices: async () => {
      throw Error("unavailable");
    },
  });
  await assert.rejects(() => broken.create(request()), /unavailable/);
  assert.equal(broken.state.orders.length, 0);
  const app = new Commerce({
    resolvePrices: async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      return { template: 155000, guestbook: 185000 };
    },
  });
  const input = request();
  const [a, b] = await Promise.all([app.create(input), app.create(input)]);
  assert.equal(a.id, b.id);
  assert.equal(app.state.orders.length, 1);
});
test("Guestbook upgrade amount follows server package difference and owner entitlement", async () => {
  const app = new Commerce({
    resolvePrices: async (slug) => catalogPrices({ catalog: [entry()] }, slug),
  });
  const user = { id: "owner", name: "Pemilik", email: "owner@example.test" };
  app.state.entitlements.push({
    id: "grant",
    userId: user.id,
    templateSlug: "sela",
    guestbook: false,
  });
  const input = request({ kind: "upgrade", entitlementId: "grant", expectedAmount: 35000 });
  const order = await app.create(input, user);
  assert.equal(order.amount, 35000);
  assert.equal(order.kind, "upgrade");
  await assert.rejects(() =>
    app.create(request({ kind: "upgrade", entitlementId: "grant" }), { ...user, id: "other" }),
  );
});
test("published catalog prices persist and feed fresh commerce orders", async () => {
  const { mkdtemp, rm } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { Application } = await import("../server/domain/application.mjs");
  const { JsonRepository } = await import("../server/data/repository.mjs");
  const dir = await mkdtemp(join(tmpdir(), "kb-price-"));
  try {
    const repo = new JsonRepository(join(dir, "state.json"));
    const commerce = new Commerce();
    const app = new Application(repo, commerce, { adminIds: ["admin"] });
    commerce.resolvePrices = async (slug) => catalogPrices(await app.publicLanding(), slug);
    await app.landing(
      { id: "admin" },
      { catalog: [entry({ template: 175000, guestbook: 215000 })] },
    );
    assert.equal((await commerce.create(request())).amount, 175000);
    const fresh = new Application(new JsonRepository(join(dir, "state.json")), commerce, {
      adminIds: ["admin"],
    });
    assert.equal(catalogPrices(await fresh.publicLanding(), "sela").guestbook, 215000);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
test("sample duplicate defaults to Rp1.000 without changing original prices", () => {
  assert.deepEqual(catalogPrices(null, "mekar-cerita-gratis"), {
    template: 1000,
    guestbook: 2000,
    upgrade: 1000,
  });
  assert.deepEqual(catalogPrices(null, "taman-cerita"), DEFAULT_PRICES);
  assert.equal(!!validCatalogPrices({ template: 0, guestbook: 0 }), true);
  assert.equal(!!validCatalogPrices({ template: 1, guestbook: 1001 }), false);
  assert.doesNotThrow(() =>
    validateLanding({
      catalog: [
        {
          ...entry({ template: 0, guestbook: 0 }),
          slug: "mekar-cerita-gratis",
          sourceSlug: "taman-cerita",
        },
      ],
    }),
  );
});
test("zero-priced order is activated without calling any gateway and remains claimable by its owner", async () => {
  let calls = 0;
  const app = new Commerce({
    mode: "xendit-test",
    key: "xnd_development_local-fixture",
    webhookToken: "fixture",
    fetcher: async () => {
      calls++;
      throw Error("gateway must not be called");
    },
    resolvePrices: async (slug) =>
      catalogPrices(
        { catalog: [{ ...entry({ template: 0, guestbook: 0 }), slug: "mekar-cerita-gratis" }] },
        slug,
      ),
  });
  const input = request({
    templateSlug: "mekar-cerita-gratis",
    plan: "guestbook",
    expectedAmount: 0,
  });
  const order = await app.create(input);
  assert.equal(order.amount, 0);
  assert.equal(order.status, "paid");
  assert.equal(order.mode, "free");
  assert.equal(order.checkoutUrl, null);
  assert.equal(calls, 0);
  await assert.rejects(() => app.read(order.id, "wrong-token"));
  const session = app.register({
    orderId: order.id,
    token: input.token,
    name: "Pembeli Gratis",
    email: input.email,
    password: "local-free-fixture-password",
  });
  const user = app.state.users.find((u) => u.id === session.user.id);
  const grant = app.claim(order.id, input.token, user);
  assert.equal(grant.templateSlug, "mekar-cerita-gratis");
  assert.equal(grant.guestbook, true);
  assert.equal(app.claim(order.id, input.token, user).id, grant.id);
  await assert.rejects(() =>
    app.create(request({ templateSlug: "taman-cerita", expectedAmount: 0 })),
  );
  assert.equal(calls, 0);
});
test("Rp1.000 sample creates a pending Midtrans Sandbox session instead of free activation", async () => {
  let payload, endpoint;
  const app = new Commerce({
    mode: "midtrans-sandbox",
    midtransServerKey: "SB-local-fixture",
    midtransSignatureKey: "local-fixture",
    resolvePrices: async (slug) => catalogPrices(null, slug),
    fetcher: async (url, options) => {
      endpoint = url;
      payload = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ({
          token: "fixture-snap",
          redirect_url: "https://app.sandbox.midtrans.com/snap/v4/redirection/fixture-snap",
        }),
      };
    },
  });
  const order = await app.create(
    request({ templateSlug: "mekar-cerita-gratis", expectedAmount: 1000 }),
  );
  assert.equal(order.amount, 1000);
  assert.equal(order.status, "pending");
  assert.equal(order.mode, "midtrans-sandbox");
  assert.equal(payload.transaction_details.gross_amount, 1000);
  assert.equal(payload.item_details[0].price, 1000);
  assert.equal(endpoint, "https://app.sandbox.midtrans.com/snap/v1/transactions");
  assert.match(order.checkoutUrl, /app\.sandbox\.midtrans\.com/);
});
