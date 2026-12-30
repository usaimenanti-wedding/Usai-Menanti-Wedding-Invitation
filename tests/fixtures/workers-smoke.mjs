// Local-only workerd verification. Never used by the deployment entrypoint.
import { CommerceCoordinator } from "../../workers/coordinator.mjs";
import { createRuntime } from "../../server/runtime.mjs";
import { emptyState } from "../../server/data/repository.mjs";
import { verifyBiNotification } from "../../server/midtrans-bi.mjs";
export class SmokeCoordinator extends CommerceCoordinator {
  constructor(state, env) {
    super(state, env);
    const repository = {
      load: async () =>
        (await state.storage.get("fixture-db")) || {
          revision: 0,
          data: {
            ...emptyState(),
            commerce: {
              revision: 0,
              data: { orders: [], users: [], sessions: [], entitlements: [] },
            },
          },
        },
      commit: async (revision, data) => {
        const old = await repository.load();
        if (old.revision !== revision) throw Object.assign(Error("conflict"), { status: 409 });
        await state.storage.put("fixture-db", { revision: revision + 1, data });
      },
    };
    this.runtimeFactory = () => createRuntime(env, { repository });
  }
}
export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === "/__fixture/verify-bi") {
      const fixture = await request.json();
      try {
        verifyBiNotification(
          { headers: new Headers(fixture.headers), path: fixture.path, body: fixture.body },
          fixture.env,
        );
        return Response.json({ valid: true });
      } catch {
        return Response.json({ valid: false }, { status: 401 });
      }
    }
    return env.COMMERCE_COORDINATOR.get(env.COMMERCE_COORDINATOR.idFromName("smoke")).fetch(
      request,
    );
  },
};
