import { test } from "node:test";
import assert from "node:assert/strict";
import { loginSupabaseAdmin } from "../server/admin-auth.mjs";
import { Commerce } from "../server/commerce.mjs";
const make = (overrides = {}) => ({
  url: "https://project.example.test",
  key: "sb_secret_fixture",
  adminIds: new Set(["real-admin"]),
  commerce: new Commerce(),
  fetcher: async () => ({
    ok: true,
    json: async () => ({
      user: {
        id: "real-admin",
        email: "admin@example.test",
        user_metadata: { full_name: "Admin" },
      },
      access_token: "must-not-persist",
      refresh_token: "must-not-persist",
    }),
  }),
  ...overrides,
});
test("Supabase password validation maps allowlisted Auth UUID to app session without persisting credentials or Supabase tokens", async () => {
  const opts = make();
  opts.commerce.adminIds = opts.adminIds;
  const result = await loginSupabaseAdmin(
    { email: "admin@example.test", password: "fixture-password" },
    opts,
  );
  assert.equal(result.user.role, "admin");
  assert.equal(opts.commerce.user(result.token).id, "real-admin");
  const state = JSON.stringify(opts.commerce.state);
  assert.ok(!state.includes("fixture-password"));
  assert.ok(!state.includes("must-not-persist"));
  assert.equal(opts.commerce.state.users[0].authProvider, "supabase");
  assert.throws(() =>
    opts.commerce.login({ email: "admin@example.test", password: "fixture-password" }),
  );
});
test("Auth user must be allowlisted server-side, email/user metadata role cannot grant access", async () => {
  const opts = make({ adminIds: new Set() });
  await assert.rejects(() =>
    loginSupabaseAdmin({ email: "admin@example.test", password: "fixture", role: "admin" }, opts),
  );
  assert.equal(opts.commerce.state.sessions.length, 0);
});
test("bad Supabase credentials and mismatched email fail closed", async () => {
  await assert.rejects(() =>
    loginSupabaseAdmin(
      { email: "admin@example.test", password: "fixture" },
      make({ fetcher: async () => ({ ok: false }) }),
    ),
  );
  await assert.rejects(() =>
    loginSupabaseAdmin({ email: "other@example.test", password: "fixture" }, make()),
  );
});

test("Supabase outage and throttling are not reported as incorrect passwords", async () => {
  for (const status of [429, 503])
    await assert.rejects(
      () =>
        loginSupabaseAdmin(
          { email: "admin@example.test", password: "fixture" },
          make({ fetcher: async () => ({ ok: false, status }) }),
        ),
      (e) => e.status === status,
    );
});
