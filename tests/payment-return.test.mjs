import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { Commerce } from "../server/commerce.mjs";
function receiptModule() {
  const mod = { exports: {} };
  const js = ts.transpileModule(readFileSync("src/lib/commerce/order-receipt.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  new Function("module", "exports", js)(mod, mod.exports);
  return mod.exports;
}
const storage = () => {
  const values = new Map();
  return {
    getItem: (k) => values.get(k) ?? null,
    setItem: (k, v) => values.set(k, v),
    removeItem: (k) => values.delete(k),
  };
};
const token = "a".repeat(64);
test("receipt survives a gateway return in a new tab on the same origin", () => {
  const before = receiptModule(),
    shared = storage(),
    firstTab = storage();
  before.rememberOrderReceipt("order-a", token, firstTab, shared, 100);
  const after = receiptModule(),
    newTab = storage();
  assert.equal(after.recoverOrderReceipt("order-a", newTab, shared, 200), token);
  assert.equal(newTab.getItem("kb_order_order-a"), token);
  assert.equal(after.recoverOrderReceipt("different-order", newTab, shared, 200), "");
});
test("old session receipts migrate, expired or malformed persistent receipts do not grant access", () => {
  const receipt = receiptModule(),
    session = storage(),
    persistent = storage();
  session.setItem("kb_order_old", token);
  assert.equal(receipt.recoverOrderReceipt("old", session, persistent, 100), token);
  assert.ok(persistent.getItem("kb_order_receipt_old"));
  const fresh = receiptModule();
  assert.equal(fresh.recoverOrderReceipt("old", storage(), persistent, 100 + 86400001), "");
  persistent.setItem("kb_order_receipt_broken", '{"token":"bad","expires":999999}');
  assert.equal(fresh.recoverOrderReceipt("broken", storage(), persistent, 100), "");
});
test("blocked storage does not crash a successful order flow", () => {
  const receipt = receiptModule(),
    blocked = {
      getItem() {
        throw Error("blocked");
      },
      setItem() {
        throw Error("blocked");
      },
      removeItem() {
        throw Error("blocked");
      },
    };
  assert.doesNotThrow(() => receipt.rememberOrderReceipt("memory", token, blocked, blocked, 100));
  assert.equal(receipt.recoverOrderReceipt("memory", blocked, blocked, 101), token);
});
test("callback uses the validated checkout origin; client redirect overrides are ignored", async () => {
  let payload;
  const app = new Commerce({
    origin: "http://10.33.35.215:8080",
    mode: "midtrans-sandbox",
    midtransServerKey: "SB-test-fixture",
    midtransSignatureKey: "fixture",
    fetcher: async (url, options) => {
      payload = JSON.parse(options.body);
      return {
        ok: true,
        json: async () => ({
          token: "snap",
          redirect_url: "https://app.sandbox.midtrans.com/snap/v4/redirection/snap",
        }),
      };
    },
  });
  app.allowedReturnOrigins.add("http://localhost:8080");
  const input = {
    templateSlug: "sela",
    plan: "template",
    name: "Pembeli",
    email: "test@example.test",
    token,
    returnOrigin: "https://untrusted.example",
  };
  const order = await app.create(input, undefined, { origin: "http://localhost:8080" });
  assert.equal(payload.callbacks.finish, `http://localhost:8080/checkout/${order.id}`);
  assert.ok(!payload.callbacks.finish.includes(token));
  assert.equal(order.status, "pending");
  await assert.rejects(
    () =>
      app.create({ ...input, token: "b".repeat(64) }, undefined, {
        origin: "https://untrusted.example",
      }),
    (e) => e.status === 403,
  );
  assert.equal(app.state.orders.length, 1);
});
