import test from "node:test";
import assert from "node:assert/strict";
import { MediaService, validateMedia } from "../server/media.mjs";
function setup() {
  const state = { media: [] };
  const a = {
    admin(u) {
      if (u?.id !== "admin") throw Object.assign(Error("denied"), { status: 403 });
    },
    grant(u, id) {
      if (u?.id !== "owner" || id !== "inv") throw Object.assign(Error("denied"), { status: 403 });
    },
    async dashboard() {},
    async mutate(fn) {
      return fn(state);
    },
  };
  const env = {
    R2_ACCOUNT_ID: "account",
    R2_ACCESS_KEY_ID: "key",
    R2_SECRET_ACCESS_KEY: "secret",
    R2_BUCKET: "bucket",
    R2_PUBLIC_BASE_URL: "https://media.example.com",
  };
  const calls = [];
  const service = new MediaService(a, env, {
    sign: async (_c, cmd) => {
      calls.push(cmd);
      return "https://signed.example.com";
    },
    client: {
      async send(cmd) {
        calls.push(cmd);
        return { ContentLength: 5, ContentType: "audio/mpeg" };
      },
    },
  });
  return { service, state, calls };
}
const input = { name: "../../song.mp3", type: "audio/mpeg", size: 5 };
test("rejects active content, zero bytes and oversize files", () => {
  for (const x of [
    { type: "image/svg+xml", size: 1 },
    { ...input, size: 0 },
    { ...input, size: 51 * 1024 ** 2 },
  ])
    assert.throws(() => validateMedia(x));
  assert.equal(validateMedia(input), "mp3");
});
test("anonymous, demo and non-owner cannot obtain upload URLs", async () => {
  const { service } = setup();
  await assert.rejects(service.prepare(null, input), { status: 401 });
  await assert.rejects(service.prepare({ id: "demo-admin" }, input), { status: 403 });
  await assert.rejects(service.prepare({ id: "other" }, { ...input, invitationId: "inv" }), {
    status: 403,
  });
});
test("server-generated keys, signed size/type, head verification and private owner metadata", async () => {
  const { service, state, calls } = setup();
  const prepared = await service.prepare({ id: "owner" }, { ...input, invitationId: "inv" });
  assert.match(state.media[0].key, /^media\/owner\/[a-f0-9-]+\.mp3$/);
  assert.equal(calls[0].input.ContentLength, 5);
  assert.equal(calls[0].input.ContentType, "audio/mpeg");
  await assert.rejects(service.complete({ id: "other" }, prepared.id), { status: 404 });
  const complete = await service.complete({ id: "owner" }, prepared.id);
  assert.match(complete.url, /^https:\/\/media.example.com\/media\/owner\//);
  assert.equal(complete.status, "ready");
  assert.equal(calls.length, 2);
  await service.complete({ id: "owner" }, prepared.id);
  assert.equal(calls.length, 2);
});
test("pending reservations count towards quota", async () => {
  const { service, state } = setup();
  state.media.push({ ownerId: "admin", size: 1024 ** 3 });
  await assert.rejects(service.prepare({ id: "admin" }, input), { status: 413 });
});
test("configuration absent fails explicitly without local base64 fallback", async () => {
  const { service } = setup();
  service.ready = false;
  await assert.rejects(service.prepare({ id: "admin" }, input), { status: 503 });
});
test("mismatched uploaded object is deleted and never completed", async () => {
  const { service, state, calls } = setup();
  const p = await service.prepare({ id: "admin" }, { ...input, size: 6 });
  await assert.rejects(service.complete({ id: "admin" }, p.id), { status: 400 });
  assert.equal(calls.at(-1).constructor.name, "DeleteObjectCommand");
  assert.equal(state.media[0].status, "pending");
});
test("real SDK signs type and size without an empty-body checksum", async () => {
  const { service } = setup();
  const real = new MediaService(service.a, {
    R2_ACCOUNT_ID: "account",
    R2_ACCESS_KEY_ID: "test-key",
    R2_SECRET_ACCESS_KEY: "test-secret",
    R2_BUCKET: "bucket",
    R2_PUBLIC_BASE_URL: "https://media.example.com",
  });
  const result = await real.prepare({ id: "admin" }, input);
  const url = new URL(result.uploadUrl);
  assert.match(url.searchParams.get("X-Amz-SignedHeaders"), /content-length/);
  assert.match(url.searchParams.get("X-Amz-SignedHeaders"), /content-type/);
  assert.equal(url.searchParams.get("x-amz-checksum-crc32"), null);
  assert.equal(url.searchParams.get("X-Amz-Expires"), "120");
  real.client.destroy();
});
