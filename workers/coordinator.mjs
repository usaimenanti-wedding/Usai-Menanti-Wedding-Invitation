import { createRuntime } from "../server/runtime.mjs";
import { createApiHandler } from "../server/http-handler.mjs";
import { reconcilePending } from "../server/reconcile.mjs";
import { DurableRateLimiter } from "./rate-limit.mjs";
/** One initial deployment coordinator prevents competing ledger snapshots.
 * Supabase revisions remain the durable, authoritative consistency boundary. */
export class CommerceCoordinator {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.queue = Promise.resolve();
    this.runtimeFactory = createRuntime;
  }
  fetch(request) {
    const run = async () => {
      try {
        const runtime = await this.runtimeFactory(this.env, { forceSupabase: true });
        const limiter = new DurableRateLimiter(this.state.storage);
        if (!(await this.state.storage.getAlarm()))
          await this.state.storage.setAlarm(Date.now() + 60000);
        if (new URL(request.url).pathname === "/_internal/reconcile") {
          const result = await reconcilePending(runtime);
          await runtime.commerce.flush?.();
          return Response.json(result, { headers: { "Cache-Control": "no-store" } });
        }
        return await createApiHandler(runtime, limiter)(request, {
          ip: request.headers.get("cf-connecting-ip") || "unknown",
        });
      } catch (error) {
        let diagnostic = String(error.message || "runtime initialization failed");
        for (const value of Object.values(this.env))
          if (typeof value === "string" && value.length >= 8)
            diagnostic = diagnostic.replaceAll(value, "[redacted]");
        console.error("commerce-runtime-unavailable", {
          name: error.name,
          code: error.code || error.cause?.code || null,
          status: error.status || null,
          message: diagnostic.slice(0, 180),
        });
        return Response.json(
          { error: "Layanan transaksi belum siap. Periksa konfigurasi server." },
          { status: 503, headers: { "Cache-Control": "no-store" } },
        );
      }
    };
    const result = this.queue.then(run, run);
    this.queue = result.then(
      () => {},
      () => {},
    );
    return result;
  }
  alarm() {
    const run = () => new DurableRateLimiter(this.state.storage).cleanup();
    const result = this.queue.then(run, run);
    this.queue = result.then(
      () => {},
      () => {},
    );
    return result;
  }
}
