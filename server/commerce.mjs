import { randomBytes, randomUUID, createHash, timingSafeEqual, scryptSync } from "node:crypto";
import { readFileSync, writeFileSync, renameSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { MidtransSandbox } from "./midtrans.mjs";
import { DEFAULT_PRICES as PRICES, validCatalogPrices } from "./catalog-pricing.mjs";
export { PRICES };
export const SLUGS = [
  "mekar-cerita-gratis",
  "taman-cerita",
  "sekar-pendopo",
  "hening-antara",
  "sela",
  "pinvite-delia",
  "ayu-dimas",
  "pinvite-diani", // Legacy purchase identifier.
  "pinvite-minimalis",
  "pinvite-joglo",
  "satu-tim",
  "pinvite-adrian-clara",
  "pinvite-ultra-mewah",
  "pinvite-botanical",
  "pinvite-cinematic",
  "heritage",
  "pinvite-heritage", // Legacy purchase identifier.
  "islamic-luxury",
  "pinvite-islamic-luxury", // Existing purchases.
];
const hash = (value) => createHash("sha256").update(value).digest("hex");
const secret = () => randomBytes(32).toString("hex");
function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}
function equal(a, b) {
  const x = Buffer.from(String(a)),
    y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}
export class Commerce {
  constructor({
    file,
    mode = "mock",
    origin = "http://127.0.0.1:5178",
    key = "",
    webhookToken = "",
    midtransServerKey = "",
    midtransSignatureKey = "",
    fetcher = fetch,
    resolvePrices = async () => PRICES,
  } = {}) {
    if (!["mock", "xendit-test", "midtrans-sandbox"].includes(mode))
      fail("Mode live belum tersedia. Gunakan mock atau midtrans-sandbox.");
    if (mode === "xendit-test" && (!key.startsWith("xnd_development_") || !webhookToken))
      fail("API key test Xendit dan token webhook server wajib diisi.");
    this.resolvePrices = resolvePrices;
    this.adminIds = new Set();
    this.file = file;
    this.mode = mode;
    this.origin = new URL(origin).origin;
    this.allowedReturnOrigins = new Set([this.origin]);
    this.midtrans =
      mode === "midtrans-sandbox"
        ? new MidtransSandbox({
            serverKey: midtransServerKey,
            signatureKey: midtransSignatureKey,
            fetcher,
            origin: this.origin,
          })
        : null;
    this.key = key;
    this.webhookToken = webhookToken;
    this.fetcher = (...args) => fetcher(...args);
    this.state = { orders: [], users: [], sessions: [], entitlements: [] };
    if (file) {
      try {
        this.state = JSON.parse(readFileSync(file, "utf8"));
      } catch (e) {
        if (e.code !== "ENOENT") throw e;
      }
    }
  }
  save() {
    if (!this.file) return;
    mkdirSync(dirname(this.file), { recursive: true, mode: 0o700 });
    const temp = this.file + ".tmp";
    writeFileSync(temp, JSON.stringify(this.state), { mode: 0o600 });
    renameSync(temp, this.file);
  }
  publicUser(u) {
    return u
      ? { id: u.id, email: u.email, name: u.name, role: this.adminIds.has(u.id) ? "admin" : "user" }
      : null;
  }
  user(cookie) {
    const s = this.state.sessions.find(
      (s) => equal(s.hash, hash(cookie || "")) && s.expires > Date.now(),
    );
    return this.state.users.find((u) => u.id === s?.userId);
  }
  session(u) {
    const token = secret();
    this.state.sessions = this.state.sessions.filter((s) => s.expires > Date.now());
    this.state.sessions.push({ hash: hash(token), userId: u.id, expires: Date.now() + 86400000 });
    this.save();
    return { user: this.publicUser(u), token };
  }
  logout(cookie) {
    this.state.sessions = this.state.sessions.filter((s) => s.hash !== hash(cookie || ""));
    this.save();
  }
  authorize(id, token, user) {
    const o = this.state.orders.find((o) => o.id === id);
    if (!o || (!equal(o.secretHash, hash(token || "")) && (!user || user.email !== o.email)))
      fail("Tagihan tidak ditemukan atau akses ditolak.", 404);
    return o;
  }
  view(o) {
    return {
      id: o.id,
      kind: o.kind,
      templateSlug: o.templateSlug,
      plan: o.plan,
      amount: o.amount,
      currency: o.currency,
      email: o.email,
      status: o.status,
      checkoutUrl: o.checkoutUrl,
      expiresAt: o.expiresAt,
      claimed: !!o.userId,
      // Only an authorized order response reveals whether this purchase needs an existing account.
      requiresLogin:
        o.status === "paid" && (!!o.userId || this.state.users.some((u) => u.email === o.email)),
      entitlementId: o.entitlementId,
      mode:
        o.gatewayMode ||
        (o.sessionId?.startsWith("mock-") ? "mock" : o.sessionId ? "xendit-test" : this.mode),
    };
  }
  async provider(path, body) {
    const r = await this.fetcher("https://api.xendit.co" + path, {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: "Basic " + Buffer.from(this.key + ":").toString("base64"),
        "Content-Type": "application/json",
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) fail("Xendit belum dapat memproses tagihan. Coba lagi atau hubungi bantuan.", 502);
    return r.json();
  }
  async create(input, user, context = {}) {
    const returnOrigin = context.origin ?? this.origin;
    if (!this.allowedReturnOrigins.has(returnOrigin))
      fail("Alamat kembali pembayaran tidak diizinkan.", 403);
    const kind = input.kind === "upgrade" ? "upgrade" : "template";
    if (input.kind && !["upgrade", "template"].includes(input.kind))
      fail("Jenis pembelian tidak valid.");
    if (!/^[a-f0-9]{64}$/.test(input.token || "")) fail("Token tagihan tidak valid.");
    let billingName = String(input.name || user?.name || "").trim();
    let templateSlug = input.templateSlug,
      plan = input.plan,
      email = String(input.email || "")
        .trim()
        .toLowerCase(),
      entitlementId = null;
    if (kind === "upgrade") {
      if (!user) fail("Masuk ke akun pembelian untuk upgrade.", 401);
      const ent = this.state.entitlements.find(
        (e) => e.id === input.entitlementId && e.userId === user.id,
      );
      if (!ent) fail("Pembelian undangan tidak ditemukan.", 404);
      if (ent.guestbook) fail("Guestbook sudah termasuk dalam pembelian ini.");
      templateSlug = ent.templateSlug;
      plan = "guestbook";
      email = user.email;
      entitlementId = ent.id;
    }
    if (!SLUGS.includes(templateSlug) || !["template", "guestbook"].includes(plan))
      fail("Template atau paket tidak valid.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 50)
      fail("Email tagihan tidak valid.");
    if (
      !billingName ||
      billingName.length > 100 ||
      !billingName.replace(/[^\p{L}\p{N} ]/gu, "").trim()
    )
      fail("Nama tagihan wajib diisi, maksimal 100 karakter.");
    if (user && email !== user.email) fail("Gunakan email akun yang sedang masuk.");
    const existing = this.state.orders.find((o) => o.secretHash === hash(input.token));
    if (existing) {
      if (
        existing.email !== email ||
        existing.kind !== kind ||
        existing.templateSlug !== templateSlug ||
        existing.plan !== plan ||
        existing.entitlementId !== entitlementId
      )
        fail("Tagihan tidak boleh diubah. Buat pesanan baru.");
      return this.view(existing);
    }
    if (
      kind === "upgrade" &&
      this.state.orders.some(
        (o) =>
          o.kind === "upgrade" &&
          o.entitlementId === entitlementId &&
          o.status === "pending" &&
          Date.parse(o.expiresAt) > Date.now(),
      )
    )
      fail("Masih ada tagihan upgrade aktif. Lanjutkan dari riwayat pembayaran.");
    const prices = await this.resolvePrices(templateSlug);
    // A second request can arrive while the price repository is being read.
    if (this.state.orders.some((order) => order.secretHash === hash(input.token)))
      return this.create(input, user, context);
    if (
      kind === "upgrade" &&
      this.state.orders.some(
        (order) =>
          order.kind === "upgrade" &&
          order.entitlementId === entitlementId &&
          order.status === "pending" &&
          Date.parse(order.expiresAt) > Date.now(),
      )
    )
      fail("Masih ada tagihan upgrade aktif. Lanjutkan dari riwayat pembayaran.");
    if (!validCatalogPrices({ template: prices?.template, guestbook: prices?.guestbook }))
      fail("Harga template belum valid.");
    const amount = kind === "upgrade" ? prices.guestbook - prices.template : prices[plan];
    if (input.expectedAmount !== undefined && input.expectedAmount !== amount)
      fail("Harga telah diperbarui. Muat ulang halaman sebelum melanjutkan pembelian.", 409);
    const o = {
      id: randomUUID(),
      kind,
      templateSlug,
      plan,
      email,
      billingName,
      entitlementId,
      amount,
      currency: "IDR",
      secretHash: hash(input.token),
      status: "pending",
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 1800000).toISOString(),
      userId: null,
      sessionId: null,
      checkoutUrl: null,
      gatewayMode: this.mode,
      returnOrigin,
    };
    // Persist intent BEFORE calling gateway, so timed-out requests cannot silently create duplicate orders.
    this.state.orders.push(o);
    this.save();
    await this.flush?.();
    if (o.amount === 0) {
      // Zero is accepted only from the server's validated catalog price.
      o.status = "paid";
      o.gatewayMode = "free";
      o.paidAt = new Date().toISOString();
      if (o.kind === "upgrade") {
        const ent = this.state.entitlements.find((e) => e.id === o.entitlementId);
        ent.guestbook = true;
        ent.upgradeOrderId = o.id;
        o.userId = ent.userId;
      }
      this.save();
      return this.view(o);
    }
    if (this.mode === "xendit-test") {
      try {
        const s = await this.provider("/sessions", {
          reference_id: o.id,
          session_type: "PAY",
          mode: "PAYMENT_LINK",
          amount: o.amount,
          currency: "IDR",
          country: "ID",
          customer: {
            reference_id: "kb" + o.id.replaceAll("-", ""),
            type: "INDIVIDUAL",
            email: o.email,
            individual_detail: {
              given_names: o.billingName.replace(/[^\p{L}\p{N} ]/gu, " ").trim(),
            },
          },
          description: kind === "upgrade" ? "Upgrade Guestbook QR" : "Template " + templateSlug,
          success_return_url: o.returnOrigin + "/checkout/" + o.id,
          cancel_return_url: o.returnOrigin + "/checkout/" + o.id,
          expires_at: o.expiresAt,
        });
        if (!s.payment_session_id || !s.payment_link_url)
          fail("Respons gateway tidak lengkap.", 502);
        const link = new URL(s.payment_link_url);
        if (
          link.protocol !== "https:" ||
          !["checkout-staging.xendit.co", "dev.xen.to"].includes(link.hostname)
        )
          fail("Gateway tidak mengembalikan tautan test yang diizinkan.", 502);
        o.sessionId = s.payment_session_id;
        o.checkoutUrl = link.href;
        o.expiresAt = s.expires_at || o.expiresAt;
      } catch (e) {
        o.status = "review";
        this.save();
        throw e;
      }
    }
    if (this.mode === "midtrans-sandbox") {
      try {
        const checkout = await this.midtrans.create(o);
        o.sessionId = checkout.token;
        o.checkoutUrl = checkout.url;
      } catch (error) {
        o.status = "review";
        this.save();
        throw error;
      }
    }
    this.save();
    return this.view(o);
  }
  applySession(o, s) {
    if (
      s.reference_id !== o.id ||
      s.payment_session_id !== o.sessionId ||
      s.currency !== "IDR" ||
      s.amount !== o.amount ||
      s.session_type !== "PAY"
    )
      fail("Data pembayaran tidak cocok dengan tagihan.", 409);
    if (s.status === "COMPLETED") {
      if (!s.payment_id) fail("Bukti pembayaran belum tersedia.", 409);
      if (this.state.orders.some((x) => x.id !== o.id && x.paymentId === s.payment_id))
        fail("Pembayaran telah digunakan.", 409);
      o.status = "paid";
      o.paymentId = s.payment_id;
      o.paidAt ??= new Date().toISOString();
      if (o.kind === "upgrade") {
        const ent = this.state.entitlements.find((e) => e.id === o.entitlementId);
        if (!ent) fail("Undangan pembelian tidak tersedia.", 409);
        ent.guestbook = true;
        ent.upgradeOrderId = o.id;
        o.userId = ent.userId;
      }
    } else if (o.status !== "paid" && ["EXPIRED", "CANCELED"].includes(s.status))
      o.status = s.status === "EXPIRED" ? "expired" : "canceled";
    this.save();
    return this.view(o);
  }
  async read(id, token, user) {
    const o = this.authorize(id, token, user);
    const gateway = this.view(o).mode;
    if (
      this.mode === "midtrans-sandbox" &&
      gateway === "midtrans-sandbox" &&
      o.sessionId &&
      o.status !== "paid"
    ) {
      const status = await this.midtrans.status(o);
      if (status) return this.applySession(o, status);
      return this.view(o);
    }
    if (
      this.mode === "xendit-test" &&
      gateway === "xendit-test" &&
      o.sessionId &&
      o.status !== "paid"
    )
      return this.applySession(
        o,
        await this.provider("/sessions/" + encodeURIComponent(o.sessionId)),
      );
    if (o.status === "pending" && Date.parse(o.expiresAt) < Date.now()) {
      o.status = "expired";
      this.save();
    }
    return this.view(o);
  }
  simulate(id, token, result = "paid") {
    if (this.mode !== "mock") fail("Simulasi tidak tersedia.", 404);
    const o = this.authorize(id, token);
    if (this.view(o).mode !== "mock") fail("Tagihan ini bukan simulasi lokal.", 403);
    if (o.status === "paid") return this.view(o);
    if (o.status !== "pending" || Date.parse(o.expiresAt) < Date.now())
      fail("Tagihan sudah tidak aktif.");
    if (!["paid", "expired", "canceled"].includes(result)) fail("Status simulasi tidak valid.");
    o.sessionId ??= "mock-" + o.id;
    return this.applySession(o, {
      reference_id: o.id,
      payment_session_id: o.sessionId,
      currency: "IDR",
      amount: o.amount,
      session_type: "PAY",
      status: result === "paid" ? "COMPLETED" : result === "expired" ? "EXPIRED" : "CANCELED",
      payment_id: result === "paid" ? "mock-payment-" + o.id : null,
    });
  }
  async webhook(token, body) {
    if (this.mode !== "xendit-test" || !this.webhookToken || !equal(token || "", this.webhookToken))
      fail("Webhook tidak sah.", 401);
    const o = this.state.orders.find((o) => o.id === body?.data?.reference_id);
    if (!o) return { received: true };
    if (!o.sessionId || body.data.payment_session_id !== o.sessionId)
      fail("Session webhook tidak cocok.", 409);
    // Do not trust the callback body for settlement. Reconcile with Xendit over the server API.
    this.applySession(o, await this.provider("/sessions/" + encodeURIComponent(o.sessionId)));
    return { received: true };
  }
  async midtransWebhook(body) {
    if (this.mode !== "midtrans-sandbox" || !this.midtrans)
      fail("Notifikasi Midtrans tidak tersedia.", 404);
    this.midtrans.verify(body);
    const order = this.state.orders.find(
      (o) => o.id === body.order_id && o.gatewayMode === "midtrans-sandbox",
    );
    if (!order) return { received: true };
    if (!order.sessionId || Number(body.gross_amount) !== order.amount)
      fail("Notifikasi tidak cocok dengan tagihan.", 409);
    const reference = typeof body.transaction_id === "string" ? body.transaction_id : undefined;
    const status = await this.midtrans.status(order, reference);
    if (!status) fail("Status transaksi Midtrans belum tersedia.", 503);
    if (reference) order.midtransTransactionId = reference;
    this.applySession(order, status);
    return { received: true };
  }
  register({ orderId, token, name, email, password }) {
    const o = this.authorize(orderId, token);
    if (o.status !== "paid" || o.kind !== "template")
      fail("Selesaikan pembayaran template sebelum membuat akun.", 403);
    email = String(email || "")
      .trim()
      .toLowerCase();
    if (email !== o.email) fail("Gunakan email yang tercantum pada tagihan.", 403);
    if (o.userId) fail("Pembelian sudah diklaim. Silakan masuk ke akun pembelian.", 409);
    if (this.state.users.some((u) => u.email === email))
      fail("Email sudah memiliki akun. Silakan masuk.", 409);
    if (typeof password !== "string" || password.length < 10 || password.length > 128)
      fail("Kata sandi harus 10–128 karakter.");
    if (typeof name !== "string" || !name.trim() || name.length > 100)
      fail("Nama wajib diisi, maksimal 100 karakter.");
    const salt = secret();
    const u = {
      id: randomUUID(),
      email,
      name: name.trim(),
      salt,
      passwordHash: scryptSync(password, salt, 64).toString("hex"),
    };
    this.state.users.push(u);
    return this.session(u);
  }
  login({ email, password }) {
    const u = this.state.users.find(
      (u) =>
        u.email ===
        String(email || "")
          .trim()
          .toLowerCase(),
    );
    if (
      typeof password !== "string" ||
      password.length > 128 ||
      !u ||
      u.authProvider === "supabase" ||
      !equal(scryptSync(password, u.salt, 64).toString("hex"), u.passwordHash)
    )
      fail("Email atau kata sandi tidak cocok.", 401);
    return this.session(u);
  }
  claim(id, token, user) {
    if (!user) fail("Masuk atau buat akun setelah pembayaran.", 401);
    const o = this.authorize(id, token, user);
    if (o.status !== "paid" || o.kind !== "template")
      fail("Pembayaran template belum terverifikasi.", 403);
    if (o.email !== user.email || (o.userId && o.userId !== user.id))
      fail("Pembelian hanya dapat diklaim oleh akun pada tagihan.", 403);
    let ent = this.state.entitlements.find((e) => e.orderId === o.id);
    if (!ent) {
      ent = {
        id: randomUUID(),
        orderId: o.id,
        userId: user.id,
        templateSlug: o.templateSlug,
        guestbook: o.plan === "guestbook",
        invitationId: randomUUID(),
        createdAt: new Date().toISOString(),
      };
      this.state.entitlements.push(ent);
    }
    o.userId = user.id;
    o.entitlementId = ent.id;
    this.save();
    return structuredClone(ent);
  }
  list(user) {
    if (!user) fail("Silakan masuk.", 401);
    return {
      entitlements: this.state.entitlements.filter((e) => e.userId === user.id),
      orders: this.state.orders.filter((o) => o.email === user.email).map((o) => this.view(o)),
    };
  }
}
