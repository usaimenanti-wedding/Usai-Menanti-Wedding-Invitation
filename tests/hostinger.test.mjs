import { test } from "node:test";
import assert from "node:assert/strict";
import {
  HostingerLoginLimiter,
  hostingerClientIp,
  createHostingerHandler,
} from "../server/hostinger.mjs";
class Repository {
  constructor() {
    this.value = {
      revision: 0,
      data: {
        commerce: { revision: 7, data: { orders: [], users: [], sessions: [], entitlements: [] } },
        invitations: [],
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
const env = {
  DATA_REPOSITORY: "supabase",
  COMMERCE_REPOSITORY: "supabase",
  COMMERCE_ORIGIN: "https://wedding.example.test",
  PAYMENT_MODE: "midtrans-sandbox",
  TRUST_HOSTINGER_PROXY: "true",
  RECONCILE_TOKEN: "a".repeat(64),
};
function runtime() {
  return {
    env,
    media: {},
    commerce: {
      origin: env.COMMERCE_ORIGIN,
      mode: "midtrans-sandbox",
      allowedReturnOrigins: new Set([env.COMMERCE_ORIGIN]),
      state: { orders: [], entitlements: [] },
      user: () => undefined,
      flush: async () => {},
    },
    application: {},
  };
}
test("Hostinger credential limits survive handler recreation without changing ledger revision", async () => {
  const repository = new Repository(),
    context = { path: "/auth/login", method: "POST", ip: "203.0.113.7" };
  for (let i = 0; i < 15; i++) await new HostingerLoginLimiter(repository).consume(context);
  await assert.rejects(
    () => new HostingerLoginLimiter(repository).consume(context),
    (e) => e.status === 429,
  );
  assert.equal(repository.value.data.commerce.revision, 7);
  await new HostingerLoginLimiter(repository).consume({
    ...context,
    path: "/auth/me",
    method: "GET",
  });
});
test("Hostinger only trusts the validated final forwarded address when explicitly enabled", () => {
  const request = new Request("https://wedding.example.test", {
    headers: { "x-forwarded-for": "198.51.100.1, 203.0.113.7" },
  });
  assert.equal(hostingerClientIp(request, env), "203.0.113.7");
  assert.equal(hostingerClientIp(request, {}), "unknown");
  assert.equal(
    hostingerClientIp(new Request(request, { headers: { "x-forwarded-for": ":::" } }), env),
    "unknown",
  );
});
test("Hostinger serializes API work and uses the shared Fetch boundary", async () => {
  let concurrent = 0,
    max = 0;
  const handler = createHostingerHandler(env, {
    repository: new Repository(),
    runtimeFactory: async () => {
      concurrent++;
      max = Math.max(max, concurrent);
      await new Promise((r) => setTimeout(r, 2));
      concurrent--;
      return runtime();
    },
  });
  const result = await Promise.all(
    Array.from({ length: 4 }, () =>
      handler(new Request(env.COMMERCE_ORIGIN + "/api/commerce/config")),
    ),
  );
  assert.ok(result.every((r) => r.status === 200));
  assert.equal(max, 1);
  assert.deepEqual(await result[0].json(), { mode: "midtrans-sandbox" });
});
test("scheduled Hostinger reconciliation requires a secret header before loading the runtime", async () => {
  let calls = 0;
  const handler = createHostingerHandler(env, {
    repository: new Repository(),
    runtimeFactory: async () => {
      calls++;
      return runtime();
    },
  });
  const url = env.COMMERCE_ORIGIN + "/api/commerce/internal/reconcile";
  assert.equal((await handler(new Request(url, { method: "POST" }))).status, 403);
  assert.equal(calls, 0);
  assert.equal((await handler(new Request(url + "?token=" + env.RECONCILE_TOKEN))).status, 403);
  assert.equal(calls, 0);
  const result = await handler(
    new Request(url, { method: "POST", headers: { "x-reconcile-token": env.RECONCILE_TOKEN } }),
  );
  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), { checked: 0, paid: 0 });
  assert.equal(calls, 1);
});
