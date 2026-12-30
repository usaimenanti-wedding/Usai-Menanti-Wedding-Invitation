/** Run using supported Node >=22.19. This worker has only disposable local data. */
import { spawn } from "node:child_process";
import { randomBytes, randomUUID, generateKeyPairSync, createHash, sign } from "node:crypto";
const base = "http://127.0.0.1:8791/api/commerce",
  origin = "https://wedding.example.test";
const child = spawn(
  process.execPath,
  [
    "node_modules/wrangler/bin/wrangler.js",
    "dev",
    "--config",
    "tests/fixtures/wrangler-smoke.jsonc",
    "--local",
    "--port",
    "8791",
  ],
  {
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, WRANGLER_SEND_METRICS: "false", WRANGLER_HIDE_BANNER: "true" },
  },
);
let log = "";
for (const stream of [child.stdout, child.stderr])
  stream.on("data", (chunk) => {
    log = (log + chunk).slice(-4000);
  });
try {
  const deadline = Date.now() + 45000;
  let ready = false;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(base + "/config");
      if (r.ok && (await r.json()).mode === "mock") {
        ready = true;
        break;
      }
    } catch {
      /* startup */
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  if (!ready) throw Error("Runtime Cloudflare lokal belum siap. " + log);
  const token = randomBytes(32).toString("hex"),
    email = "runtime-" + Date.now() + "@example.test";
  const invoke = async (path, body, cookie) => {
    const response = await fetch(base + path, {
      method: body === undefined ? "GET" : "POST",
      headers: { Origin: origin, "x-order-token": token, ...(cookie ? { Cookie: cookie } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const data = await response.json();
    if (!response.ok) throw Error(path + ": " + response.status + " " + data.error);
    return { data, response };
  };
  const { data: order } = await invoke("/orders", {
    templateSlug: "pinvite-minimalis",
    plan: "template",
    name: "Runtime Buyer",
    email,
    token,
  });
  await invoke("/orders/" + order.id + "/simulate", { result: "paid" });
  const auth = await invoke("/auth/register", {
    orderId: order.id,
    token,
    name: "Runtime Buyer",
    email,
    password: "local-runtime-fixture-123",
  });
  const cookie = auth.response.headers.get("set-cookie").split(";")[0];
  const { data: grant } = await invoke("/orders/" + order.id + "/claim", {}, cookie);
  const { data: me } = await invoke("/auth/me", undefined, cookie);
  const { data: login } = await invoke("/auth/login", {
    email,
    password: "local-runtime-fixture-123",
  });
  if (me.user.email !== email || !grant.invitationId || login.user.id !== me.user.id)
    throw Error("Asersi runtime gagal.");
  const pair = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const path = "/v1.0/transfer-va/payment",
    timestamp = new Date().toISOString();
  const body = {
    trxId: "A1-runtime-reference",
    paidAmount: { value: "1000.00", currency: "IDR" },
    additionalInfo: { customField: { 1: randomUUID() } },
  };
  const digest = createHash("sha256").update(JSON.stringify(body)).digest("hex");
  const fixture = {
    path,
    body,
    env: {
      MIDTRANS_BI_PUBLIC_KEY: pair.publicKey.export({ type: "spki", format: "pem" }),
      MIDTRANS_BI_PARTNER_ID: "test-partner",
    },
    headers: {
      "x-timestamp": timestamp,
      "x-partner-id": "test-partner",
      "x-external-id": "123456789",
      "x-signature": sign(
        "RSA-SHA256",
        Buffer.from(`POST:${path}:${digest}:${timestamp}`),
        pair.privateKey,
      ).toString("base64"),
    },
  };
  const verify = () =>
    fetch("http://127.0.0.1:8791/__fixture/verify-bi", {
      method: "POST",
      body: JSON.stringify(fixture),
    });
  if (!(await verify()).ok) throw Error("Verifikasi signature BI-SNAP pada workerd gagal.");
  fixture.body.paidAmount.value = "1.00";
  if ((await verify()).status !== 401) throw Error("Signature yang diubah tidak ditolak.");
  console.log(
    "Cloudflare workerd: checkout, password, registrasi, login, sesi, klaim dan signature BI-SNAP berhasil.",
  );
} finally {
  child.kill("SIGTERM");
}
