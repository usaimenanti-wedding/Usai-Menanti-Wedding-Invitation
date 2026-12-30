import { handleApplication } from "./application-http.mjs";
import { loginSupabaseAdmin } from "./admin-auth.mjs";
import { BI_PATHS, handleBiNotification } from "./midtrans-bi.mjs";
import { syncPaidUpgrades } from "./runtime.mjs";
const fail = (message, status = 400) => {
  throw Object.assign(Error(message), { status });
};
async function readJson(request, limit) {
  if (!request.body) return {};
  const reader = request.body.getReader();
  let size = 0;
  const chunks = [];
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > limit) {
        await reader.cancel();
        fail("Permintaan terlalu besar.", 413);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  if (!size) return {};
  const all = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    all.set(chunk, offset);
    offset += chunk.length;
  }
  try {
    const body = JSON.parse(new TextDecoder().decode(all));
    if (!body || typeof body !== "object" || Array.isArray(body)) fail("JSON tidak valid.");
    return body;
  } catch {
    fail("JSON tidak valid.");
  }
}
export function createApiHandler(runtime, limiter) {
  const { commerce: app, application, media, env } = runtime;
  return async function handle(request, { ip = "unknown" } = {}) {
    const url = new URL(request.url),
      bi = Boolean(BI_PATHS[url.pathname]);
    const path = bi ? url.pathname : url.pathname.replace(/^\/api\/commerce/, "");
    const headers = new Headers({
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    if (bi) headers.set("X-TIMESTAMP", new Date().toISOString());
    let status = 200,
      result;
    try {
      if (!bi && !url.pathname.startsWith("/api/commerce/")) fail("Tidak ditemukan.", 404);
      if (!["GET", "POST"].includes(request.method)) fail("Metode tidak tersedia.", 405);
      const webhook = bi || ["/webhook", "/webhook/midtrans"].includes(path);
      if (
        request.method === "POST" &&
        !webhook &&
        !app.allowedReturnOrigins.has(request.headers.get("origin"))
      )
        fail("Origin permintaan ditolak.", 403);
      const cookie = request.headers
        .get("cookie")
        ?.split(";")
        .map((s) => s.trim())
        .find((s) => s.startsWith("kb_commerce="))
        ?.slice(12);
      const user = app.user(cookie),
        token = request.headers.get("x-order-token");
      await limiter.consume({
        path: bi ? "/webhook/midtrans" : path,
        method: request.method,
        ip,
        userId: user?.id,
      });
      const body = await readJson(
        request,
        path.startsWith("/app/private/") || path === "/app/admin/workspace/save" ? 1100000 : 32768,
      );
      if (bi) {
        if (request.method !== "POST") fail("Metode tidak tersedia.", 405);
        result = await handleBiNotification(request, body, runtime);
      } else if (path === "/app/media" && request.method === "GET") {
        if (!user) fail("Silakan masuk.", 401);
        result = await application.read((s) =>
          (s.media || [])
            .filter((m) => m.ownerId === user.id && m.status === "ready")
            .map((m) => ({ ...m, url: `${media.base}/${m.key}` })),
        );
      } else if (path === "/app/media/prepare" && request.method === "POST")
        result = await media.prepare(user, body);
      else if (path === "/app/media/complete" && request.method === "POST")
        result = await media.complete(user, body.id);
      else if (path.startsWith("/app/")) {
        let output;
        const req = { url: request.url, headers: Object.fromEntries(request.headers) };
        const res = {
          statusCode: 200,
          setHeader: (k, v) => headers.set(k, v),
          end: (value) => {
            output = value;
          },
        };
        await handleApplication({
          path,
          method: request.method,
          body,
          user,
          req,
          res,
          application,
        });
        status = res.statusCode;
        result = output ? JSON.parse(output) : null;
      } else if (request.method === "GET" && path === "/config") result = { mode: app.mode };
      else if (request.method === "POST" && path === "/orders")
        result = await app.create(body, user, { origin: request.headers.get("origin") });
      else if (request.method === "POST" && path === "/webhook")
        result = await app.webhook(request.headers.get("x-callback-token"), body);
      else if (request.method === "POST" && path === "/webhook/midtrans")
        result = await app.midtransWebhook(body);
      else if (request.method === "GET" && path === "/auth/me")
        result = { user: app.publicUser(user) };
      else if (request.method === "GET" && path === "/purchases") result = app.list(user);
      else if (request.method === "POST" && ["/auth/register", "/auth/login"].includes(path)) {
        const adminLogin =
          path === "/auth/login" &&
          (env.SUPABASE_ADMIN_EMAILS || "")
            .split(",")
            .map((v) => v.trim().toLowerCase())
            .includes(
              String(body.email || "")
                .trim()
                .toLowerCase(),
            );
        const auth = path.endsWith("register")
          ? app.register(body)
          : adminLogin
            ? await loginSupabaseAdmin(body, {
                url: env.SUPABASE_URL,
                key: env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY,
                adminIds: application.adminIds,
                commerce: app,
              })
            : app.login(body);
        headers.set(
          "Set-Cookie",
          `kb_commerce=${auth.token}; HttpOnly; SameSite=Lax; Path=/api/commerce; Max-Age=86400${app.origin.startsWith("https:") ? "; Secure" : ""}`,
        );
        result = { user: auth.user };
      } else if (request.method === "POST" && path === "/auth/logout") {
        app.logout(cookie);
        headers.set(
          "Set-Cookie",
          `kb_commerce=; HttpOnly; SameSite=Lax; Path=/api/commerce; Max-Age=0${app.origin.startsWith("https:") ? "; Secure" : ""}`,
        );
        result = { ok: true };
      } else {
        const match = path.match(/^\/orders\/([a-f0-9-]+)(?:\/(claim|simulate))?$/);
        if (!match) fail("Tidak ditemukan.", 404);
        const [, id, action] = match;
        if (request.method === "GET" && !action) result = await app.read(id, token, user);
        else if (request.method === "POST" && action === "simulate")
          result = app.simulate(id, token, body.result);
        else if (request.method === "POST" && action === "claim")
          result = app.claim(id, token, user);
        else fail("Metode tidak tersedia.", 405);
      }
      // Commit the payment before syncing application rights; retries converge if
      // the second commit fails, including when the buyer never returns.
      await app.flush?.();
      if (
        bi ||
        path === "/webhook/midtrans" ||
        path === "/purchases" ||
        path.startsWith("/orders/")
      )
        await syncPaidUpgrades(runtime);
    } catch (error) {
      status = error.status || 500;
      result = { error: error.status ? error.message : "Layanan pembayaran belum tersedia." };
      if (bi)
        result = {
          responseCode: `${status}${BI_PATHS[url.pathname]}00`,
          responseMessage: result.error,
        };
      headers.set("Cache-Control", "no-store");
      headers.delete("Set-Cookie");
      if (status === 429) headers.set("Retry-After", String(error.retryAfter || 60));
    }
    try {
      await app.flush?.();
    } catch {
      status = 503;
      result = { error: "Penyimpanan transaksi belum tersedia. Coba lagi." };
      headers.delete("Set-Cookie");
    }
    return new Response(status === 304 ? null : JSON.stringify(result), { status, headers });
  };
}
