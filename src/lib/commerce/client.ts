import { browserReceiptStorage, recoverOrderReceipt, rememberOrderReceipt } from "./order-receipt";
export interface CommerceUser {
  role?: "admin" | "user";
  id: string;
  email: string;
  name: string;
}
export interface Entitlement {
  id: string;
  orderId: string;
  userId: string;
  templateSlug: string;
  guestbook: boolean;
  invitationId: string;
  createdAt: string;
}
export interface Order {
  id: string;
  kind: "template" | "upgrade";
  templateSlug: string;
  plan: "template" | "guestbook";
  amount: number;
  currency: string;
  email: string;
  status: string;
  checkoutUrl: string | null;
  expiresAt: string;
  claimed: boolean;
  requiresLogin?: boolean;
  entitlementId: string | null;
  mode: string;
}
export function orderToken(id: string) {
  const { session, persistent } = browserReceiptStorage();
  return recoverOrderReceipt(id, session, persistent);
}
export function newOrderToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
}
const reads = new Map<string, Promise<unknown>>();
const cooldowns = new Map<string, { until: number; error: Error }>();
export async function commerce<T>(path: string, body?: unknown, token?: string): Promise<T> {
  const key = (body === undefined ? "GET:" : "POST:") + path + ":" + (token ?? "");
  const blocked = cooldowns.get(key);
  if (blocked && blocked.until > Date.now()) throw blocked.error;
  if (blocked) cooldowns.delete(key);
  const existing = body === undefined ? reads.get(key) : undefined;
  if (existing) return existing as Promise<T>;
  const request = (async () => {
    const res = await fetch("/api/commerce" + path, {
      method: body === undefined ? "GET" : "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", ...(token ? { "X-Order-Token": token } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    if (!res.headers.get("content-type")?.includes("application/json"))
      throw Object.assign(new Error("Layanan belum tersedia. Silakan coba lagi nanti."), {
        status: 503,
      });
    const data = await res.json();
    if (!res.ok) {
      const value = res.headers.get("retry-after");
      const retryAfter = value
        ? Math.max(1, Number(value) || Math.ceil((Date.parse(value) - Date.now()) / 1000) || 5)
        : undefined;
      const error = Object.assign(new Error(data.error || "Permintaan gagal."), {
        status: res.status,
        retryAfter,
      });
      if (res.status === 429) {
        for (const [k, c] of cooldowns) if (c.until <= Date.now()) cooldowns.delete(k);
        cooldowns.set(key, { until: Date.now() + (retryAfter ?? 5) * 1000, error });
      }
      throw error;
    }
    if (body !== undefined && path.startsWith("/auth/")) reads.clear();
    return data as T;
  })();
  if (body === undefined) reads.set(key, request);
  try {
    return await request;
  } finally {
    if (reads.get(key) === request) reads.delete(key);
  }
}
export async function startOrder(
  input: {
    templateSlug?: string;
    expectedAmount?: number;
    plan?: string;
    email?: string;
    name?: string;
    kind?: string;
    entitlementId?: string;
  },
  token = newOrderToken(),
) {
  const order = await commerce<Order>("/orders", { ...input, token });
  const { session, persistent } = browserReceiptStorage();
  rememberOrderReceipt(order.id, token, session, persistent);
  return order;
}
