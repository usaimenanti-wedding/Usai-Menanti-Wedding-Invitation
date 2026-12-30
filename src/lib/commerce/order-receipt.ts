/** A receipt is scoped to this browser origin; it never travels in a callback URL. */
type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const TTL = 24 * 60 * 60 * 1000;
const memory = new Map<string, { token: string; expires: number }>();
const valid = (token: unknown): token is string =>
  typeof token === "string" && /^[a-f0-9]{64}$/.test(token);
export function rememberOrderReceipt(
  id: string,
  token: string,
  session?: StorageLike,
  persistent?: StorageLike,
  now = Date.now(),
) {
  if (!valid(token)) return;
  memory.set(id, { token, expires: now + TTL });
  try {
    session?.setItem("kb_order_" + id, token);
  } catch {
    /* memory still supports the active tab */
  }
  try {
    persistent?.setItem("kb_order_receipt_" + id, JSON.stringify({ token, expires: now + TTL }));
  } catch {
    /* session fallback remains */
  }
}
export function recoverOrderReceipt(
  id: string,
  session?: StorageLike,
  persistent?: StorageLike,
  now = Date.now(),
) {
  try {
    const legacy = session?.getItem("kb_order_" + id);
    if (valid(legacy)) {
      // Migrate receipts created before cross-tab return support.
      rememberOrderReceipt(id, legacy, session, persistent, now);
      return legacy;
    }
  } catch {
    /* try persistent storage */
  }
  try {
    const stored = JSON.parse(persistent?.getItem("kb_order_receipt_" + id) || "null");
    if (stored && valid(stored.token) && Number.isFinite(stored.expires) && stored.expires > now) {
      memory.set(id, { token: stored.token, expires: stored.expires });
      try {
        session?.setItem("kb_order_" + id, stored.token);
      } catch {
        /* persistent receipt suffices */
      }
      return stored.token;
    }
    persistent?.removeItem("kb_order_receipt_" + id);
  } catch {
    /* memory fallback */
  }
  const remembered = memory.get(id);
  if (remembered && remembered.expires > now) return remembered.token;
  memory.delete(id);
  return "";
}
export function browserReceiptStorage() {
  let session: StorageLike | undefined, persistent: StorageLike | undefined;
  if (typeof window !== "undefined") {
    try {
      session = window.sessionStorage;
    } catch {
      /* unavailable */
    }
    try {
      persistent = window.localStorage;
    } catch {
      /* unavailable */
    }
  }
  return { session, persistent };
}
