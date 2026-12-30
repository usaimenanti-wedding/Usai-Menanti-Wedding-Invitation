import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import ts from "typescript";
import { Application } from "../server/domain/application.mjs";
import { JsonRepository } from "../server/data/repository.mjs";
const mod = { exports: {} };
new Function(
  "module",
  "exports",
  ts.transpileModule(readFileSync("src/lib/kb/guestAccess.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText,
)(mod, mod.exports);
const { guestAccessFragment, personalGuestKey } = mod.exports;
test("readable links carry a personal credential outside the pathname and survive a fresh browser", () => {
  const token = randomUUID(),
    hash = guestAccessFragment(token);
  assert.match(hash, /^#k=[a-zA-Z0-9_-]{22}$/);
  const url = new URL("https://example.test/agung-delia/keluarga-ahmad" + hash);
  assert.equal(url.pathname, "/agung-delia/keluarga-ahmad");
  assert.equal(url.search, "");
  assert.equal(personalGuestKey("keluarga-ahmad", url.search, url.hash), token);
  assert.equal(personalGuestKey(undefined, "?to=" + token, ""), token);
  assert.equal(personalGuestKey("ahmad", "", "#k=bad"), "ahmad");
  assert.equal(guestAccessFragment("ahmad"), "");
});
test("a shared personal link restores the identical server QR without browser cache or repeat RSVP", async () => {
  const dir = await mkdtemp(join(tmpdir(), "kb-cross-browser-"));
  try {
    const repo = new JsonRepository(join(dir, "state.json"));
    const user = { id: "owner" },
      id = randomUUID();
    const commerce = {
      state: {
        entitlements: [
          {
            id: "grant",
            userId: user.id,
            invitationId: id,
            templateSlug: "elegant",
            guestbook: true,
          },
        ],
      },
    };
    const app = new Application(repo, commerce);
    await app.provision(user, id, { id, templateId: "elegant", elements: [{ id: "heading", type: "heading", props: { text: "Hari Bahagia" } }] });
    await app.publish(user, id);
    const guest = await app.addGuest(user, id, { name: "Ahmad", slug: "keluarga-ahmad" });
    const first = await app.rsvp("undangan-" + id, {
      guestToken: guest.slug,
      submissionKey: randomUUID(),
      status: "hadir",
      pax: 2,
    });
    const copied = new URL(
      "https://example.test/undangan-" + id + "/" + guest.slug + guestAccessFragment(guest.token),
    );
    // No localStorage, sessionStorage or submission key supplied by browser B.
    const reopened = new Application(new JsonRepository(join(dir, "state.json")), commerce);
    const saved = await reopened.rsvpState("undangan-" + id, {
      guestToken: personalGuestKey(guest.slug, copied.search, copied.hash),
    });
    assert.equal(saved.ticket.token, first.ticket.token);
    assert.equal(saved.response.pax, 2);
    assert.equal((await repo.load()).data.rsvps.length, 1);
    assert.equal((await repo.load()).data.tickets.length, 1);
    assert.equal(await reopened.rsvpState("undangan-" + id, { guestToken: guest.slug }), null);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
