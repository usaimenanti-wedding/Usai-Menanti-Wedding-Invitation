import { createHash } from "node:crypto";
export class DurableRateLimiter {
  constructor(storage, { now = Date.now } = {}) {
    this.storage = storage;
    this.now = now;
  }
  async consume({ path, method, ip, userId }) {
    const credentials = method === "POST" && ["/auth/login", "/auth/register"].includes(path);
    const group = credentials
      ? "credentials"
      : method === "GET" && path === "/auth/me"
        ? "session"
        : path.startsWith("/webhook")
          ? "webhook"
          : method === "GET"
            ? "read"
            : "write";
    const limit = { credentials: 15, session: 60, webhook: 180, read: 240, write: 120 }[group];
    const identity = credentials ? ip : userId || ip;
    const key =
      "rate:" +
      createHash("sha256")
        .update(group + ":" + identity)
        .digest("hex");
    const now = this.now();
    let rate = await this.storage.get(key);
    if (!rate || rate.expires <= now) rate = { n: 0, expires: now + 60000 };
    rate.n++;
    await this.storage.put(key, rate);
    if (rate.n > limit)
      throw Object.assign(
        Error(
          credentials
            ? "Terlalu banyak percobaan login. Tunggu sebentar lalu coba lagi."
            : "Terlalu banyak permintaan. Coba lagi sebentar.",
        ),
        { status: 429, retryAfter: Math.max(1, Math.ceil((rate.expires - now) / 1000)) },
      );
  }
  async cleanup() {
    const entries = await this.storage.list({ prefix: "rate:", limit: 500 });
    const expired = [...entries].filter(([, v]) => v.expires <= this.now()).map(([key]) => key);
    if (expired.length) await this.storage.delete(expired);
  }
}
