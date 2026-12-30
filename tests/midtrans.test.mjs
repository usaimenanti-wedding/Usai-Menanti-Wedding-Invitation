import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { Commerce } from "../server/commerce.mjs";
const serverKey = "SB-Mid-server-test-fixture",
  signatureKey = "signature-test-fixture";
const input = (extra = {}) => ({
  templateSlug: "pinvite-minimalis",
  plan: "template",
  name: "Nisa",
  email: "nisa@example.test",
  token: randomBytes(32).toString("hex"),
  ...extra,
});
const response = (data, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => data,
});
const snap = {
  token: "sandbox-token",
  redirect_url: "https://app.sandbox.midtrans.com/snap/v4/redirection/sandbox-token",
};
function fixture() {
  let current = null,
    calls = [];
  const app = new Commerce({
    mode: "midtrans-sandbox",
    midtransServerKey: serverKey,
    midtransSignatureKey: signatureKey,
    fetcher: async (url, opts) => {
      calls.push({ url, opts });
      return opts.method === "POST"
        ? response(snap)
        : current
          ? response(current)
          : response({ status_code: "404" }, 404);
    },
  });
  return {
    app,
    calls,
    set status(value) {
      current = value;
    },
  };
}
function signed(order, extra = {}, secret = signatureKey) {
  const body = {
    order_id: order.id,
    status_code: "200",
    gross_amount: String(order.amount) + ".00",
    transaction_status: "settlement",
    ...extra,
  };
  body.signature_key = createHash("sha512")
    .update(body.order_id + body.status_code + body.gross_amount + secret)
    .digest("hex");
  return body;
}
const status = (order, extra = {}) => ({
  order_id: order.id,
  gross_amount: order.amount + ".00",
  currency: "IDR",
  transaction_id: "transaction-" + order.id,
  status_code: "200",
  transaction_status: "settlement",
  ...extra,
});
test("Midtrans sandbox requires sandbox credentials and separate signature secret", () => {
  for (const options of [
    {},
    { midtransServerKey: "Mid-server-production", midtransSignatureKey: signatureKey },
    { midtransServerKey: serverKey },
  ])
    assert.throws(() => new Commerce({ mode: "midtrans-sandbox", ...options }));
  assert.throws(
    () =>
      new Commerce({
        mode: "midtrans-live",
        midtransServerKey: serverKey,
        midtransSignatureKey: signatureKey,
      }),
  );
});
test("Snap redirect uses backend amount and sandbox-only URLs; creation is idempotent", async () => {
  const f = fixture(),
    i = input({ amount: 1 }),
    order = await f.app.create(i);
  assert.equal(order.amount, 99000);
  assert.equal(order.mode, "midtrans-sandbox");
  const request = f.calls[0],
    payload = JSON.parse(request.opts.body);
  assert.equal(request.url, "https://app.sandbox.midtrans.com/snap/v1/transactions");
  assert.equal(payload.transaction_details.gross_amount, 99000);
  assert.equal(payload.item_details[0].price, 99000);
  assert.equal(payload.customer_details.email, i.email);
  assert.equal(payload.expiry.duration, 30);
  assert.ok(!payload.callbacks.finish.includes("token="));
  assert.equal(
    request.opts.headers.Authorization,
    "Basic " + Buffer.from(serverKey + ":").toString("base64"),
  );
  assert.equal((await f.app.create(i)).id, order.id);
  assert.equal(f.calls.length, 1);
  assert.ok(!JSON.stringify(order).includes(serverKey));
  assert.throws(() => f.app.simulate(order.id, i.token));
});
test("Snap with no selected payment method (404) stays pending, not failed", async () => {
  const f = fixture(),
    i = input(),
    order = await f.app.create(i);
  assert.equal((await f.app.read(order.id, i.token)).status, "pending");
});
test("forged callback and a signature using the API key cannot settle an order", async () => {
  const f = fixture(),
    i = input(),
    order = await f.app.create(i);
  f.status = status(order);
  await assert.rejects(() => f.app.midtransWebhook({ ...signed(order), signature_key: "bad" }));
  await assert.rejects(() => f.app.midtransWebhook(signed(order, {}, serverKey)));
  await assert.rejects(() => f.app.midtransWebhook(signed(order, { gross_amount: "1.00" })));
  assert.equal(f.app.state.orders[0].status, "pending");
  assert.equal(f.calls.length, 1);
});
test("signed callback rechecks status API, grants no purchase for pending or fraud challenge", async () => {
  const f = fixture(),
    i = input(),
    order = await f.app.create(i);
  for (const extra of [
    { transaction_status: "pending", status_code: "201" },
    { transaction_status: "capture", fraud_status: "challenge" },
    { transaction_status: "settlement", fraud_status: "deny" },
  ]) {
    f.status = status(order, extra);
    await f.app.midtransWebhook(signed(order));
    assert.equal(f.app.state.orders[0].status, "pending");
  }
  assert.equal(f.app.state.entitlements.length, 0);
  assert.throws(() =>
    f.app.register({
      orderId: order.id,
      token: i.token,
      name: i.name,
      email: i.email,
      password: "testing-only-123",
    }),
  );
});
test("settlement and card capture accept settle once; repeated and stale callbacks do not downgrade paid", async () => {
  const f = fixture(),
    i = input(),
    order = await f.app.create(i);
  f.status = status(order);
  await f.app.midtransWebhook(signed(order));
  await f.app.midtransWebhook(signed(order));
  assert.equal(f.app.state.orders[0].status, "paid");
  const auth = f.app.register({
      orderId: order.id,
      token: i.token,
      name: i.name,
      email: i.email,
      password: "testing-only-123",
    }),
    user = f.app.user(auth.token);
  const ent = f.app.claim(order.id, i.token, user);
  assert.equal(f.app.claim(order.id, i.token, user).id, ent.id);
  assert.equal(f.app.state.entitlements.length, 1);
  f.status = status(order, { transaction_status: "pending", status_code: "201" });
  await f.app.midtransWebhook(signed(order));
  assert.equal(f.app.state.orders[0].status, "paid");
  const second = await f.app.create(input({ email: i.email }));
  f.status = status(second, { transaction_status: "capture", fraud_status: "accept" });
  await f.app.midtransWebhook(signed(second));
  assert.equal(f.app.state.orders[1].status, "paid");
});
test("status amount, currency and order mismatch rejected even after valid signature", async () => {
  const f = fixture(),
    i = input(),
    order = await f.app.create(i);
  for (const extra of [
    { gross_amount: "1.00" },
    { gross_amount: "9.9e4" },
    { currency: "USD" },
    { order_id: "other" },
    { transaction_id: "" },
  ]) {
    f.status = status(order, extra);
    await assert.rejects(() => f.app.midtransWebhook(signed(order)));
    assert.equal(f.app.state.orders[0].status, "pending");
  }
});
test("expiry/cancel/denial synchronize and upgrade only unlocks after verified settlement", async () => {
  for (const [transaction_status, expected] of [
    ["expire", "expired"],
    ["cancel", "canceled"],
    ["deny", "canceled"],
  ]) {
    const f = fixture(),
      i = input(),
      order = await f.app.create(i);
    f.status = status(order, { transaction_status });
    assert.equal((await f.app.read(order.id, i.token)).status, expected);
  }
  const f = fixture(),
    i = input(),
    order = await f.app.create(i);
  f.status = status(order);
  await f.app.midtransWebhook(signed(order));
  const auth = f.app.register({
      orderId: order.id,
      token: i.token,
      name: i.name,
      email: i.email,
      password: "testing-only-123",
    }),
    user = f.app.user(auth.token),
    ent = f.app.claim(order.id, i.token, user);
  const upgradeInput = input({ kind: "upgrade", entitlementId: ent.id }),
    upgrade = await f.app.create(upgradeInput, user);
  assert.equal(upgrade.amount, 26000);
  assert.equal(ent.guestbook, false);
  f.status = status(upgrade);
  await f.app.midtransWebhook(signed(upgrade));
  assert.equal(f.app.state.entitlements.find((e) => e.id === ent.id).guestbook, true);
  assert.equal(f.app.state.entitlements.length, 1);
});
test("unsafe checkout URL and timeout leave a review order without duplicate create requests", async () => {
  for (const bad of [
    { token: "sandbox", redirect_url: "https://app.midtrans.com/production" },
    { token: "sandbox", redirect_url: "javascript:alert(1)" },
    {},
  ]) {
    let calls = 0;
    const app = new Commerce({
        mode: "midtrans-sandbox",
        midtransServerKey: serverKey,
        midtransSignatureKey: signatureKey,
        fetcher: async () => {
          calls++;
          return response(bad);
        },
      }),
      i = input();
    await assert.rejects(() => app.create(i));
    assert.equal((await app.create(i)).status, "review");
    assert.equal(calls, 1);
  }
  const app = new Commerce({
      mode: "midtrans-sandbox",
      midtransServerKey: serverKey,
      midtransSignatureKey: signatureKey,
      fetcher: async () => {
        throw Error("timeout");
      },
    }),
    i = input();
  await assert.rejects(() => app.create(i));
  assert.equal((await app.create(i)).status, "review");
});
test("old mock orders retain provider identity when Midtrans is configured", async () => {
  const mock = new Commerce(),
    i = input(),
    order = await mock.create(i),
    f = fixture();
  f.app.state = mock.state;
  const reopened = await f.app.read(order.id, i.token);
  assert.equal(reopened.mode, "mock");
  assert.equal(f.calls.length, 0);
});

test("server-bound BI-SNAP reference can reconcile when provider returns reference as order ID", async () => {
  const f = fixture(),
    i = input(),
    order = await f.app.create(i);
  const stored = f.app.state.orders[0];
  stored.midtransTransactionId = "A1-provider-reference";
  f.status = status(order, {
    order_id: stored.midtransTransactionId,
    transaction_id: stored.midtransTransactionId,
  });
  assert.equal((await f.app.read(order.id, i.token)).status, "paid");
  assert.ok(f.calls.at(-1).url.endsWith("/A1-provider-reference/status"));
});
test("unbound webhook reference cannot substitute another transaction with the same amount", async () => {
  const f = fixture(),
    i = input(),
    order = await f.app.create(i);
  const reference = "A1-unrelated-reference";
  f.status = status(order, { order_id: reference, transaction_id: reference });
  await assert.rejects(() => f.app.midtransWebhook(signed(order, { transaction_id: reference })));
  assert.equal(f.app.state.orders[0].status, "pending");
  assert.equal(f.app.state.orders[0].midtransTransactionId, undefined);
});
test("bound reference still rejects mismatched transaction identity or amount", async () => {
  const f = fixture(),
    i = input(),
    order = await f.app.create(i);
  f.app.state.orders[0].midtransTransactionId = "A1-provider-reference";
  for (const extra of [
    { transaction_id: "other" },
    { gross_amount: "1000.00" },
    { order_id: "other" },
  ]) {
    f.status = status(order, {
      order_id: "A1-provider-reference",
      transaction_id: "A1-provider-reference",
      ...extra,
    });
    await assert.rejects(() => f.app.read(order.id, i.token));
    assert.equal(f.app.state.orders[0].status, "pending");
  }
});
