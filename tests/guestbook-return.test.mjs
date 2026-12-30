import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const mod = { exports: {} };
new Function(
  "module",
  "exports",
  ts.transpileModule(readFileSync("src/lib/commerce/guestbook-return.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText,
)(mod, mod.exports);
const { completeGuestbookReturn } = mod.exports;
const user = { id: "buyer", email: "buyer@example.test", name: "Pembeli" };
const order = {
  id: "upgrade-order",
  kind: "upgrade",
  status: "paid",
  entitlementId: "target-grant",
};
const grant = {
  id: "target-grant",
  userId: user.id,
  invitationId: "correct-invitation",
  guestbook: true,
};
test("verified upgrade syncs before selecting its invitation and refreshing dashboard data", async () => {
  const calls = [];
  const result = await completeGuestbookReturn(
    order,
    user,
    [{ ...grant, id: "other-grant", invitationId: "other-invitation" }, grant],
    {
      sync: async () => {
        await Promise.resolve();
        calls.push("synced");
      },
      select: (id) => calls.push(id),
      invalidate: async () => calls.push("refreshed"),
    },
  );
  assert.equal(result, "correct-invitation");
  assert.deepEqual(calls, ["synced", "correct-invitation", "refreshed"]);
});
test("pending, wrong purchase kind, wrong owner and missing activation never open Guestbook", async () => {
  for (const [candidate, grants] of [
    [{ ...order, status: "pending" }, [grant]],
    [{ ...order, kind: "template" }, [grant]],
    [order, [{ ...grant, userId: "other" }]],
    [order, [{ ...grant, guestbook: false }]],
    [order, []],
  ]) {
    let called = false;
    await assert.rejects(() =>
      completeGuestbookReturn(candidate, user, grants, {
        sync: async () => {
          called = true;
        },
        select: () => {
          called = true;
        },
        invalidate: async () => {
          called = true;
        },
      }),
    );
    assert.equal(called, false);
  }
});
test("failed provisioning does not select or navigate to an unactivated invitation", async () => {
  let selected = false;
  await assert.rejects(
    () =>
      completeGuestbookReturn(order, user, [grant], {
        sync: async () => {
          throw Error("temporary sync failure");
        },
        select: () => {
          selected = true;
        },
        invalidate: async () => {},
      }),
    /temporary sync failure/,
  );
  assert.equal(selected, false);
});
