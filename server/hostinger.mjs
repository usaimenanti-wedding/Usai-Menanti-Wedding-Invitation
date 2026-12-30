import { createHash, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import { createRuntime } from "./runtime.mjs";
import { createApiHandler } from "./http-handler.mjs";
import { createRateLimiter } from "./rate-limit.mjs";
import { createRepository } from "./data/repository.mjs";
import { reconcilePending } from "./reconcile.mjs";
const denied = (message, status) => {
  throw Object.assign(Error(message), { status });
};
export class HostingerLoginLimiter {
  constructor(repository, memory = createRateLimiter()) {
    this.repository = repository;
    this.memory = memory;
  }
  async consume(context) {
    if (context.method === "POST" && ["/auth/login", "/auth/register"].includes(context.path)) {
      const now = Date.now(),
        key = createHash("sha256").update(String(context.ip)).digest("hex");
      for (let attempt = 0; attempt < 3; attempt++) {
        const state = await this.repository.load();
        const rates = (state.data.commerceAuthRates ||= {});
        for (const [k, v] of Object.entries(rates)) if (v.expires <= now) delete rates[k];
        const rate = (rates[key] ||= { n: 0, expires: now + 60000 });
        if (rate.n >= 15)
          throw Object.assign(
            Error("Terlalu banyak percobaan login. Tunggu sebentar lalu coba lagi."),
            { status: 429, retryAfter: Math.max(1, Math.ceil((rate.expires - now) / 1000)) },
          );
        rate.n++;
        try {
          await this.repository.commit(state.revision, state.data);
          break;
        } catch (error) {
          if (error.status !== 409 || attempt === 2) throw error;
        }
      }
    }
    return this.memory.consume(context);
  }
}
export function hostingerClientIp(request, env) {
  if (env.TRUST_HOSTINGER_PROXY !== "true") return "unknown";
  // Enable only behind Hostinger's managed reverse proxy, which appends the
  // actual peer address. Never select the client-supplied first XFF element.
  const ip = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  return ip && isIP(ip) ? ip : "unknown";
}
export function createHostingerHandler(
  env,
  { runtimeFactory = createRuntime, repository = createRepository(env) } = {},
) {
  const limiter = new HostingerLoginLimiter(repository);
  let queue = Promise.resolve();
  return (request) => {
    const work = async () => {
      try {
        if (
          env.COMMERCE_REPOSITORY !== "supabase" ||
          env.DATA_REPOSITORY !== "supabase" ||
          !env.COMMERCE_ORIGIN?.startsWith("https://") ||
          new URL(env.COMMERCE_ORIGIN).origin !== env.COMMERCE_ORIGIN ||
          env.PAYMENT_MODE !== "midtrans-sandbox"
        )
          denied("Konfigurasi hosting belum lengkap.", 503);
        if (new URL(request.url).pathname === "/api/commerce/internal/reconcile") {
          const expected = env.RECONCILE_TOKEN || "",
            received = request.headers.get("x-reconcile-token") || "";
          if (
            request.method !== "POST" ||
            expected.length < 32 ||
            received.length !== expected.length ||
            !timingSafeEqual(Buffer.from(expected), Buffer.from(received))
          )
            denied("Tidak diizinkan.", 403);
          const runtime = await runtimeFactory(env);
          const result = await reconcilePending(runtime, { limit: 2 });
          await runtime.commerce.flush?.();
          return Response.json(result, { headers: { "Cache-Control": "no-store" } });
        }
        const runtime = await runtimeFactory(env);
        return await createApiHandler(runtime, limiter)(request, {
          ip: hostingerClientIp(request, env),
        });
      } catch (error) {
        return Response.json(
          { error: error.status ? error.message : "Layanan hosting belum tersedia." },
          { status: error.status || 503, headers: { "Cache-Control": "no-store" } },
        );
      }
    };
    const result = queue.then(work, work);
    queue = result.then(
      () => {},
      () => {},
    );
    return result;
  };
}
let handler;
export function handleHostingerRequest(request) {
  try {
    handler ||= createHostingerHandler(process.env);
    return handler(request);
  } catch {
    return Promise.resolve(
      Response.json(
        { error: "Konfigurasi hosting belum lengkap." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      ),
    );
  }
}
