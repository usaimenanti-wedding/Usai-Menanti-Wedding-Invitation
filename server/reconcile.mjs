import { syncPaidUpgrades } from "./runtime.mjs";
export async function reconcilePending(runtime, { now = Date.now(), limit = 5 } = {}) {
  const { commerce } = runtime;
  const candidates = commerce.state.orders
    .filter(
      (o) =>
        o.gatewayMode === "midtrans-sandbox" &&
        o.sessionId &&
        ["pending", "review"].includes(o.status) &&
        Date.parse(o.createdAt) > now - 86400000 &&
        (!o.nextCheckAt || o.nextCheckAt <= now),
    )
    .sort((a, b) => (a.lastCheckAt || 0) - (b.lastCheckAt || 0))
    .slice(0, limit);
  let checked = 0,
    paid = 0;
  for (const order of candidates) {
    order.lastCheckAt = now;
    order.checkAttempts = (order.checkAttempts || 0) + 1;
    order.nextCheckAt = now + Math.min(300000, 30000 * 2 ** Math.min(order.checkAttempts, 4));
    try {
      const status = await commerce.midtrans.status(order);
      if (status) {
        commerce.applySession(order, status);
        if (order.status === "paid") paid++;
      }
      order.lastCheckFailed = false;
    } catch {
      order.lastCheckFailed = true;
    }
    commerce.save();
    await commerce.flush?.();
    checked++;
  }
  await syncPaidUpgrades(runtime);
  return { checked, paid };
}
