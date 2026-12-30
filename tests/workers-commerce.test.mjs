import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes, randomUUID, generateKeyPairSync, createHash, sign } from "node:crypto";
import { emptyState } from "../server/data/repository.mjs";
import {
  CommerceRepository,
  attachCommerceRepository,
} from "../server/data/commerce-repository.mjs";
import { Commerce } from "../server/commerce.mjs";
import { createRuntime } from "../server/runtime.mjs";
import { createApiHandler } from "../server/http-handler.mjs";
import { createRateLimiter } from "../server/rate-limit.mjs";
import { DurableRateLimiter } from "../workers/rate-limit.mjs";
import { CommerceCoordinator } from "../workers/coordinator.mjs";
import { handleBiNotification, verifyBiNotification } from "../server/midtrans-bi.mjs";
import { reconcilePending } from "../server/reconcile.mjs";
class Repository {
  constructor() {
    this.value = {
      revision: 0,
      data: {
        ...emptyState(),
        commerce: { revision: 0, data: { orders: [], users: [], sessions: [], entitlements: [] } },
      },
    };
  }
  async load() {
    return structuredClone(this.value);
  }
  async commit(revision, data) {
    if (revision !== this.value.revision) throw Object.assign(Error("conflict"), { status: 409 });
    this.value = { revision: revision + 1, data: structuredClone(data) };
  }
}
class Storage {
  constructor() {
    this.values = new Map();
    this.alarm = null;
  }
  async get(key) {
    return structuredClone(this.values.get(key));
  }
  async put(key, value) {
    this.values.set(key, structuredClone(value));
  }
  async list({ prefix }) {
    return new Map([...this.values].filter(([key]) => key.startsWith(prefix)));
  }
  async delete(keys) {
    for (const key of Array.isArray(keys) ? keys : [keys]) this.values.delete(key);
  }
  async getAlarm() {
    return this.alarm;
  }
  async setAlarm(value) {
    this.alarm = value;
  }
}
const origin = "https://wedding.example.test";
const env = {
  DATA_REPOSITORY: "supabase",
  COMMERCE_REPOSITORY: "supabase",
  COMMERCE_ORIGIN: origin,
  PAYMENT_MODE: "mock",
};
const input = () => ({
  templateSlug: "pinvite-minimalis",
  plan: "template",
  name: "Nisa",
  email: "nisa@example.test",
  token: randomBytes(32).toString("hex"),
});
const runtime = (repository) => createRuntime(env, { repository });
const request = (path, body, headers = {}) =>
  new Request(origin + path, {
    method: body === undefined ? "GET" : "POST",
    headers: { origin, ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
const appDocument = (id) => ({
  id,
  templateId: "pinvite-minimalis",
  title: "Nisa & Rafi",
  slug: "nisa-rafi",
  elements: [
    {
      id: "template",
      type: "template-pinvite-minimalis",
      props: { data: { groom: "Rafi", bride: "Nisa" } },
    },
  ],
});

test("Supabase ledger keeps sessions, passwords and claims across fresh runtime instances", async () => {
  const repo = new Repository();
  let r = await runtime(repo),
    payload = input();
  const order = await r.commerce.create(payload);
  r.commerce.simulate(order.id, payload.token);
  await r.commerce.flush();
  const handler = createApiHandler(r, createRateLimiter());
  const registered = await handler(
    request("/api/commerce/auth/register", {
      orderId: order.id,
      token: payload.token,
      name: "Nisa",
      email: payload.email,
      password: "testing-password-123",
    }),
  );
  assert.equal(registered.status, 200);
  const cookie = registered.headers.get("set-cookie").split(";")[0];
  assert.match(registered.headers.get("set-cookie"), /HttpOnly; SameSite=Lax/);
  assert.match(registered.headers.get("set-cookie"), /; Secure/);
  r = await runtime(repo);
  const me = await createApiHandler(
    r,
    createRateLimiter(),
  )(request("/api/commerce/auth/me", undefined, { cookie }));
  const user = (await me.json()).user;
  assert.equal(user.email, payload.email);
  assert.equal(user.passwordHash, undefined);
  const claim = r.commerce.claim(order.id, payload.token, user);
  await r.commerce.flush();
  r = await runtime(repo);
  assert.equal(
    r.commerce.list(r.commerce.user(cookie.slice("kb_commerce=".length))).entitlements[0].id,
    claim.id,
  );
  const login = await createApiHandler(
    r,
    createRateLimiter(),
  )(
    request("/api/commerce/auth/login", { email: payload.email, password: "testing-password-123" }),
  );
  assert.equal(login.status, 200);
  const logout = await createApiHandler(
    r,
    createRateLimiter(),
  )(request("/api/commerce/auth/logout", {}, { cookie }));
  assert.equal(logout.status, 200);
  r = await runtime(repo);
  assert.equal(r.commerce.user(cookie.slice("kb_commerce=".length)), undefined);
});
test("ledger merges application edits but rejects a competing commerce writer", async () => {
  const repo = new Repository(),
    store = new CommerceRepository(repo),
    a = await store.load(),
    b = await store.load();
  const appEdit = await repo.load();
  appEdit.data.landing = { heroTitleLine1: "Hello" };
  await repo.commit(appEdit.revision, appEdit.data);
  a.data.orders.push({ id: "intent" });
  await store.commit(a.revision, a.data);
  assert.equal((await repo.load()).data.landing.heroTitleLine1, "Hello");
  b.data.users.push({ id: "stale" });
  await assert.rejects(
    () => store.commit(b.revision, b.data),
    (e) => e.status === 409,
  );
  assert.equal((await store.load()).data.orders.length, 1);
  assert.equal((await store.load()).data.users.length, 0);
});
test("failed persistence never creates a gateway payment or issues an auth cookie", async () => {
  let calls = 0;
  const commerce = new Commerce({
    mode: "midtrans-sandbox",
    midtransServerKey: "SB-test",
    midtransSignatureKey: "test",
    fetcher: async () => {
      calls++;
      throw Error("must not call");
    },
  });
  await attachCommerceRepository(commerce, {
    load: async () => ({
      revision: 0,
      data: { orders: [], users: [], sessions: [], entitlements: [] },
    }),
    commit: async () => {
      throw Object.assign(Error("offline"), { status: 503 });
    },
  });
  await assert.rejects(() => commerce.create(input()));
  assert.equal(calls, 0);
  const repo = new Repository(),
    r = await runtime(repo),
    p = input(),
    order = await r.commerce.create(p);
  r.commerce.simulate(order.id, p.token);
  await r.commerce.flush();
  repo.commit = async () => {
    throw Error("offline");
  };
  const response = await createApiHandler(
    r,
    createRateLimiter(),
  )(
    request("/api/commerce/auth/register", {
      orderId: order.id,
      token: p.token,
      name: "Nisa",
      email: p.email,
      password: "testing-password-123",
    }),
  );
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("set-cookie"), null);
});
test("Fetch boundary rejects CSRF, oversized/invalid payloads and never exposes ledger", async () => {
  const r = await runtime(new Repository()),
    handler = createApiHandler(r, createRateLimiter());
  assert.equal(
    (
      await handler(
        new Request(origin + "/api/commerce/orders", {
          method: "POST",
          headers: { origin: "https://foreign.example" },
          body: "{}",
        }),
      )
    ).status,
    403,
  );
  assert.equal(
    (
      await handler(
        new Request(origin + "/api/commerce/orders", {
          method: "POST",
          headers: { origin },
          body: "{",
        }),
      )
    ).status,
    400,
  );
  assert.equal(
    (
      await handler(
        new Request(origin + "/api/commerce/orders", {
          method: "POST",
          headers: { origin },
          body: "x".repeat(33000),
        }),
      )
    ).status,
    413,
  );
  assert.equal((await handler(request("/api/commerce/purchases"))).status, 401);
  const result = await handler(request("/api/commerce/config"));
  assert.deepEqual(await result.json(), { mode: "mock" });
  assert.equal(result.headers.get("cache-control"), "no-store");
});
test("durable credential counters survive recreation and do not log out ordinary sessions", async () => {
  const storage = new Storage();
  let now = 100000;
  for (let i = 0; i < 15; i++)
    await new DurableRateLimiter(storage, { now: () => now }).consume({
      path: "/auth/login",
      method: "POST",
      ip: "203.0.113.1",
    });
  await assert.rejects(
    () =>
      new DurableRateLimiter(storage, { now: () => now }).consume({
        path: "/auth/login",
        method: "POST",
        ip: "203.0.113.1",
      }),
    (e) => e.status === 429 && e.retryAfter === 60,
  );
  await new DurableRateLimiter(storage, { now: () => now }).consume({
    path: "/auth/me",
    method: "GET",
    ip: "203.0.113.1",
    userId: "buyer",
  });
  now += 61000;
  await new DurableRateLimiter(storage, { now: () => now }).cleanup();
  assert.equal(storage.values.size, 0);
});
test("Durable Object serializes concurrent retries before external payment creation", async () => {
  const repo = new Repository(),
    state = { storage: new Storage() };
  let active = 0,
    max = 0;
  const coordinator = new CommerceCoordinator(state, env);
  coordinator.runtimeFactory = async () => {
    active++;
    max = Math.max(max, active);
    await new Promise((r) => setTimeout(r, 2));
    const value = await runtime(repo);
    active--;
    return value;
  };
  const p = input();
  const responses = await Promise.all(
    Array.from({ length: 5 }, () =>
      coordinator.fetch(request("/api/commerce/orders", p, { "cf-connecting-ip": "203.0.113.1" })),
    ),
  );
  assert.ok(responses.every((r) => r.status === 200));
  assert.equal(max, 1);
  assert.equal((await new CommerceRepository(repo).load()).data.orders.length, 1);
});
const pair = generateKeyPairSync("rsa", { modulusLength: 2048 });
const biEnv = {
  ...env,
  PAYMENT_MODE: "midtrans-sandbox",
  MIDTRANS_SERVER_KEY: "SB-test",
  MIDTRANS_SIGNATURE_SECRET_KEY: "legacy-secret",
  MIDTRANS_BI_PUBLIC_KEY: pair.publicKey.export({ type: "spki", format: "pem" }),
  MIDTRANS_BI_PARTNER_ID: "merchant-partner",
  MIDTRANS_MERCHANT_ID: "merchant-id",
};
const path = "/v1.0/transfer-va/payment";
function signedRequest(body, externalId = "123456789", timestamp = new Date().toISOString()) {
  const digest = createHash("sha256").update(JSON.stringify(body)).digest("hex");
  const signature = sign(
    "RSA-SHA256",
    Buffer.from(`POST:${path}:${digest}:${timestamp}`),
    pair.privateKey,
  ).toString("base64");
  return request(path, body, {
    "x-timestamp": timestamp,
    "x-signature": signature,
    "x-partner-id": biEnv.MIDTRANS_BI_PARTNER_ID,
    "x-external-id": externalId,
  });
}
async function biFixture() {
  const repo = new Repository();
  let provider = null;
  const r = await createRuntime(biEnv, {
    repository: repo,
    fetcher: async (_url, options) => ({
      ok: true,
      status: 200,
      json: async () =>
        options.method === "POST"
          ? {
              token: "snap-token",
              redirect_url: "https://app.sandbox.midtrans.com/snap/v4/redirection/snap-token",
            }
          : provider || { status_code: "404" },
    }),
  });
  const p = input(),
    order = await r.commerce.create(p);
  await r.commerce.flush();
  const body = {
    partnerServiceId: "123",
    customerNo: "456",
    virtualAccountNo: "123456",
    trxId: "A1-provider-reference",
    paymentRequestId: "A1-provider-reference",
    paidAmount: { value: order.amount + ".00", currency: "IDR" },
    additionalInfo: {
      merchantId: "merchant-id",
      customField: { 1: order.id },
      paymentFlagStatus: "00",
    },
  };
  return {
    r,
    repo,
    p,
    order,
    body,
    setProvider: (extra) => {
      provider = {
        status_code: "200",
        transaction_status: "settlement",
        order_id: body.trxId,
        transaction_id: body.trxId,
        currency: "IDR",
        gross_amount: order.amount + ".00",
        ...extra,
      };
    },
  };
}
test("verified BI-SNAP body binds provider reference automatically; repeated notifications remain idempotent", async () => {
  const f = await biFixture();
  f.setProvider();
  const response = await createApiHandler(f.r, createRateLimiter())(signedRequest(f.body));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).responseCode, "2002500");
  assert.equal(f.r.commerce.state.orders[0].status, "paid");
  assert.equal(f.r.commerce.state.orders[0].midtransTransactionId, f.body.trxId);
  await handleBiNotification(signedRequest(f.body), f.body, f.r);
  assert.equal(f.r.commerce.state.webhookEvents.length, 1);
  const fresh = await createRuntime(biEnv, { repository: f.repo });
  assert.equal(fresh.commerce.state.orders[0].status, "paid");
});
test("tampering, wrong partner, stale timestamp, mismatched amount or unavailable status never settle", async () => {
  const f = await biFixture();
  f.setProvider();
  const original = signedRequest(f.body);
  const changed = { ...f.body, trxId: "A1-other" };
  await assert.rejects(() =>
    handleBiNotification(new Request(original, { body: JSON.stringify(changed) }), changed, f.r),
  );
  const wrong = new Headers(original.headers);
  wrong.set("x-partner-id", "other");
  assert.throws(() => verifyBiNotification({ headers: wrong, path, body: f.body }, biEnv));
  assert.throws(() =>
    verifyBiNotification(
      {
        headers: signedRequest(f.body, "5", new Date(Date.now() - 600000).toISOString()).headers,
        path,
        body: f.body,
      },
      biEnv,
    ),
  );
  await assert.rejects(() =>
    handleBiNotification(
      signedRequest({ ...f.body, paidAmount: { value: "1.00", currency: "IDR" } }),
      { ...f.body, paidAmount: { value: "1.00", currency: "IDR" } },
      f.r,
    ),
  );
  f.setProvider({ gross_amount: "1.00" });
  await assert.rejects(() => handleBiNotification(signedRequest(f.body), f.body, f.r));
  assert.equal(f.r.commerce.state.orders[0].status, "pending");
});
test("upgrade callback activates the project and public snapshot without browser return", async () => {
  const f = await biFixture();
  f.setProvider();
  await createApiHandler(f.r, createRateLimiter())(signedRequest(f.body));
  const auth = f.r.commerce.register({
      orderId: f.order.id,
      token: f.p.token,
      name: "Nisa",
      email: f.p.email,
      password: "testing-password-123",
    }),
    user = f.r.commerce.user(auth.token);
  const grant = f.r.commerce.claim(f.order.id, f.p.token, user);
  await f.r.commerce.flush();
  await f.r.application.provision(user, grant.invitationId, appDocument(grant.invitationId));
  await f.r.application.publish(user, grant.invitationId);
  const upgrade = await f.r.commerce.create(
    { kind: "upgrade", entitlementId: grant.id, token: randomBytes(32).toString("hex") },
    user,
  );
  await f.r.commerce.flush();
  const body = {
    ...f.body,
    trxId: "A1-upgrade-reference",
    paymentRequestId: "A1-upgrade-reference",
    paidAmount: { value: upgrade.amount + ".00", currency: "IDR" },
    additionalInfo: { ...f.body.additionalInfo, customField: { 1: upgrade.id } },
  };
  f.setProvider({
    order_id: body.trxId,
    transaction_id: body.trxId,
    gross_amount: upgrade.amount + ".00",
  });
  const response = await createApiHandler(
    f.r,
    createRateLimiter(),
  )(signedRequest(body, "987654321"));
  assert.equal(response.status, 200);
  const db = (await f.repo.load()).data;
  assert.equal(db.commerce.data.entitlements[0].guestbook, true);
  assert.equal(db.invitations[0].settings.guestbookEnabled, true);
  assert.equal(db.snapshots[db.invitations[0].slug].settings.guestbookEnabled, true);
});
test("scheduled reconciliation is bounded, persisted, and backs off a transaction with no status", async () => {
  const f = await biFixture();
  const result = await reconcilePending(f.r, { limit: 1 });
  assert.equal(result.checked, 1);
  assert.equal((await reconcilePending(f.r)).checked, 0);
  assert.ok(f.r.commerce.state.orders[0].nextCheckAt > Date.now());
  assert.equal((await new CommerceRepository(f.repo).load()).data.orders[0].checkAttempts, 1);
});

test("Workers rejects file storage, insecure origins and local mock mode", async () => {
  const repository = new Repository();
  for (const override of [
    { COMMERCE_REPOSITORY: "file" },
    { DATA_REPOSITORY: "json" },
    { COMMERCE_ORIGIN: "http://localhost:8080" },
    { COMMERCE_ORIGIN: origin + "/path" },
    { PAYMENT_MODE: "mock" },
  ]) {
    await assert.rejects(
      () => createRuntime({ ...biEnv, ...override }, { repository, forceSupabase: true }),
      (e) => e.status === 503,
    );
  }
});

test("network adapters invoke injected fetch without an instance receiver (Workers compatibility)", async () => {
  const { SupabaseRepository } = await import("../server/data/repository.mjs");
  let calls = 0;
  function strictFetch(url, options) {
    assert.equal(this, undefined);
    calls++;
    return Promise.resolve({
      ok: true,
      status: 200,
      json: async () =>
        url.includes("/rest/v1/")
          ? []
          : options.method === "POST"
            ? {
                token: "snap",
                redirect_url: "https://app.sandbox.midtrans.com/snap/v4/redirection/snap",
              }
            : { status_code: "404" },
    });
  }
  const repository = new SupabaseRepository({
    url: "https://example.supabase.co",
    key: "sb_secret_test",
    fetcher: strictFetch,
  });
  assert.deepEqual(await repository.request("kb_private_state"), []);
  const commerce = new Commerce({
    mode: "midtrans-sandbox",
    midtransServerKey: "SB-test",
    midtransSignatureKey: "secret",
    fetcher: strictFetch,
  });
  const p = input(),
    order = await commerce.create(p);
  assert.equal((await commerce.read(order.id, p.token)).status, "pending");
  assert.equal(calls, 3);
});
