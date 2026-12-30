import site from "../.output/server/index.mjs";
import { BI_PATHS } from "../server/midtrans-bi.mjs";
export { CommerceCoordinator } from "./coordinator.mjs";
export default {
  fetch(request, env, ctx) {
    const path = new URL(request.url).pathname;
    if (path.startsWith("/api/commerce/") || BI_PATHS[path]) {
      const coordinator = env.COMMERCE_COORDINATOR.get(
        env.COMMERCE_COORDINATOR.idFromName("commerce-v1"),
      );
      return coordinator.fetch(request);
    }
    return site.fetch(request, env, ctx);
  },
  scheduled(_event, env, ctx) {
    const coordinator = env.COMMERCE_COORDINATOR.get(
      env.COMMERCE_COORDINATOR.idFromName("commerce-v1"),
    );
    ctx.waitUntil(
      coordinator.fetch("https://internal/_internal/reconcile").then((r) => {
        if (!r.ok) throw Error("Rekonsiliasi berkala belum tersedia.");
      }),
    );
  },
};
